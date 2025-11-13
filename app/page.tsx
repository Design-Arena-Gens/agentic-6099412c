'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import clsx from 'clsx';
import { ratingCategories, RatingCategoryKey, restaurants, ScoreEntry } from './data';

const ZooMap = dynamic(() => import('./components/ZooMap'), { ssr: false });

type FormValues = Record<RatingCategoryKey, number>;

type RestaurantSummary = {
  restaurantId: string;
  count: number;
  averages: Record<RatingCategoryKey, number>;
  overall: number;
  lastUpdated?: number;
};

const createDefaultScores = (): FormValues =>
  ratingCategories.reduce<FormValues>(
    (acc, category) => ({ ...acc, [category.key]: 3 }),
    {
      iceCream: 3,
      coffee: 3,
      casserole: 3,
      waffle: 3,
      other: 3
    }
  );

const initializeFormState = () =>
  restaurants.reduce<Record<string, FormValues>>((acc, restaurant) => {
    acc[restaurant.id] = createDefaultScores();
    return acc;
  }, {});

const initializeSubmissions = () =>
  restaurants.reduce<Record<string, ScoreEntry[]>>((acc, restaurant) => {
    acc[restaurant.id] = [];
    return acc;
  }, {});

export default function Page() {
  const [formValues, setFormValues] = useState<Record<string, FormValues>>(initializeFormState);
  const [submissions, setSubmissions] =
    useState<Record<string, ScoreEntry[]>>(initializeSubmissions);

  const summaries = useMemo<RestaurantSummary[]>(() => {
    return restaurants.map((restaurant) => {
      const entries = submissions[restaurant.id] ?? [];
      if (entries.length === 0) {
        return {
          restaurantId: restaurant.id,
          count: 0,
          averages: {
            iceCream: 0,
            coffee: 0,
            casserole: 0,
            waffle: 0,
            other: 0
          },
          overall: 0
        };
      }

      const totals: Record<RatingCategoryKey, number> = {
        iceCream: 0,
        coffee: 0,
        casserole: 0,
        waffle: 0,
        other: 0
      };

      entries.forEach((entry) => {
        ratingCategories.forEach((category) => {
          totals[category.key] += entry.scores[category.key];
        });
      });

      const averagePerCategory = ratingCategories.reduce<Record<RatingCategoryKey, number>>(
        (acc, category) => {
          acc[category.key] = totals[category.key] / entries.length;
          return acc;
        },
        {
          iceCream: 0,
          coffee: 0,
          casserole: 0,
          waffle: 0,
          other: 0
        }
      );

      const overall =
        ratingCategories.reduce((sum, category) => sum + averagePerCategory[category.key], 0) /
        ratingCategories.length;

      const lastUpdated = entries.at(-1)?.createdAt;

      return {
        restaurantId: restaurant.id,
        count: entries.length,
        averages: averagePerCategory,
        overall,
        lastUpdated
      };
    });
  }, [submissions]);

  const leaderboard = useMemo(() => {
    return summaries
      .map((summary) => {
        const restaurant = restaurants.find((item) => item.id === summary.restaurantId)!;
        return {
          ...summary,
          restaurant
        };
      })
      .sort((a, b) => b.overall - a.overall);
  }, [summaries]);

  const handleFieldChange = (
    restaurantId: string,
    category: RatingCategoryKey,
    value: number
  ) => {
    setFormValues((prev) => ({
      ...prev,
      [restaurantId]: {
        ...prev[restaurantId],
        [category]: value
      }
    }));
  };

  const handleSubmitScores = (restaurantId: string) => {
    setSubmissions((prev) => {
      const newEntry: ScoreEntry = {
        id: typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : Date.now().toString(36),
        createdAt: Date.now(),
        scores: { ...formValues[restaurantId] }
      };

      return {
        ...prev,
        [restaurantId]: [...(prev[restaurantId] ?? []), newEntry]
      };
    });

    setFormValues((prev) => ({
      ...prev,
      [restaurantId]: createDefaultScores()
    }));
  };

  return (
    <main className="page">
      <section className="page__map">
        <ZooMap
          restaurants={restaurants}
          submissions={submissions}
          formValues={formValues}
          onFieldChange={handleFieldChange}
          onSubmitScores={handleSubmitScores}
        />
      </section>

      <aside className="page__sidebar">
        <header className="sidebar__header">
          <h1>Zoo Dining Explorer</h1>
          <p>
            Rate every restaurant on five key treats. The leaderboard updates instantly as guests
            share their tastiest finds.
          </p>
        </header>

        <section className="sidebar__leaderboard">
          <h2>Leaderboard</h2>
          <ul className="leaderboard">
            {leaderboard.map(({ restaurant, overall, count }) => (
              <li key={restaurant.id} className="leaderboard__item">
                <div className="leaderboard__title">
                  <span className="leaderboard__name">{restaurant.name}</span>
                  <span className={clsx('leaderboard__score', { 'leaderboard__score--empty': count === 0 })}>
                    {count === 0 ? 'No scores yet' : overall.toFixed(1)}
                  </span>
                </div>
                <p className="leaderboard__meta">
                  <strong>{restaurant.area}</strong> · {restaurant.description}
                </p>
                <div className="leaderboard__categories">
                  {ratingCategories.map((category) => (
                    <div key={category.key} className="leaderboard__category">
                      <span className="leaderboard__category-label">{category.label}</span>
                      <span className="leaderboard__category-score">
                        {count === 0
                          ? '—'
                          : summaries
                              .find((item) => item.restaurantId === restaurant.id)!
                              .averages[category.key]
                              .toFixed(1)}
                      </span>
                    </div>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </aside>
    </main>
  );
}
