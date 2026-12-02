import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

export const AUTH_TOKEN_KEY = 'iskcon_auth_token';
export const PORTAL_USER_KEY = 'iskcon_portal_user';

/**
 * Resolves the API base URL automatically:
 * 1. Explicit EXPO_PUBLIC_API_URL env var if provided
 * 2. Local Metro host IP (for Expo Go on physical devices) or localhost on web/emulator
 * 3. Live Render production fallback
 */
export const getBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  if (__DEV__) {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const hostname = window.location.hostname;
      if (
        hostname === 'localhost' ||
        hostname === '127.0.0.1' ||
        hostname.startsWith('192.168.') ||
        hostname.startsWith('10.')
      ) {
        return `http://${hostname}:5000/api/v1`;
      }
    }

    const hostUri =
      Constants.expoConfig?.hostUri ||
      Constants.manifest2?.extra?.expoGo?.debuggerHost;

    if (hostUri) {
      const host = hostUri.split(':')[0];
      if (host) {
        return `http://${host}:5000/api/v1`;
      }
    }

    if (Platform.OS === 'android') {
      return 'http://10.0.2.2:5000/api/v1';
    }

    return 'http://localhost:5000/api/v1';
  }

  return 'https://bookdistribution.onrender.com/api/v1';
};

const api = axios.create({
  baseURL: getBaseUrl(),
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      // Ignore storage read errors and proceed without token
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const extractedMessage =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      'Unable to connect to server.';
    error.extractedMessage = extractedMessage;
    return Promise.reject(error);
  }
);

export default api;
