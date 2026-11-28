import type { Response, NextFunction, RequestHandler } from 'express';

export const ok = <T>(res: Response, data: T, message?: string) =>
  res.status(200).json({ success: true, ...(message ? { message } : {}), data });

export const created = <T>(res: Response, data: T, message?: string) =>
  res.status(201).json({ success: true, ...(message ? { message } : {}), data });

export const noContent = (res: Response, message: string) =>
  res.status(200).json({ success: true, message });

/** Bungasi handler async agar error otomatis diteruskan ke error middleware. */
export const asyncHandler =
  (fn: (req: Parameters<RequestHandler>[0], res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
