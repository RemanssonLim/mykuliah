import express, { type ErrorRequestHandler } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import { config } from './config';
import { apiRouter } from './routes';
import { AppError } from './utils/errors';

export const app = express();

app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: config.clientOrigin, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, error: { code: 'RATE_LIMITED', message: 'Terlalu banyak permintaan. Coba lagi nanti.' } },
}));

app.get('/health', (_req, res) => res.json({ success: true, status: 'ok' }));
app.use('/api', apiRouter);

app.use('/api', (_req, res) => {
  res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Endpoint tidak ditemukan.' } });
});

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof multer.MulterError) {
    const message = error.code === 'LIMIT_FILE_SIZE'
      ? `Ukuran file melebihi batas ${config.maxFileSizeBytes / 1024 / 1024} MB.`
      : error.message;
    res.status(400).json({ success: false, error: { code: 'UPLOAD_ERROR', message } });
    return;
  }
  if (error instanceof AppError) {
    res.status(error.status).json({
      success: false,
      error: { code: error.code, message: error.message, ...(error.details ? { details: error.details } : {}) },
    });
    return;
  }
  if ((error as { code?: string }).code === 'ER_DUP_ENTRY') {
    res.status(409).json({ success: false, error: { code: 'CONFLICT', message: 'Data dengan nilai unik tersebut sudah ada.' } });
    return;
  }
  console.error('[error]', error);
  res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Terjadi kesalahan pada server.' } });
};
app.use(errorHandler);
