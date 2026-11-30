/**
 * OTP Service — dummy mobile OTP for local/demo auth (user.md §4.1).
 * DEV-ONLY: always issues a fixed code and returns it in the API response so
 * the frontend can show a "development mode" banner. This must be replaced
 * with a real OTP provider (SMS gateway) and rate limiting before production
 * — see user.md §15.
 */

import bcrypt from 'bcryptjs';
import { OtpCode } from '../models/index.js';

const DEV_OTP_CODE = '123456';
const OTP_TTL_MINUTES = 10;
const MAX_ATTEMPTS = 5;

export class OtpService {
  /** Always returns the dummy code — dev-only, never do this with a real provider. */
  async request(phone) {
    const code = DEV_OTP_CODE;
    const codeHash = await bcrypt.hash(code, 10);
    const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);

    await OtpCode.create({ phone, code_hash: codeHash, expires_at: expiresAt });

    return { devOtp: code, expiresInSeconds: OTP_TTL_MINUTES * 60 };
  }

  async verify(phone, code) {
    const otp = await OtpCode.findOne({
      where: { phone },
      order: [['id', 'DESC']],
    });
    if (!otp) return { ok: false, reason: 'OTP_NOT_FOUND' };
    if (otp.verified_at) return { ok: false, reason: 'OTP_ALREADY_USED' };
    if (otp.expires_at < new Date()) return { ok: false, reason: 'OTP_EXPIRED' };
    if (otp.attempts >= MAX_ATTEMPTS) return { ok: false, reason: 'OTP_LOCKED' };

    const valid = await bcrypt.compare(String(code || ''), otp.code_hash);
    if (!valid) {
      await otp.update({ attempts: otp.attempts + 1 });
      return { ok: false, reason: 'OTP_INVALID' };
    }

    await otp.update({ verified_at: new Date() });
    return { ok: true };
  }
}

export default new OtpService();
