import bcrypt from 'bcryptjs';
import { config } from '../config';

const ROUNDS = 12;

export const hashPassword = (plain: string): string => bcrypt.hashSync(plain, ROUNDS);
export const verifyPassword = (plain: string, hash: string): boolean => bcrypt.compareSync(plain, hash);

/** Dipakai seed: password demo harus jelas berbeda dari password produksi. */
export const demoPassword = (): string => 'Demo12345!';
export const isWeakSecret = (): boolean => config.jwtSecret.startsWith('dev-only-secret');
