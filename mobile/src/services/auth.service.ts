import * as SecureStore from 'expo-secure-store';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import api from './api';

export interface AuthState {
  deviceId: string;
  userId?: string;
  token: string;
  accountLinked: boolean;
  tier: 'free' | 'premium' | 'unlimited';
}

// Generate or retrieve device ID
export async function getOrCreateDeviceId(): Promise<string> {
  let deviceId = await SecureStore.getItemAsync('device_id');
  
  if (!deviceId) {
    // Generate UUID v4
    deviceId = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
    await SecureStore.setItemAsync('device_id', deviceId);
  }
  
  return deviceId;
}

// Register device with backend
export async function registerDevice(): Promise<AuthState> {
  const deviceId = await getOrCreateDeviceId();
  const platform = Platform.OS === 'ios' ? 'ios' : Platform.OS === 'android' ? 'android' : 'web';
  
  const response = await api.post('/auth/device/register', {
    deviceId,
    platform,
  });
  
  const { deviceToken, userId, tier, accountLinked } = response.data;
  
  // Store token
  await SecureStore.setItemAsync('auth_token', deviceToken);
  
  return {
    deviceId,
    userId,
    token: deviceToken,
    accountLinked,
    tier,
  };
}

// Link account (email/password)
export async function linkAccount(email: string, password: string): Promise<AuthState> {
  const response = await api.post('/auth/account/link', {
    email,
    password,
  });
  
  const { accountToken, userId } = response.data;
  
  // Update token
  await SecureStore.setItemAsync('auth_token', accountToken);
  
  const deviceId = await getOrCreateDeviceId();
  
  return {
    deviceId,
    userId,
    token: accountToken,
    accountLinked: true,
    tier: 'free', // Will be updated from subscription check
  };
}

// Link social account
export async function linkSocialAccount(provider: 'google' | 'apple', providerId: string): Promise<AuthState> {
  const response = await api.post('/auth/account/link', {
    provider,
    providerId,
  });
  
  const { accountToken, userId } = response.data;
  
  await SecureStore.setItemAsync('auth_token', accountToken);
  
  const deviceId = await getOrCreateDeviceId();
  
  return {
    deviceId,
    userId,
    token: accountToken,
    accountLinked: true,
    tier: 'free',
  };
}

// Check if authenticated
export async function isAuthenticated(): Promise<boolean> {
  const token = await SecureStore.getItemAsync('auth_token');
  return !!token;
}

// Logout
export async function logout(): Promise<void> {
  await SecureStore.deleteItemAsync('auth_token');
  // Keep device_id for re-registration
}
