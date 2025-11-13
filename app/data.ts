export type RatingCategoryKey = 'iceCream' | 'coffee' | 'casserole' | 'waffle' | 'other';

export const ratingCategories: { key: RatingCategoryKey; label: string }[] = [
  { key: 'iceCream', label: 'Ice Cream' },
  { key: 'coffee', label: 'Coffee' },
  { key: 'casserole', label: 'Casserole' },
  { key: 'waffle', label: 'Waffle' },
  { key: 'other', label: 'Other' }
];

export type Restaurant = {
  id: string;
  name: string;
  area: string;
  description: string;
  position: [number, number];
};

export type ScoreEntry = {
  id: string;
  createdAt: number;
  scores: Record<RatingCategoryKey, number>;
};

export const restaurants: Restaurant[] = [
  {
    id: 'savanna-scoop',
    name: 'Savanna Scoop',
    area: 'Savanna Plaza',
    description: 'Frozen treats and quick bites overlooking the giraffe enclosure.',
    position: [40.7676, -73.9715]
  },
  {
    id: 'rainforest-roasters',
    name: 'Rainforest Roasters',
    area: 'Rainforest Boardwalk',
    description: 'Small-batch coffees, pastries, and a shaded seating deck.',
    position: [40.7685, -73.9704]
  },
  {
    id: 'polar-plate',
    name: 'Polar Plate',
    area: 'Polar Point',
    description: 'Comfort classics, hot casseroles, and cozy indoor seating.',
    position: [40.767, -73.9729]
  },
  {
    id: 'waffle-warren',
    name: 'Waffle Warren',
    area: 'Meadow Market',
    description: 'Sweet and savory waffle bar with a view of the red panda habitat.',
    position: [40.7689, -73.9734]
  },
  {
    id: 'explorers-galley',
    name: "Explorer's Galley",
    area: 'Discovery Lagoon',
    description: 'Family-friendly favorites and rotating chef specials.',
    position: [40.7695, -73.971]
  }
];
