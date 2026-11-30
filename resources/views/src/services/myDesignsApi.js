/**
 * Authenticated design history API client (user.md §10) — replaces the
 * localStorage-only job list in MyDesignsView.js now that generation is
 * auth-gated and the server is the authoritative source.
 */

import userApi from './authApi';

export async function fetchMyDesignJobs() {
  const res = await userApi.get('/me/designs');
  return res.data.data;
}

export async function renameDesign(designId, title) {
  const res = await userApi.patch(`/designs/${designId}`, { title });
  return res.data.data;
}

export async function toggleFavouriteDesign(designId) {
  const res = await userApi.patch(`/designs/${designId}/favourite`);
  return res.data.data;
}

export async function deleteDesign(designId) {
  await userApi.delete(`/designs/${designId}`);
}

export default { fetchMyDesignJobs, renameDesign, toggleFavouriteDesign, deleteDesign };
