import { api } from './axios';

export const registerRequest = (formData) => {
  return api.post('/api/auth/register', formData);
};

export const loginRequest = (credentials) => {
  return api.post('/api/auth/login', credentials);
};

export const logoutRequest = () => {
  return api.post('/api/auth/logout');
};

export const refreshAuthRequest = () => {
  return api.post('/api/auth/refresh');
};

export const getProfileRequest = () => {
  return api.get('/api/auth/profile');
};

export const getDriversRequest = () => {
  return api.get('/api/auth/drivers');
};
