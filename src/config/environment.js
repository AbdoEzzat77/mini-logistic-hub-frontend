const configuredApiUrl = import.meta.env.VITE_API_BASE_URL?.trim();
const browserOrigin = typeof window === 'undefined' ? '' : window.location.origin;
const apiBaseUrl = configuredApiUrl
  || (import.meta.env.PROD ? browserOrigin : 'http://localhost:5000');
const parsedApiUrl = new URL(apiBaseUrl);
const isLocalHost = ['127.0.0.1', 'localhost'].includes(parsedApiUrl.hostname);

if (import.meta.env.PROD && parsedApiUrl.protocol !== 'https:' && !isLocalHost) {
  throw new Error('VITE_API_BASE_URL must use HTTPS in production.');
}

export const API_BASE_URL = apiBaseUrl.replace(/\/+$/, '');
