'use client';

import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import { useMemo } from 'react';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { RatingCategoryKey, ratingCategories, Restaurant, ScoreEntry } from '../data';

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x.src,
  iconUrl: markerIcon.src,
  shadowUrl: markerShadow.src,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

type FormValues = Record<RatingCategoryKey, number>;

type Summary = {
  count: number;
  averages: Record<RatingCategoryKey, number>;
  overall: number;
};

type ZooMapProps = {
  restaurants: Restaurant[];
  submissions: Record<string, ScoreEntry[]>;
  formValues: Record<string, FormValues>;
  onFieldChange: (restaurantId: string, category: RatingCategoryKey, value: number) => void;
  onSubmitScores: (restaurantId: string) => void;
};

const overallCenter: [number, number] = [40.7691, -73.9712];

const PopupSummary = ({
  summary,
  submissions
}: {
  summary?: Summary;
  submissions?: ScoreEntry[];
}) => {
  if (!summary || !submissions || submissions.length === 0) {
    return (
      <p className="popup__empty">
        No ratings yet. Be the first to score this spot!
      </p>
    );
  }

  return (
    <div className="popup__summary">
      <p className="popup__count">
        {summary.count} rating{submissions.length === 1 ? '' : 's'}
      </p>
      <div className="popup__averages">
        {ratingCategories.map((category) => (
          <div key={category.key} className="popup__average-row">
            <span className="popup__average-label">{category.label}</span>
            <span className="popup__average-value">
              {summary.averages[category.key].toFixed(1)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const ZooMap = ({
  restaurants,
  submissions,
  formValues,
  onFieldChange,
  onSubmitScores
}: ZooMapProps) => {
  const summaries = useMemo<Record<string, Summary>>(() => {
    const result: Record<string, Summary> = {};

    restaurants.forEach((restaurant) => {
      const entries = submissions[restaurant.id] ?? [];
      if (entries.length === 0) {
        return;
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

      const averages = ratingCategories.reduce<Record<RatingCategoryKey, number>>(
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
        ratingCategories.reduce((sum, category) => sum + averages[category.key], 0) /
        ratingCategories.length;

      result[restaurant.id] = {
        count: entries.length,
        averages,
        overall
      };
    });

    return result;
  }, [restaurants, submissions]);

  return (
    <MapContainer
      center={overallCenter}
      zoom={16}
      scrollWheelZoom
      className="map"
      minZoom={15}
      maxZoom={19}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {restaurants.map((restaurant) => {
        const restaurantForm = formValues[restaurant.id];
        return (
          <Marker position={restaurant.position} key={restaurant.id}>
            <Popup minWidth={280}>
              <div className="popup">
                <h3 className="popup__title">{restaurant.name}</h3>
                <p className="popup__meta">{restaurant.area}</p>
                <p className="popup__description">{restaurant.description}</p>

                <PopupSummary
                  summary={summaries[restaurant.id]}
                  submissions={submissions[restaurant.id]}
                />

                <form
                  className="popup__form"
                  onSubmit={(event) => {
                    event.preventDefault();
                    onSubmitScores(restaurant.id);
                  }}
                >
                  {ratingCategories.map((category) => (
                    <label key={category.key} className="popup__field">
                      <span className="popup__field-label">{category.label}</span>
                      <select
                        value={restaurantForm[category.key]}
                        onChange={(event) =>
                          onFieldChange(restaurant.id, category.key, Number(event.target.value))
                        }
                        className="popup__select"
                      >
                        {[1, 2, 3, 4, 5].map((score) => (
                          <option key={score} value={score}>
                            {score}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}

                  <button type="submit" className="popup__submit">
                    Submit scores
                  </button>
                </form>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
};

export default ZooMap;
