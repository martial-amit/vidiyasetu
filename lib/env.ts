/**
 * Vidiya Setu env validation — fail fast with a clear error if required keys are
 * missing. Optional keys cause feature flags in `lib/config.ts` to flip off,
 * not a crash.
 *
 * Required (always):
 *   NEXT_PUBLIC_APP_URL           e.g. https://vidiyasetu.school
 *
 * Required in production (NODE_ENV=production):
 *   DATABASE_URL                  Postgres pooled connection (Supabase)
 *   DIRECT_URL                    Postgres direct connection (Prisma migrations)
 *   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY  Clerk pk_live_…
 *   CLERK_SECRET_KEY                   Clerk sk_live_…
 *
 * Optional (auto-degrade to demo mode):
 *   RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET
 *   AISENSY_API_KEY               WhatsApp provider API key
 *   NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_KEY
 *   CRON_SECRET                   Auths /api/cron/* callbacks
 *   POSTHOG_KEY, NEXT_PUBLIC_POSTHOG_HOST   Analytics (if you wire PostHog)
 *   SENTRY_DSN, NEXT_PUBLIC_SENTRY_DSN      Error tracking (if you wire Sentry)
 */
import { z } from "zod";

const isProd = process.env.NODE_ENV === "production";
const isPlaceholder = (v: string | undefined) => !v || v.trim().length === 0 || v.includes("xxxx");

const optionalString = () =>
  z
    .string()
    .optional()
    .transform((v) => (isPlaceholder(v) ? undefined : v));

const requiredString = (key: string, hint?: string) =>
  z
    .string({ error: `${key} is required${hint ? ` — ${hint}` : ""}` })
    .min(1, { message: `${key} cannot be empty` })
    .refine((v) => !isPlaceholder(v), { message: `${key} contains placeholder text — use a real value` });

const startsWith = (prefix: string, key: string) =>
  z.string().refine((v) => v.startsWith(prefix), {
    message: `${key} should start with "${prefix}"`,
  });

const baseSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

  NEXT_PUBLIC_APP_URL: requiredString("NEXT_PUBLIC_APP_URL", "e.g. https://vidiyasetu.school")
    .pipe(z.string().url({ message: "NEXT_PUBLIC_APP_URL must be a valid URL" })),

  DATABASE_URL: optionalString(),
  DIRECT_URL: optionalString(),

  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: optionalString(),
  CLERK_SECRET_KEY: optionalString(),

  RAZORPAY_KEY_ID: optionalString(),
  RAZORPAY_KEY_SECRET: optionalString(),
  RAZORPAY_WEBHOOK_SECRET: optionalString(),

  AISENSY_API_KEY: optionalString(),

  NEXT_PUBLIC_SUPABASE_URL: optionalString(),
  SUPABASE_SERVICE_KEY: optionalString(),

  CRON_SECRET: optionalString(),

  POSTHOG_KEY: optionalString(),
  NEXT_PUBLIC_POSTHOG_HOST: optionalString(),

  SENTRY_DSN: optionalString(),
  NEXT_PUBLIC_SENTRY_DSN: optionalString(),
});

const productionSchema = baseSchema.extend({
  DATABASE_URL: requiredString("DATABASE_URL", "Postgres pooled connection")
    .pipe(startsWith("postgres", "DATABASE_URL")),
  DIRECT_URL: requiredString("DIRECT_URL", "Postgres direct connection")
    .pipe(startsWith("postgres", "DIRECT_URL")),
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: requiredString("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY")
    .pipe(startsWith("pk_", "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY")),
  CLERK_SECRET_KEY: requiredString("CLERK_SECRET_KEY")
    .pipe(startsWith("sk_", "CLERK_SECRET_KEY")),
  CRON_SECRET: requiredString("CRON_SECRET", "auths /api/cron/* callbacks"),
});

type Env = z.infer<typeof baseSchema>;

let cached: Env | null = null;

/**
 * Validates `process.env`. Throws `Error` with a multi-line message listing
 * every problem. Subsequent calls return the cached, parsed value.
 *
 * Call once at boot — `instrumentation.ts` does this for you.
 */
export function validateEnv(): Env {
  if (cached) return cached;
  // Only this Vercel preview may boot with mock data. Keep production checks strict.
  const isHostedDemo =
    process.env.VERCEL_ENV === "preview" &&
    process.env.VIDIYASETU_DEMO_MODE === "true" &&
    [
      process.env.DATABASE_URL,
      process.env.DIRECT_URL,
      process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
      process.env.CLERK_SECRET_KEY,
    ].every(isPlaceholder);
  const schema = isProd && !isHostedDemo ? productionSchema : baseSchema;
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `  • ${i.path.join(".") || "(env)"}: ${i.message}`)
      .join("\n");
    const banner =
      "\n══════════════════════════════════════════════════\n" +
      "  Vidiya Setu env validation failed\n" +
      "══════════════════════════════════════════════════\n";
    throw new Error(banner + issues + "\n");
  }
  cached = parsed.data;

  // Friendly warnings for optionals we'd really like to have.
  if (!isProd) {
    const opts = [
      ["DATABASE_URL", "Postgres — running with mock store"],
      ["NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "Clerk — running with mock auth"],
      ["RAZORPAY_KEY_ID", "Razorpay — payments simulated"],
      ["AISENSY_API_KEY", "AiSensy — WhatsApp simulated"],
    ] as const;
    const missing = opts.filter(([k]) => isPlaceholder(process.env[k]));
    if (missing.length > 0) {
      console.warn(
        "\n[vidiyasetu:env] Demo mode active. Optional keys not set:\n" +
          missing.map(([k, why]) => `  • ${k} → ${why}`).join("\n") +
          "\n"
      );
    }
  }

  return cached;
}

export type { Env };
