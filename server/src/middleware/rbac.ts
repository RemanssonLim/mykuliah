import type { Request, Response, NextFunction } from 'express';
import { forbidden } from '../utils/errors';

/** AND: semua permission harus dimiliki. */
export function requirePermission(...codes: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const owned = new Set(req.auth?.permissions ?? []);
    if (!codes.every((code) => owned.has(code))) {
      next(forbidden());
      return;
    }
    next();
  };
}

/** OR: cukup salah satu permission yang dimiliki. */
export function requireAnyPermission(...codes: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const owned = new Set(req.auth?.permissions ?? []);
    if (!codes.some((code) => owned.has(code))) {
      next(forbidden());
      return;
    }
    next();
  };
}

export function requireRole(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.auth || !roles.includes(req.auth.role)) {
      next(forbidden());
      return;
    }
    next();
  };
}
