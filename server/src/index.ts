import { app } from './app';
import { config } from './config';
import { checkConnection } from './db';
import { isWeakSecret } from './utils/password';

async function main(): Promise<void> {
  await checkConnection();
  if (isWeakSecret()) {
    console.warn('[security] JWT_SECRET masih default. Ganti di .env sebelum produksi.');
  }
  app.listen(config.port, () => {
    console.log(`[api] Kuliahku berjalan di http://localhost:${config.port}`);
  });
}

main().catch((error) => {
  console.error('[fatal] gagal start server:', error);
  process.exit(1);
});
