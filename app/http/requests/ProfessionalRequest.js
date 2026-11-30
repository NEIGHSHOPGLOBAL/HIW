/**
 * Professional Request — validation for apply/login.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateProfessionalApply(req) {
  const body = req.body || {};
  const errors = [];

  if (!body.name || String(body.name).trim().length < 1) {
    errors.push({ field: 'name', message: 'name is required', code: 'VALIDATION_ERROR' });
  }
  if (!body.email || !EMAIL_RE.test(body.email)) {
    errors.push({ field: 'email', message: 'A valid email is required', code: 'VALIDATION_ERROR' });
  }
  if (!body.password || String(body.password).length < 8) {
    errors.push({ field: 'password', message: 'password must be at least 8 characters', code: 'VALIDATION_ERROR' });
  }
  if (!body.specialization || String(body.specialization).trim().length < 1) {
    errors.push({ field: 'specialization', message: 'specialization is required', code: 'VALIDATION_ERROR' });
  }
  if (!body.city || String(body.city).trim().length < 1) {
    errors.push({ field: 'city', message: 'city is required', code: 'VALIDATION_ERROR' });
  }

  return errors;
}

export function validateProfessionalLogin(req) {
  const body = req.body || {};
  const errors = [];
  if (!body.email || !EMAIL_RE.test(body.email)) {
    errors.push({ field: 'email', message: 'A valid email is required', code: 'VALIDATION_ERROR' });
  }
  if (!body.password) {
    errors.push({ field: 'password', message: 'password is required', code: 'VALIDATION_ERROR' });
  }
  return errors;
}

export default { validateProfessionalApply, validateProfessionalLogin };
