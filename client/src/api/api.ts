import axios from 'axios';

const api = axios.create({
  baseURL: '',
  timeout: 10000,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`, config.data || {});
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  async (error) => {
    console.error(`API Response Error: ${error.response?.status} ${error.config?.url}`);
    console.log('Error config URL:', error.config?.url);
    console.log('Error response status:', error.response?.status);
    console.log('Error response data:', error.response?.data);
    
    // Log specific details for 404 errors
    if (error.response?.status === 404) {
      console.error(`404 Route Not Found: ${error.config?.method?.toUpperCase()} ${error.config?.url}`);
      console.error('Request headers:', error.config?.headers);
      console.error('Request data:', error.config?.data);
    }

    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          console.log('Attempting to refresh token...');
          const response = await axios.post('/api/auth/refresh', {
            refreshToken: refreshToken
          });

          const { accessToken } = response.data.data;
          localStorage.setItem('accessToken', accessToken);
          
          // Update the authorization header and retry the original request
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          console.log('Token refreshed successfully, retrying original request');
          return api(originalRequest);
        }
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
        // Clear tokens and redirect to login
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;