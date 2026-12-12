import axios from 'axios';

// Same-origin by default: Vite proxies /api in dev, Vercel rewrites /api in production.
const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_BASE_URL || ''}/api`,
  withCredentials: true,
  timeout: 90000,
});

let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

/** Normalises every failure into { status, code, message, details }. */
export function toApiError(err) {
  if (err?.isApiError) return err;
  const res = err?.response;
  const body = res?.data;
  const e = {
    isApiError: true,
    status: res?.status || 0,
    code: body?.error?.code || (err?.code === 'ECONNABORTED' ? 'TIMEOUT' : res ? 'ERROR' : 'NETWORK_ERROR'),
    message:
      body?.error?.message ||
      (err?.code === 'ECONNABORTED'
        ? 'The request timed out. Please try again'
        : res
          ? 'Something went wrong. Please try again'
          : 'Cannot reach the server. Check your connection and try again'),
    details: body?.error?.details,
  };
  return e;
}

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const e = toApiError(err);
    const url = err?.config?.url || '';
    if (e.status === 401 && !url.startsWith('/auth/') && onUnauthorized) onUnauthorized();
    return Promise.reject(e);
  }
);

export const unwrap = (p) => p.then((r) => r.data.data);

export default api;
