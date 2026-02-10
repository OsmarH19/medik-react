import axios from 'axios';

const envBaseURL = process.env.REACT_APP_API_BASE_URL;
const isLocalhost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1');
const baseURL = envBaseURL || (isLocalhost ? 'http://localhost:8000' : '');
const timeout = Number(process.env.REACT_APP_API_TIMEOUT_MS || 15000);
const tokenStorageKey = process.env.REACT_APP_AUTH_TOKEN_KEY || 'authToken';

if (!envBaseURL) {
  // eslint-disable-next-line no-console
  console.warn(
    'REACT_APP_API_BASE_URL is not set. ' +
      (isLocalhost
        ? 'Using http://localhost:8000 as a fallback.'
        : 'API requests will use relative URLs.')
  );
}

const apiClient = axios.create({
  baseURL: baseURL || undefined,
  timeout,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(tokenStorageKey);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default apiClient;
