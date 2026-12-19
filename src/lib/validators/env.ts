import { z } from "zod";

export const serverEnvSchema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
});

export const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url({ protocol: /^https?$/ }),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z
    .string()
    .min(1)
    // Guard against pasting a secret key into a variable the browser can see.
    .refine((key) => !key.startsWith("sb_secret_"), "Use the publishable key"),
});

// Only the demo cleanup job needs these, so the app runs without them.
export const secretKeySchema = z.string().min(1);
export const cronSecretSchema = z.string().min(16);
