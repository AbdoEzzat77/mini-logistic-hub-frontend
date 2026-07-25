const configuredApiUrl = import.meta.env.VITE_API_BASE_URL?.trim();

if (import.meta.env.PROD && !configuredApiUrl) {
  throw new Error('VITE_API_BASE_URL is required for production builds.');
}

const apiBaseUrl = configuredApiUrl || 'http://localhost:5000';
const parsedApiUrl = new URL(apiBaseUrl);

if (import.meta.env.PROD && parsedApiUrl.protocol !== 'https:') {
  throw new Error('VITE_API_BASE_URL must use HTTPS in production.');
}

export const API_BASE_URL = apiBaseUrl.replace(/\/+$/, '');
