/**
 * Upload Request — validation for POST /api/uploads (runs after multer parses the file).
 */

import { UPLOAD_TYPES } from '../../support/enums.js';

export function validateUploadRequest(req) {
  const errors = [];

  if (!req.file) {
    errors.push({ field: 'file', message: 'File is required', code: 'VALIDATION_ERROR' });
  }

  const { type } = req.body;
  if (!type) {
    errors.push({ field: 'type', message: 'type is required', code: 'VALIDATION_ERROR' });
  } else if (!UPLOAD_TYPES.includes(type)) {
    errors.push({ field: 'type', message: 'Invalid upload type', code: 'VALIDATION_ERROR' });
  }

  return errors;
}

export default validateUploadRequest;
