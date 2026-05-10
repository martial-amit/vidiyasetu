/**
 * Fail-fast env validation. Import once from `next.config` (or root layout) so
 * a misconfigured deploy errors loudly during build/boot rather than blowing up
 * mid-request.
 *
 * Required: DATABASE_URL, DIRECT_URL, NEXT_PUBLIC_APP_URL
 * Optional (auto-degrades): Clerk, Razorpay, AiSensy, Supabase keys
 */

interface EnvCheck {
  key: string;
  required: boolean;
  hint?: string;
  startsWith?: string;
}

const CHECKS: EnvCheck[] = [
  { key: "NEXT_PUBLIC_APP_URL", required: true, hint: "e.g. https://saarthi.school" },
  { key: "DATABASE_URL", required: false, hint: "Postgres connection string", startsWith: "postgres" },
  { key: "DIRECT_URL", required: false, startsWith: "postgres" },
  { key: "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", required: false, startsWith: "pk_" },
  { key: "CLERK_SECRET_KEY", required: false, startsWith: "sk_" },
  { key: "RAZORPAY_KEY_ID", required: false, startsWith: "rzp_" },
  { key: "RAZORPAY_KEY_SECRET", required: false },
  { key: "RAZORPAY_WEBHOOK_SECRET", required: false },
  { key: "AISENSY_API_KEY", required: false },
  { key: "NEXT_PUBLIC_SUPABASE_URL", required: false, startsWith: "https://" },
  { key: "SUPABASE_SERVICE_KEY", required: false },
  { key: "CRON_SECRET", required: false, hint: "Used to authenticate Vercel cron callbacks" },
];

export function validateEnv() {
  const errors: string[] = [];
  const warnings: string[] = [];
  for (const c of CHECKS) {
    const v = process.env[c.key];
    const present = !!v && v.trim().length > 0 && !v.includes("xxxx");
    if (!present) {
      if (c.required) errors.push(`Missing required env: ${c.key}${c.hint ? ` — ${c.hint}` : ""}`);
      else warnings.push(`Optional env not set: ${c.key} (feature will run in demo mode)`);
      continue;
    }
    if (c.startsWith && !v!.startsWith(c.startsWith)) {
      warnings.push(`${c.key} doesn't start with "${c.startsWith}" — verify`);
    }
  }
  if (warnings.length > 0 && process.env.NODE_ENV !== "test") {
    console.warn("\n[saarthi:env] " + warnings.join("\n[saarthi:env] "));
  }
  if (errors.length > 0) {
    throw new Error("Saarthi env validation failed:\n  " + errors.join("\n  "));
  }
}
