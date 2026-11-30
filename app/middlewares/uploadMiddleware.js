/**
 * Multer disk-storage middleware for POST /api/uploads (multipart/form-data).
 */

import multer from 'multer';
import path from 'path';
import { uploadsDir, maxUploadBytes } from '../../config/storage.js';
import { ACCEPTED_MIME_TYPES } from '../support/enums.js';
import { newId } from '../support/id.js';

const EXT_BY_MIME = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const assetId = newId('ast');
    req.assetId = assetId;
    const ext = EXT_BY_MIME[file.mimetype] || path.extname(file.originalname) || '';
    cb(null, `${assetId}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (!ACCEPTED_MIME_TYPES.includes(file.mimetype)) {
    const err = new Error('File must be jpeg, png, or webp');
    err.code = 'UNSUPPORTED_MEDIA_TYPE';
    return cb(err);
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: maxUploadBytes() },
}).single('file');

export const uploadSingleFile = (req, res, next) => {
  upload(req, res, (err) => {
    if (!err) return next();

    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: [{ field: 'file', message: 'File exceeds the maximum allowed size', code: 'UPLOAD_TOO_LARGE' }],
      });
    }
    if (err.code === 'UNSUPPORTED_MEDIA_TYPE') {
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: [{ field: 'file', message: err.message, code: 'UNSUPPORTED_MEDIA_TYPE' }],
      });
    }
    next(err);
  });
};
