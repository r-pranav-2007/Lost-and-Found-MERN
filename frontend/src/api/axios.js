import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
// Server origin (without /api) used to build URLs for uploaded images
export const SERVER_URL = API_URL.replace(/\/api\/?$/, '');

export const TOKEN_KEY = 'findit_token';
export const USER_KEY = 'findit_user';
export const LOGOUT_EVENT = 'findit:logout';

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
});

// Attach the JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On 401 for an authenticated request: clear the session and notify AuthContext
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const sentToken = Boolean(error.config?.headers?.Authorization);
    if (error.response?.status === 401 && sentToken) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.dispatchEvent(new Event(LOGOUT_EVENT));
    }
    return Promise.reject(error);
  }
);

/** Extracts a human-readable message from an axios error. */
export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') =>
  error?.response?.data?.message || (error?.code === 'ERR_NETWORK' ? 'Cannot reach the server.' : fallback);

export default api;
