import type { Request, Response, NextFunction } from 'express';
import type { ZodSchema } from 'zod';
import { badRequest } from '../utils/errors';

type Source = 'body' | 'query' | 'params';

export function validate(schema: ZodSchema, source: Source = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      next(badRequest('Periksa kembali input Anda.', result.error.flatten()));
      return;
    }
    req.parsed = { ...(req.parsed ?? {}), ...(result.data as object) };
    next();
  };
}
