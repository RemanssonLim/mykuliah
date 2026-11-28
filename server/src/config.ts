import dotenv from 'dotenv';
import { resolve } from 'node:path';

dotenv.config();

const num = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const config = {
  port: num(process.env.PORT, 4000),
  db: {
    host: process.env.DB_HOST ?? '127.0.0.1',
    port: num(process.env.DB_PORT, 3306),
    user: process.env.DB_USER ?? 'kuliahku',
    password: process.env.DB_PASSWORD ?? 'kuliahku_secret',
    database: process.env.DB_NAME ?? 'kuliahku_db',
  },
  jwtSecret: process.env.JWT_SECRET ?? 'dev-only-secret-ganti-di-produksi',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  cookieName: 'kuliahku_token',
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  clientOrigin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
  uploadDir: resolve(process.cwd(), process.env.UPLOAD_DIR ?? './uploads'),
  maxFileSizeBytes: num(process.env.MAX_FILE_SIZE_MB, 25) * 1024 * 1024,
};
