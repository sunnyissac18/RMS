import axios from 'axios';
import keycloak from '../keycloak';

const api = axios.create({
  baseURL: '/api',
});

// Request interceptor to attach Bearer token and automatically refresh if expired/expiring soon
api.interceptors.request.use(
  async (config) => {
    if (keycloak.authenticated) {
      try {
        // Refresh token if it expires in less than 30 seconds
        await keycloak.updateToken(30);
      } catch (error) {
        console.error('Failed to refresh Keycloak token', error);
        keycloak.login();
      }
      config.headers.Authorization = `Bearer ${keycloak.token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
