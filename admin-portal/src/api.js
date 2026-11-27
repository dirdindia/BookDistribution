import axios from 'axios';

/**
 * Dynamic Base URL detection based on window parameters
 * Automatically switches between local dev and live production API
 * No manual commenting/uncommenting required!
 */
export const getBaseUrl = () => {
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    // Check if running on localhost or internal network IP
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname.startsWith('192.168.') ||
      hostname.startsWith('10.') ||
      hostname.endsWith('.local')
    ) {
      return 'http://localhost:5000/api/v1';
    }
  }

  // Live Production Server URL (from Vite environment or fallback)
  return import.meta.env.VITE_API_URL || 'https://api.iskconbookdistribution.org/api/v1';
};

// ================= GLOBAL LOADER EVENT REGISTRY =================
let activeRequestsCount = 0;
const loaderSubscribers = new Set();

export const subscribeLoader = (callback) => {
  loaderSubscribers.add(callback);
  return () => loaderSubscribers.delete(callback);
};

const emitLoaderState = (isLoading, message = '') => {
  loaderSubscribers.forEach((cb) => {
    try {
      cb(isLoading, message);
    } catch (e) {
      console.error('Error in loader subscriber:', e);
    }
  });
};

export const startLoader = (message = 'Connecting to ISKCON Central Network...') => {
  activeRequestsCount++;
  emitLoaderState(true, message);
};

export const stopLoader = () => {
  activeRequestsCount = Math.max(0, activeRequestsCount - 1);
  if (activeRequestsCount === 0) {
    emitLoaderState(false);
  }
};

// ================= AXIOS CLIENT INSTANCE =================
const api = axios.create({
  baseURL: getBaseUrl(),
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  }
});

// ================= REQUEST INTERCEPTOR =================
api.interceptors.request.use(
  (config) => {
    // 1. Trigger Global Loader (unless explicitly skipped via config.skipLoader)
    if (!config.skipLoader) {
      startLoader(config.loadingMessage || 'Processing sacred transaction...');
    }

    // 2. Attach JWT Authorization token from localStorage if present
    const token =
      localStorage.getItem('iskcon_auth_token') ||
      localStorage.getItem('token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    stopLoader();
    return Promise.reject(error);
  }
);

// ================= RESPONSE INTERCEPTOR =================
api.interceptors.response.use(
  (response) => {
    // Stop Global Loader
    if (!response.config?.skipLoader) {
      stopLoader();
    }
    return response;
  },
  (error) => {
    // Stop Global Loader on error
    stopLoader();

    // Handle Unauthorized (401)
    if (error.response && error.response.status === 401) {
      console.warn('[API Auth Notice] 401 Unauthorized - Session may have expired.');
      // Optional: clear stale token if expired
      // localStorage.removeItem('iskcon_auth_token');
    }

    // Standardize error message extraction
    const customMessage =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      'Network request failed. Please check your connection.';

    error.extractedMessage = customMessage;
    return Promise.reject(error);
  }
);

export default api;
