import { Subscription } from '../types';

const TRIAL_DAYS = 3;
const SUBSCRIPTION_MONTH_DAYS = 30;

export const createTrialSubscription = (): Subscription => {
  const now = Date.now();
  const trialEndsAt = now + (TRIAL_DAYS * 24 * 60 * 60 * 1000);
  
  return {
    isActive: true,
    trialEndsAt,
    subscriptionEndsAt: null,
    registeredAt: now
  };
};

export const createPaidSubscription = (): Subscription => {
  const now = Date.now();
  const subscriptionEndsAt = now + (SUBSCRIPTION_MONTH_DAYS * 24 * 60 * 60 * 1000);
  
  return {
    isActive: true,
    trialEndsAt: null,
    subscriptionEndsAt,
    registeredAt: now
  };
};

export const isSubscriptionActive = (subscription: Subscription | null): boolean => {
  if (!subscription) return false;
  if (!subscription.isActive) return false;
  
  const now = Date.now();
  
  // Check if trial is still active
  if (subscription.trialEndsAt && subscription.trialEndsAt > now) {
    return true;
  }
  
  // Check if paid subscription is active
  if (subscription.subscriptionEndsAt && subscription.subscriptionEndsAt > now) {
    return true;
  }
  
  return false;
};

export const getDaysRemaining = (subscription: Subscription | null): number => {
  if (!subscription) return 0;
  
  const now = Date.now();
  
  if (subscription.trialEndsAt && subscription.trialEndsAt > now) {
    return Math.ceil((subscription.trialEndsAt - now) / (24 * 60 * 60 * 1000));
  }
  
  if (subscription.subscriptionEndsAt && subscription.subscriptionEndsAt > now) {
    return Math.ceil((subscription.subscriptionEndsAt - now) / (24 * 60 * 60 * 1000));
  }
  
  return 0;
};

const SUBSCRIPTION_STORAGE_KEY = 'wardrobe_wizard_subscription';

export const saveSubscription = (subscription: Subscription): void => {
  localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, JSON.stringify(subscription));
};

export const loadSubscription = (): Subscription | null => {
  const data = localStorage.getItem(SUBSCRIPTION_STORAGE_KEY);
  return data ? JSON.parse(data) : null;
};

