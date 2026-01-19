import api from './api';

export interface SubscriptionStatus {
  tier: 'free' | 'premium' | 'unlimited';
  status: 'active' | 'expired' | 'cancelled' | 'none';
  usageRemaining: number;
  resetDate: string;
  provider: 'revenuecat' | 'stripe' | null;
  currentPeriodEnd?: string;
}

export async function getSubscriptionStatus(): Promise<SubscriptionStatus> {
  const response = await api.get('/user/subscription');
  return response.data;
}

export async function getConversationHistory(limit = 20) {
  const response = await api.get('/user/history', { params: { limit } });
  return response.data.conversations;
}
