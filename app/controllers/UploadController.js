/**
 * Upload Controller — HTTP request/response only, delegates to UploadService.
 */

import uploadService from '../services/UploadService.js';
import validateUploadRequest from '../http/requests/UploadRequest.js';
import ApiResponse from '../http/responses/ApiResponse.js';

export class UploadController {
  async store(req, res, next) {
    try {
      const errors = validateUploadRequest(req);
      if (errors.length) {
        return ApiResponse.validationError(res, 'Validation failed', errors);
      }

      req.file.assetId = req.assetId;
      const asset = await uploadService.storeUpload({
        file: req.file,
        type: req.body.type,
        sessionId: req.sessionId,
        userId: req.userId,
      });

      ApiResponse.created(res, asset);
    } catch (err) {
      next(err);
    }
  }
}

export default new UploadController();
