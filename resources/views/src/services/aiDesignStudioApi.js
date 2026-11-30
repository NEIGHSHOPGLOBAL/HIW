/**
 * API calls for the AI Design Studio flow (upload -> design job -> poll -> regenerate).
 * Built against the documented backend contract. Uses the shared apiClient instance
 * (auto-attaches X-Session-Id) — sessionId is also threaded explicitly into JSON
 * bodies where the backend contract calls for a body `sessionId` field.
 */

import apiClient, { sessionId } from './apiClient';

/**
 * Upload a room photo / room map / reference image.
 * `fileOrBlob` is a web File (from <input type="file">) or a Blob (from a sample fetch).
 * `filename` is only used when `fileOrBlob` is a plain Blob (Files already carry a name).
 */
export async function uploadAsset(fileOrBlob, type = 'room_photo', filename = 'upload.jpg') {
  const form = new FormData();
  const isFile = typeof File !== 'undefined' && fileOrBlob instanceof File;
  if (isFile) {
    form.append('file', fileOrBlob);
  } else {
    form.append('file', fileOrBlob, filename);
  }
  form.append('type', type);
  const res = await apiClient.post('/uploads', form);
  return res.data?.data;
}

/** Create a new design generation job. `payload` should already be the full nested shape. */
export async function createDesignJob(payload) {
  const body = { ...payload, sessionId: payload.sessionId || sessionId };
  const res = await apiClient.post('/design-jobs', body);
  return res.data?.data;
}

/** Poll a design job's status/progress/results. */
export async function getDesignJob(jobId) {
  const res = await apiClient.get(`/design-jobs/${jobId}`);
  return res.data?.data;
}

/** Load one saved design (including persisted shopping-list product matches). */
export async function getDesign(designId) {
  const res = await apiClient.get(`/designs/${designId}`);
  return res.data?.data;
}

/** Non-destructive regenerate: returns a brand new design row to append to results. */
export async function regenerateDesign(jobId, designId, overrides = {}) {
  const res = await apiClient.post(`/design-jobs/${jobId}/designs/${designId}/regenerate`, overrides);
  return res.data?.data;
}

export default { uploadAsset, createDesignJob, getDesignJob, getDesign, regenerateDesign };
