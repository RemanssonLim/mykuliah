import { Router } from 'express';
import { config } from '../config';
import { query } from '../db';
import { loginSchema } from '../schemas';
import { validate } from '../middleware/validate';
import { authenticate, cookieOptions, signToken } from '../middleware/auth';
import { asyncHandler, noContent, ok } from '../utils/response';
import { unauthorized } from '../utils/errors';
import { verifyPassword } from '../utils/password';
import type { UserRow } from '../types';

export const authRouter = Router();

authRouter.post(
  '/login',
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.parsed;
    const rows = await query<(UserRow & { password_hash: string })[]>(
      `SELECT u.id, u.role_id, r.name AS role_name, u.full_name, u.nim_or_nidn, u.major,
              u.class_name, u.semester_code, u.needs_validation, u.email, u.phone, u.status,
              u.password_hash
       FROM users u JOIN roles r ON r.id = u.role_id
       WHERE u.email = ? AND u.deleted_at IS NULL AND u.status = 'active'`,
      [email.toLowerCase()],
    );
    const user = rows[0];
    if (!user || !verifyPassword(password, user.password_hash)) {
      throw unauthorized('Email atau password salah.');
    }

    res.cookie(config.cookieName, signToken(user.id), cookieOptions());
    ok(res, {
      id: user.id,
      role: user.role_name,
      fullName: user.full_name,
      email: user.email,
      needsValidation: Boolean(user.needs_validation),
    }, 'Login berhasil.');
  }),
);

authRouter.post('/logout', (_req, res) => {
  res.clearCookie(config.cookieName, { path: '/' });
  noContent(res, 'Logout berhasil.');
});

authRouter.get('/me', authenticate, (req, res) => ok(res, req.auth));
