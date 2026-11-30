/**
 * User auth API client — axios instance for mobile OTP login/registration +
 * profile (user.md §4, §12). Mirrors professionalApi.js's pattern.
 */

import axios from 'axios';
import { resolveApiUrl } from '../utils/resolveApiUrl';

const API_URL = resolveApiUrl();

export const USER_TOKEN_KEY = 'hiw_user_token';
export const USER_INFO_KEY = 'hiw_user_info';

export function getUserToken() {
  if (typeof localStorage === 'undefined') return null;
  return localStorage.getItem(USER_TOKEN_KEY);
}

export function setUserSession(token, user) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(USER_TOKEN_KEY, token);
  if (user) localStorage.setItem(USER_INFO_KEY, JSON.stringify(user));
}

export function clearUserSession() {
  if (typeof localStorage === 'undefined') return;
  localStorage.removeItem(USER_TOKEN_KEY);
  localStorage.removeItem(USER_INFO_KEY);
}

export function getUserInfo() {
  if (typeof localStorage === 'undefined') return null;
  try {
    return JSON.parse(localStorage.getItem(USER_INFO_KEY) || 'null');
  } catch {
    return null;
  }
}

export function isLoggedIn() {
  return Boolean(getUserToken());
}

const userApi = axios.create({ baseURL: API_URL });

userApi.interceptors.request.use((config) => {
  const token = getUserToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export async function requestOtp(phone) {
  const res = await userApi.post('/auth/otp/request', { phone });
  return res.data.data;
}

export async function verifyOtp(phone, code) {
  const res = await userApi.post('/auth/otp/verify', { phone, code });
  setUserSession(res.data.data.token, res.data.data.user);
  return res.data.data;
}

export async function fetchMe() {
  const res = await userApi.get('/auth/me');
  setUserSession(getUserToken(), res.data.data);
  return res.data.data;
}

export async function updateProfile(payload) {
  const res = await userApi.put('/auth/profile', payload);
  setUserSession(getUserToken(), res.data.data);
  return res.data.data;
}

export function logout() {
  clearUserSession();
}

export default userApi;
