/**
 * Axios instance + anonymous session id (sent as X-Session-Id per flow.md §2).
 */

import axios from 'axios';
import { getUserToken } from './authApi';
import { resolveApiUrl } from '../utils/resolveApiUrl';

const API_URL = resolveApiUrl();

function getOrCreateSessionId() {
  if (typeof localStorage === 'undefined') return null;
  let id = localStorage.getItem('hiw_session_id');
  if (!id) {
    id = (crypto?.randomUUID && crypto.randomUUID()) || `sid-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    localStorage.setItem('hiw_session_id', id);
  }
  return id;
}

export const sessionId = getOrCreateSessionId();

const apiClient = axios.create({ baseURL: API_URL });

apiClient.interceptors.request.use((config) => {
  if (sessionId) config.headers['X-Session-Id'] = sessionId;
  const userToken = getUserToken();
  if (userToken) config.headers.Authorization = `Bearer ${userToken}`;
  return config;
});

export default apiClient;
