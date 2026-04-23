import { z } from 'zod';

const publicEnvSchema = z.object({
  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: z.string().min(1)
});

const parsePublicEnv = () => {
  const parsed = publicEnvSchema.safeParse({
    NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
  });

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid public environment configuration: ${details}`);
  }

  return parsed.data;
};

export const publicEnv = parsePublicEnv();
