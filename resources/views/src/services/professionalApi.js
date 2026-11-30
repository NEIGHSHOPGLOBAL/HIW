/**
 * Professional API client — axios instance for the public directory + the
 * professional self-service "me" endpoints. Mirrors adminApi.js's pattern
 * (own axios instance, bearer JWT stored in localStorage).
 */

import axios from 'axios';
import { resolveApiUrl } from '../utils/resolveApiUrl';

const API_URL = resolveApiUrl();

export const PRO_TOKEN_KEY = 'hiw_professional_token';
export const PRO_INFO_KEY = 'hiw_professional_info';

export function getProfessionalToken() {
  if (typeof localStorage === 'undefined') return null;
  return localStorage.getItem(PRO_TOKEN_KEY);
}

export function setProfessionalSession(token, professional) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(PRO_TOKEN_KEY, token);
  if (professional) localStorage.setItem(PRO_INFO_KEY, JSON.stringify(professional));
}

export function clearProfessionalSession() {
  if (typeof localStorage === 'undefined') return;
  localStorage.removeItem(PRO_TOKEN_KEY);
  localStorage.removeItem(PRO_INFO_KEY);
}

export function getProfessionalInfo() {
  if (typeof localStorage === 'undefined') return null;
  try {
    return JSON.parse(localStorage.getItem(PRO_INFO_KEY) || 'null');
  } catch {
    return null;
  }
}

const proApi = axios.create({ baseURL: API_URL });

proApi.interceptors.request.use((config) => {
  const token = getProfessionalToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ---- Public directory ----------------------------------------------------

export async function fetchProfessionalDirectory(filters = {}) {
  const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
  const res = await proApi.get('/professionals', { params });
  return res.data.data;
}

export async function fetchProfessional(id) {
  const res = await proApi.get(`/professionals/${id}`);
  return res.data.data;
}

export async function fetchListingPlans() {
  const res = await proApi.get('/professionals/plans');
  return res.data.data;
}

// ---- Account ---------------------------------------------------------

export async function applyAsProfessional(payload) {
  const res = await proApi.post('/professionals/apply', payload);
  return res.data.data;
}

export async function loginProfessional(email, password) {
  const res = await proApi.post('/professionals/login', { email, password });
  setProfessionalSession(res.data.data.token, res.data.data.professional);
  return res.data.data;
}

export async function fetchMyProfile() {
  const res = await proApi.get('/professionals/me');
  return res.data.data;
}

export async function updateMyProfile(payload) {
  const res = await proApi.put('/professionals/me', payload);
  return res.data.data;
}

// ---- Leads -----------------------------------------------------------

export async function fetchMyLeads() {
  const res = await proApi.get('/professionals/me/leads');
  return res.data.data;
}

export async function updateMyLeadStatus(leadId, status) {
  const res = await proApi.patch(`/professionals/me/leads/${leadId}`, { status });
  return res.data.data;
}

export async function fetchMyLeadNotes(leadId) {
  const res = await proApi.get(`/professionals/me/leads/${leadId}/notes`);
  return res.data.data;
}

export async function addMyLeadNote(leadId, body) {
  const res = await proApi.post(`/professionals/me/leads/${leadId}/notes`, { body });
  return res.data.data;
}

// ---- Portfolio ---------------------------------------------------------

export async function fetchMyPortfolio() {
  const res = await proApi.get('/professionals/me/portfolio');
  return res.data.data;
}

export async function addMyPortfolioItem(payload) {
  const res = await proApi.post('/professionals/me/portfolio', payload);
  return res.data.data;
}

export async function deleteMyPortfolioItem(itemId) {
  await proApi.delete(`/professionals/me/portfolio/${itemId}`);
}

// ---- Credentials ---------------------------------------------------------

export async function fetchMyCredentials() {
  const res = await proApi.get('/professionals/me/credentials');
  return res.data.data;
}

export async function addMyCredential(payload) {
  const res = await proApi.post('/professionals/me/credentials', payload);
  return res.data.data;
}

export async function deleteMyCredential(credentialId) {
  await proApi.delete(`/professionals/me/credentials/${credentialId}`);
}

// ---- Verification ---------------------------------------------------------

export async function fetchMyVerification() {
  const res = await proApi.get('/professionals/me/verification');
  return res.data.data;
}

export async function submitMyVerification() {
  const res = await proApi.post('/professionals/me/verification/submit', {});
  return res.data.data;
}

// ---- Plans / mock paywall ---------------------------------------------------

export async function checkoutPlan(planKey) {
  const res = await proApi.post('/professionals/me/checkout', { planKey });
  return res.data.data;
}

export async function fetchMyPurchases() {
  const res = await proApi.get('/professionals/me/purchases');
  return res.data.data;
}

// ---- Public leads (enquiry entry points) -----------------------------------

export async function submitProfileInquiry(payload) {
  const res = await proApi.post('/leads/profile-inquiry', payload);
  return res.data.data;
}

export default proApi;
