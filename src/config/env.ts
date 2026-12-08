
import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.string().default('development'),

  PORT: z.coerce.number().default(5000),

  API_PREFIX: z.string().default('/api/v1'),

  DATABASE_URL: z.string().default(''),

  JWT_ACCESS_SECRET: z.string().default(''),
  JWT_REFRESH_SECRET: z.string().default(''),

  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),

  WEB_URL: z.string().default('http://localhost:3000'),

  // Document Storage Configuration
  STORAGE_PROVIDER: z.enum(['local']).default('local'),

  STORAGE_PATH: z.string().default('private-uploads'),

  MAX_DOCUMENT_SIZE_MB: z.coerce
    .number()
    .int()
    .positive()
    .default(10),

  MAX_DOCUMENT_FILES: z.coerce
    .number()
    .int()
    .positive()
    .max(20)
    .default(5),

  // SMTP Configuration
  SMTP_HOST: z.string().default(''),

  SMTP_PORT: z.coerce.number().default(587),

  SMTP_USER: z.string().default(''),

  SMTP_PASSWORD: z.string().default(''),

  SMTP_FROM: z.string().default(''),
});

export const env = envSchema.parse(process.env);
