
export enum Category {
  TOP = 'Top',
  BOTTOM = 'Bottom',
  SHOES = 'Shoes',
  OUTERWEAR = 'Outerwear',
  ACCESSORY = 'Accessory',
}

export interface ClothingItem {
  id: string;
  name: string;
  category: Category;
  imageUrl: string;
  lastWorn: Date;
  brand?: string;
  price?: number;
  tags: string[]; // e.g., 'casual', 'warm', 'office'
  seasons: string[]; // 'Лето', 'Зима', 'Демисезон', 'Всесезон'
}

export interface Outfit {
  items: ClothingItem[];
  score: number;
  tags: string[]; // e.g., 'Casual', 'Hot Weather', 'City Walk'
  reasoning: string;
  trendSources?: { title: string; uri: string }[];
}

export interface ForecastDay {
  date: string;
  tempMax: number;
  tempMin: number;
  code: number;
}

export interface WeatherData {
  temp: number;
  condition: string; // 'Sunny', 'Rainy', etc.
  description: string;
  forecast: ForecastDay[];
}

export interface UserProfile {
  name: string;
  avatarUrl: string;
  city: string;
  email?: string;
  stylePreferences?: string[];
}

export interface Subscription {
  isActive: boolean;
  trialEndsAt: number | null; // timestamp
  subscriptionEndsAt: number | null; // timestamp
  registeredAt: number; // timestamp
}

export interface SubscriptionRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  screenshotUrl: string;
  createdAt: number; // timestamp
  status: 'pending' | 'approved' | 'rejected';
}
