import { SubscriptionRequest } from '../types';

const STORAGE_KEY = 'wardrobe_wizard_subscription_requests';

export const saveSubscriptionRequest = (request: SubscriptionRequest): void => {
  const requests = getSubscriptionRequests();
  requests.push(request);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
};

export const getSubscriptionRequests = (): SubscriptionRequest[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

export const updateSubscriptionRequest = (id: string, updates: Partial<SubscriptionRequest>): void => {
  const requests = getSubscriptionRequests();
  const index = requests.findIndex(r => r.id === id);
  if (index !== -1) {
    requests[index] = { ...requests[index], ...updates };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
  }
};

export const deleteSubscriptionRequest = (id: string): void => {
  const requests = getSubscriptionRequests();
  const filtered = requests.filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
};

