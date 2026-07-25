import axios from 'axios';
import { API_BASE_URL } from '../config/environment';
import { AUTH_SESSION_EXPIRED_EVENT } from '../constants/authEvents';

const REFRESH_ENDPOINT = '/api/auth/refresh';
const NON_REFRESHABLE_ENDPOINTS = [
  '/api/auth/login',
  '/api/auth/register',
];
let refreshPromise = null;

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

const notifySessionExpired = () => {
  window.dispatchEvent(new Event(AUTH_SESSION_EXPIRED_EVENT));
};

const refreshSession = () => {
  if (!refreshPromise) {
    refreshPromise = axios.post(
      `${API_BASE_URL}${REFRESH_ENDPOINT}`,
      {},
      { withCredentials: true },
    ).catch((error) => {
      notifySessionExpired();
      throw error;
    }).finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;
    const requestUrl = request?.url || '';
    const isUnauthorized = error.response?.status === 401;
    const isRefreshRequest = requestUrl.includes(REFRESH_ENDPOINT);
    const isPublicAuthRequest = NON_REFRESHABLE_ENDPOINTS
      .some((endpoint) => requestUrl.includes(endpoint));

    if (isRefreshRequest && isUnauthorized) {
      notifySessionExpired();
    }

    if (
      !request
      || !isUnauthorized
      || request._retry
      || isRefreshRequest
      || isPublicAuthRequest
    ) {
      return Promise.reject(error);
    }

    request._retry = true;

    try {
      await refreshSession();
      return api(request);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  },
);
