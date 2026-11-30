/**
 * Professional connection history API client (user.md §11).
 */

import userApi from './authApi';

export async function fetchMyEnquiries() {
  const res = await userApi.get('/me/enquiries');
  return res.data.data;
}

export async function fetchSavedProfessionals() {
  const res = await userApi.get('/me/saved-professionals');
  return res.data.data;
}

export async function saveProfessional(professionalId) {
  const res = await userApi.post(`/professionals/${professionalId}/save`);
  return res.data.data;
}

export async function unsaveProfessional(professionalId) {
  await userApi.delete(`/professionals/${professionalId}/save`);
}

export default { fetchMyEnquiries, fetchSavedProfessionals, saveProfessional, unsaveProfessional };
