import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
});

// Request: attach access token
api.interceptors.request.use((config) => {
  const tokens = JSON.parse(localStorage.getItem('pc_tokens') || '{}');
  if (tokens.accessToken) config.headers.Authorization = `Bearer ${tokens.accessToken}`;
  return config;
});

// Response: 401 → refresh → retry, else logout
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => error ? prom.reject(error) : prom.resolve(token));
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (err) => {
    const original = err.config;
    const isAuthRoute = original.url?.startsWith('/auth/');

    // Skip token refresh for auth endpoints (login/register) — 401 there means bad credentials
    if (err.response?.status === 401 && !original._retry && !isAuthRoute) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          original.headers.Authorization = `Bearer ${token}`;
          return api(original);
        });
      }
      original._retry = true;
      isRefreshing = true;

      try {
        const tokens = JSON.parse(localStorage.getItem('pc_tokens') || '{}');
        const { data } = await axios.post('/api/auth/refresh', { refreshToken: tokens.refreshToken });
        const newTokens = { ...tokens, accessToken: data.data.tokens.accessToken };
        localStorage.setItem('pc_tokens', JSON.stringify(newTokens));
        processQueue(null, newTokens.accessToken);
        original.headers.Authorization = `Bearer ${newTokens.accessToken}`;
        return api(original);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        localStorage.removeItem('pc_tokens');
        localStorage.removeItem('pc_user');
        window.location.href = '/login';
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    const message = err.response?.data?.error || 'Something went wrong';
    if (err.response?.status !== 401 || isAuthRoute) toast.error(message);
    return Promise.reject(err);
  }
);

export default api;
