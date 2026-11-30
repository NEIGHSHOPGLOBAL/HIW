/**
 * Admin API client — axios instance for everything under /api/admin.
 * Uses a bearer JWT (stored in localStorage) instead of the public session header.
 */

import axios from 'axios';
import { resolveApiUrl } from '../utils/resolveApiUrl';

const API_URL = resolveApiUrl();

export const ADMIN_TOKEN_KEY = 'hiw_admin_token';
export const ADMIN_INFO_KEY = 'hiw_admin_info';

export function getAdminToken() {
  if (typeof localStorage === 'undefined') return null;
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setAdminSession(token, admin) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
  if (admin) localStorage.setItem(ADMIN_INFO_KEY, JSON.stringify(admin));
}

export function clearAdminSession() {
  if (typeof localStorage === 'undefined') return;
  localStorage.removeItem(ADMIN_TOKEN_KEY);
  localStorage.removeItem(ADMIN_INFO_KEY);
}

export function getAdminInfo() {
  if (typeof localStorage === 'undefined') return null;
  try {
    return JSON.parse(localStorage.getItem(ADMIN_INFO_KEY) || 'null');
  } catch {
    return null;
  }
}

const adminApi = axios.create({ baseURL: API_URL });

adminApi.interceptors.request.use((config) => {
  const token = getAdminToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ---- Auth --------------------------------------------------------------

export async function adminLogin(email, password) {
  const res = await adminApi.post('/admin/auth/login', { email, password });
  return res.data.data; // { token, admin }
}

// ---- Dashboard -----------------------------------------------------------

export async function getDashboard() {
  const res = await adminApi.get('/admin/dashboard');
  return res.data.data;
}

// ---- Design jobs -----------------------------------------------------------

export async function getDesignJobs(params = {}) {
  const res = await adminApi.get('/admin/design-jobs', { params });
  return { data: res.data.data, meta: res.data.meta };
}

export async function getDesignJob(id) {
  const res = await adminApi.get(`/admin/design-jobs/${id}`);
  return res.data.data;
}

export async function retryDesignJob(id) {
  const res = await adminApi.post(`/admin/design-jobs/${id}/retry`);
  return res.data.data;
}

// ---- Gemini usage -----------------------------------------------------------

export async function getGeminiUsage(days = 30) {
  const res = await adminApi.get('/admin/gemini-usage', { params: { days } });
  return res.data.data;
}

// ---- Settings -----------------------------------------------------------

export async function getSettings() {
  const res = await adminApi.get('/admin/settings');
  return res.data.data;
}

export async function putSetting(key, value) {
  const res = await adminApi.put('/admin/settings', { key, value });
  return res.data.data;
}

// ---- Feature flags -----------------------------------------------------------

export async function getFeatureFlags() {
  const res = await adminApi.get('/admin/feature-flags');
  return res.data.data;
}

export async function putFeatureFlag(key, { enabled, rollout_pct, audience } = {}) {
  const res = await adminApi.put('/admin/feature-flags', { key, enabled, rollout_pct, audience });
  return res.data.data;
}

// ---- Rate cards (owned by the calculator/admin-calc workstream; contract only) ------

export async function getRateCards() {
  const res = await adminApi.get('/admin/rate-cards');
  return res.data.data;
}

export async function getRateCard(id) {
  const res = await adminApi.get(`/admin/rate-cards/${id}`);
  return res.data.data;
}

export async function putRateCard(id, data) {
  const res = await adminApi.put(`/admin/rate-cards/${id}`, data);
  return res.data.data;
}

export async function publishRateCard(id) {
  const res = await adminApi.post(`/admin/rate-cards/${id}/publish`);
  return res.data.data;
}

export default adminApi;
