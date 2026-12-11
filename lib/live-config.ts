export function usesSupabaseAuth() {
  return process.env.VERCEL_ENV === "production" || process.env.VIDIYASETU_LIVE_MODE === "true";
}

export function ownerEmail() {
  return process.env.VIDIYASETU_BOOTSTRAP_EMAIL?.trim().toLowerCase();
}

export function supabaseAuthConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return url && key ? { url, key } : null;
}

export const authCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
};
