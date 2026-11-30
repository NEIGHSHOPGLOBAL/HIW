/**
 * Lead Request — validation for lead-capture endpoints.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateContactFields(body, errors) {
  if (!body.name || String(body.name).trim().length < 1) {
    errors.push({ field: 'name', message: 'name is required', code: 'VALIDATION_ERROR' });
  }
  if (!body.email || !EMAIL_RE.test(body.email)) {
    errors.push({ field: 'email', message: 'A valid email is required', code: 'VALIDATION_ERROR' });
  }
}

export function validateStudioOptIn(req) {
  const errors = [];
  validateContactFields(req.body || {}, errors);
  return errors;
}

export function validateProfileInquiry(req) {
  const body = req.body || {};
  const errors = [];
  validateContactFields(body, errors);
  if (!body.professionalId) {
    errors.push({ field: 'professionalId', message: 'professionalId is required', code: 'VALIDATION_ERROR' });
  }
  return errors;
}

export default { validateStudioOptIn, validateProfileInquiry };
