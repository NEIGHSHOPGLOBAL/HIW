/**
 * User Auth Service — mobile OTP login/registration (user.md §4).
 * Mirrors ProfessionalService's JWT-issuing pattern (app/services/ProfessionalService.js).
 */

import jwt from 'jsonwebtoken';
import otpService from './OtpService.js';
import creditService from './CreditService.js';
import userRepository from '../repositories/UserRepository.js';
import { jwtConfig } from '../../config/jwt.js';

const PHONE_RE = /^\+?[0-9]{10,15}$/;

class InvalidOtpError extends Error {
  constructor(reason) {
    super(
      {
        OTP_NOT_FOUND: 'No OTP found for this number. Please request a new one.',
        OTP_ALREADY_USED: 'This OTP has already been used. Please request a new one.',
        OTP_EXPIRED: 'This OTP has expired. Please request a new one.',
        OTP_LOCKED: 'Too many incorrect attempts. Please request a new OTP.',
        OTP_INVALID: 'Incorrect OTP. Please try again.',
      }[reason] || 'Invalid OTP.'
    );
    this.code = reason || 'OTP_INVALID';
  }
}

const PROFILE_FIELDS = ['name', 'email', 'city', 'user_type'];

export class UserAuthService {
  isValidPhone(phone) {
    return PHONE_RE.test(String(phone || '').trim());
  }

  async requestOtp(phone) {
    const { devOtp, expiresInSeconds } = await otpService.request(phone);
    // DEV-ONLY: the dummy OTP is returned here so the UI can show it. A real
    // SMS provider must never do this — see user.md §15.
    return { devOtp, expiresInSeconds };
  }

  async verifyOtp(phone, code) {
    const result = await otpService.verify(phone, code);
    if (!result.ok) throw new InvalidOtpError(result.reason);

    let user = await userRepository.findByPhone(phone);
    let isNewUser = false;

    if (!user) {
      user = await userRepository.create({ phone, role: 'user', status: 'active' });
      isNewUser = true;
      await creditService.grantFreeCredits(user.id);
      await user.reload();
    } else {
      await userRepository.update(user.id, { last_login_at: new Date() });
    }

    const token = jwt.sign({ userId: user.id }, jwtConfig.secret, {
      expiresIn: process.env.JWT_EXPIRES_IN || '30d',
    });

    return { token, user: this.toDto(user), isNewUser };
  }

  async getById(userId) {
    const user = await userRepository.findById(userId);
    return user ? this.toDto(user) : null;
  }

  async updateProfile(userId, data) {
    const payload = {};
    for (const field of PROFILE_FIELDS) {
      const key = field === 'user_type' ? 'userType' : field;
      if (data[key] !== undefined) payload[field] = data[key];
    }
    const user = await userRepository.update(userId, payload);
    return user ? this.toDto(user) : null;
  }

  toDto(user) {
    return {
      id: user.id,
      phone: user.phone,
      email: user.email,
      name: user.name,
      city: user.city,
      userType: user.user_type,
      creditBalance: user.credit_balance,
      createdAt: user.created_at,
    };
  }
}

export { InvalidOtpError };
export default new UserAuthService();
