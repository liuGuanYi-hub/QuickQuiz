import axios from 'axios';
import { handleDemoRequest, isDemoMode } from '../demo/demoStore';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 30000,
});

axiosInstance.interceptors.request.use(
  (config) => {
    if (isDemoMode()) {
      config.adapter = async () => {
        const result = await handleDemoRequest(config);
        return {
          data: result.data,
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        };
      };
      return config;
    }

    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (!isDemoMode() && (status === 401 || status === 403)) {
      localStorage.removeItem('token');
      const path = window.location.pathname;
      if (!path.startsWith('/login') && !path.startsWith('/register')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

export default axiosInstance;
