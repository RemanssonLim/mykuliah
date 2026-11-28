import type { Request, Response, NextFunction } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { config } from '../config';
import { query } from '../db';
import { unauthorized } from '../utils/errors';
import type { UserRow, AuthUser } from '../types';

interface TokenPayload {
  sub: number;
}

export function signToken(userId: number): string {
  return jwt.sign({ sub: userId } satisfies TokenPayload, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn as SignOptions['expiresIn'],
  });
}

export function cookieOptions() {
  return {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: 'lax' as const,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  };
}

export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const token = req.cookies?.[config.cookieName];
    if (typeof token !== 'string' || !token) throw unauthorized();

    let payload: TokenPayload;
    try {
      const decoded = jwt.verify(token, config.jwtSecret);
      if (typeof decoded === 'string' || typeof decoded.sub !== 'number') {
        throw unauthorized('Sesi berakhir. Silakan login lagi.');
      }
      payload = { sub: decoded.sub };
    } catch {
      throw unauthorized('Sesi berakhir. Silakan login lagi.');
    }

    const users = await query<UserRow[]>(
      `SELECT u.id, u.role_id, r.name AS role_name, u.full_name, u.nim_or_nidn, u.major,
              u.class_name, u.semester_code, u.needs_validation, u.email, u.phone, u.status
       FROM users u JOIN roles r ON r.id = u.role_id
       WHERE u.id = ? AND u.deleted_at IS NULL AND u.status = 'active'`,
      [payload.sub],
    );
    const user = users[0];
    if (!user) throw unauthorized('Akun tidak aktif atau tidak ditemukan.');

    const perms = await query<{ code: string }[]>(
      `SELECT p.code FROM permissions p
       JOIN role_permissions rp ON rp.permission_id = p.id
       WHERE rp.role_id = ? ORDER BY p.code`,
      [user.role_id],
    );

    const auth: AuthUser = {
      id: user.id,
      roleId: user.role_id,
      role: user.role_name,
      fullName: user.full_name,
      nimOrNidn: user.nim_or_nidn,
      major: user.major,
      className: user.class_name,
      semesterCode: user.semester_code,
      needsValidation: Boolean(user.needs_validation),
      email: user.email,
      phone: user.phone,
      permissions: perms.map((p) => p.code),
    };
    req.auth = auth;
    next();
  } catch (error) {
    next(error);
  }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  if (req.cookies?.[config.cookieName]) {
    authenticate(req, _res, next);
    return;
  }
  next();
}
