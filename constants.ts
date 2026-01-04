import { Category, ClothingItem, UserProfile } from './types';

export const USER_PROFILE: UserProfile = {
  name: "Konstantin",
  avatarUrl: "",
  city: ""
};

// Helper to create dates relative to today
const daysAgo = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};

// Start with an empty wardrobe as requested
export const MOCK_WARDROBE: ClothingItem[] = [];

export const INITIAL_WEATHER = {
  temp: 22,
  condition: 'Солнечно',
  description: 'Отличный день для прогулки',
  forecast: []
};