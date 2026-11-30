/**
 * Auth Controller — mobile OTP login/registration + profile (user.md §4, §12).
 */

import userAuthService, { InvalidOtpError } from '../services/UserAuthService.js';
import creditService from '../services/CreditService.js';
import ApiResponse from '../http/responses/ApiResponse.js';

export class AuthController {
  async requestOtp(req, res, next) {
    try {
      const phone = String(req.body?.phone || '').trim();
      if (!userAuthService.isValidPhone(phone)) {
        return ApiResponse.validationError(res, 'Validation failed', [{ field: 'phone', message: 'Enter a valid mobile number' }]);
      }
      const { devOtp, expiresInSeconds } = await userAuthService.requestOtp(phone);
      ApiResponse.ok(res, { devOtp, expiresInSeconds, devMode: true });
    } catch (err) {
      next(err);
    }
  }

  async verifyOtp(req, res, next) {
    try {
      const phone = String(req.body?.phone || '').trim();
      const code = String(req.body?.code || '').trim();
      if (!userAuthService.isValidPhone(phone) || !code) {
        return ApiResponse.validationError(res, 'Validation failed', [{ field: 'code', message: 'Enter the OTP you received' }]);
      }
      const { token, user, isNewUser } = await userAuthService.verifyOtp(phone, code);
      ApiResponse.ok(res, { token, user, isNewUser });
    } catch (err) {
      if (err instanceof InvalidOtpError) return ApiResponse.fail(res, err.message, 422);
      next(err);
    }
  }

  async me(req, res, next) {
    try {
      const user = await userAuthService.getById(req.userId);
      if (!user) return ApiResponse.notFound(res, 'User not found');
      ApiResponse.ok(res, user);
    } catch (err) {
      next(err);
    }
  }

  async updateProfile(req, res, next) {
    try {
      const user = await userAuthService.updateProfile(req.userId, req.body || {});
      if (!user) return ApiResponse.notFound(res, 'User not found');
      ApiResponse.ok(res, user);
    } catch (err) {
      next(err);
    }
  }
}

export default new AuthController();
