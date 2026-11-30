/**
 * Smart Calculator API helpers — wraps the shared apiClient instance
 * (resources/views/src/services/apiClient.js) with calculator-specific
 * calls against the `/api/calc/*` contract.
 *
 * Every function returns the parsed `data` field of the API envelope
 * ({ success, data }) and lets axios errors propagate — callers are
 * expected to catch and render a friendly error state, since the
 * calculator backend is being built in parallel and may not be live yet.
 */

import apiClient, { sessionId } from './apiClient';

// ---- Projects -------------------------------------------------------

export async function listProjects() {
  const res = await apiClient.get('/calc/projects');
  return res.data?.data ?? [];
}

export async function createProject({ name, client_name, site, city }) {
  const res = await apiClient.post('/calc/projects', { name, client_name, site, city, sessionId });
  return res.data?.data;
}

export async function getProject(id) {
  const res = await apiClient.get(`/calc/projects/${id}`);
  return res.data?.data;
}

export async function updateProject(id, patch) {
  const res = await apiClient.put(`/calc/projects/${id}`, patch);
  return res.data?.data;
}

export async function deleteProject(id) {
  const res = await apiClient.delete(`/calc/projects/${id}`);
  return res.data;
}

// ---- Tool 01 — Rooms & Areas ----------------------------------------

export async function saveRooms(id, rooms) {
  const res = await apiClient.put(`/calc/projects/${id}/rooms`, { rooms });
  return res.data?.data;
}

// ---- Tools 02-08, 11-14 — generic tool inputs/results ----------------

export async function saveToolInputs(id, tool, inputs) {
  const res = await apiClient.put(`/calc/projects/${id}/tools/${tool}`, { inputs });
  return res.data?.data;
}

// ---- Tool 09 — BOQ ----------------------------------------------------

export async function getBoq(id) {
  const res = await apiClient.get(`/calc/projects/${id}/boq`);
  return res.data?.data;
}

// ---- Tool 10 — Quotation ----------------------------------------------

export async function createQuotation(id, payload) {
  const res = await apiClient.post(`/calc/projects/${id}/quotation`, payload);
  return res.data?.data;
}

// ---- Tool 15 — Dashboard -----------------------------------------------

export async function getDashboard(id) {
  const res = await apiClient.get(`/calc/projects/${id}/dashboard`);
  return res.data?.data;
}

// ---- Public — Quick Estimate & Rate Cards -------------------------------

export async function quickEstimate(payload) {
  const res = await apiClient.post('/calc/quick-estimate', payload);
  return res.data?.data;
}

export async function getDefaultRateCard(city) {
  const res = await apiClient.get('/calc/rate-cards/default', { params: { city } });
  return res.data?.data;
}

export { sessionId };
