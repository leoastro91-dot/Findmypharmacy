import { z } from 'zod';

import { DEFAULT_SEARCH_RADIUS_MILES, SUPPORTED_LOCALE_VALUES } from '@/config/constants';

const llmProviderSchema = z.enum(['openai', 'gemini', 'none']);

const serverEnvSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']),
    APP_NAME: z.string().min(1),
    APP_URL: z.string().url(),
    DATABASE_URL: z.string().min(1),
    DIRECT_URL: z.string().min(1),
    GOOGLE_MAPS_SERVER_API_KEY: z.string().min(1),
    NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: z.string().min(1),
    OPENAI_API_KEY: z.string().min(1),
    GEMINI_API_KEY: z.string().min(1),
    OPENAI_MODEL: z.string().min(1),
    GEMINI_MODEL: z.string().min(1),
    LLM_PROVIDER: llmProviderSchema,
    ADMIN_EMAIL: z.string().email(),
    ADMIN_PASSWORD: z.string().min(8),
    ADMIN_SESSION_SECRET: z.string().min(16),
    ALLOWED_ORIGINS: z.string().min(1),
    DEFAULT_LOCALE: z.enum(SUPPORTED_LOCALE_VALUES),
    SUPPORTED_LOCALES: z.string().min(1),
    SEARCH_DEFAULT_RADIUS_MILES: z.coerce.number().positive().default(DEFAULT_SEARCH_RADIUS_MILES)
  })
  .transform((raw) => {
    const supportedLocales = raw.SUPPORTED_LOCALES.split(',')
      .map((value) => value.trim())
      .filter((value) => value.length > 0);

    return {
      ...raw,
      SUPPORTED_LOCALES: supportedLocales
    };
  })
  .superRefine((value, context) => {
    if (!value.SUPPORTED_LOCALES.includes(value.DEFAULT_LOCALE)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'DEFAULT_LOCALE must exist in SUPPORTED_LOCALES.',
        path: ['DEFAULT_LOCALE']
      });
    }

    const invalidLocales = value.SUPPORTED_LOCALES.filter(
      (locale) => !SUPPORTED_LOCALE_VALUES.includes(locale as (typeof SUPPORTED_LOCALE_VALUES)[number])
    );

    if (invalidLocales.length > 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Unsupported locales in SUPPORTED_LOCALES: ${invalidLocales.join(', ')}`,
        path: ['SUPPORTED_LOCALES']
      });
    }
  });

export const parseServerEnv = (rawEnv: NodeJS.ProcessEnv = process.env) => {
  const parsed = serverEnvSchema.safeParse(rawEnv);

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  return parsed.data;
};

export const env = parseServerEnv();
