/**
 * Runtime feature flags. We let many things degrade gracefully when third-party
 * keys are missing so the app boots in any environment.
 */

import { databaseUrl } from "./database-env";

const stringSet = (v?: string) => !!v && v.trim().length > 0 && !v.includes("xxxx");

export const features = {
  clerk:
    stringSet(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) &&
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY!.startsWith("pk_"),
  database: Boolean(databaseUrl()),
  razorpay: stringSet(process.env.RAZORPAY_KEY_ID),
  whatsapp: stringSet(process.env.AISENSY_API_KEY),
  storage: stringSet(process.env.NEXT_PUBLIC_SUPABASE_URL),
};

/** True when running in pure dev preview (no live integrations). */
export const isDemoMode = !features.clerk || !features.database;
