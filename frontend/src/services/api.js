import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
export const isApiBaseConfigured = Boolean(API_BASE_URL);

export function toArray(value) {
  return Array.isArray(value) ? value : [];
}

export function toPlainObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('imi_token') || sessionStorage.getItem('imi_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    const contentType = String(response?.headers?.['content-type'] || '').toLowerCase();
    const isHtmlString =
      typeof response?.data === 'string' &&
      (contentType.includes('text/html') || /^\s*<!doctype|^\s*<html/i.test(response.data));

    if (isHtmlString) {
      const hint = API_BASE_URL
        ? 'The backend returned an HTML page instead of JSON.'
        : 'Backend API URL (VITE_API_BASE_URL) is not configured for this deployment.';
      const err = new Error(hint);
      err.isHtmlResponse = true;
      return Promise.reject(err);
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      const url = error.config?.url || '';
      if (!url.includes('/api/auth/login') && !url.includes('/api/auth/register')) {
        localStorage.removeItem('imi_token');
        sessionStorage.removeItem('imi_token');
      }
    }
    return Promise.reject(error);
  }
);

export function getAssetUrl(path) {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${API_BASE_URL}${path}`;
}

export function extractErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const detail = err?.response?.data?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    return detail.map((d) => d.msg || String(d)).join(', ');
  }
  return err?.message || fallback;
}

export default api;
