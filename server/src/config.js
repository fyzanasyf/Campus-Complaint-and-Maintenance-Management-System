import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });

// Defaults match a fresh XAMPP installation: user "root" with no password.
// 127.0.0.1 is used instead of "localhost" because newer Node versions may try
// the IPv6 address first, and XAMPP's MySQL normally answers on IPv4.
export const config = {
  port: Number(process.env.PORT) || 5000,
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'campus_complaints',
  },
  jwtSecret: process.env.JWT_SECRET || randomBytes(32).toString('hex'),
};
