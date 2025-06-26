import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.NODE_ENV == 'production' ? import.meta.env.VITE_API_BASE_URL : 'http://localhost:3000',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config: any) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response: any) => response,
  async (error: any) => {
    const originalRequest = error.config;

    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      window.location.href = '/';

      return Promise.reject(error);
    }

    try {
      const refreshResponse = await axios.post(
        import.meta.env.NODE_ENV == 'production' ? import.meta.env.VITE_API_BASE_URL : 'http://localhost:3000',
        {},
        {
          headers: {
            Authorization: `Bearer ${refreshToken}`,
          },
        }
      );

      const newAccessToken = refreshResponse.data.accessToken;
      localStorage.setItem('accessToken', newAccessToken);

      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      window.location.href = '/';

      return Promise.reject(refreshError);
    }
  }
);

export default api;
