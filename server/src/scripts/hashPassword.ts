import { hashPassword } from '../utils/password';

const value = process.argv[2] ?? 'Demo12345!';
console.log(hashPassword(value));
