import { liveAuthClient } from "@/lib/live-auth";
import { usesSupabaseAuth, supabaseAuthConfig } from "@/lib/live-config";
import { appRedirect } from "@/lib/live-request";

export async function GET(request: Request) {
  if (!usesSupabaseAuth()) return new Response(null, { status: 404 });
  if (!supabaseAuthConfig()) return appRedirect("/sign-in?notice=unavailable", request);

  const code = new URL(request.url).searchParams.get("code");
  if (!code) return appRedirect("/sign-in?notice=link", request);

  const client = await liveAuthClient();
  const { error } = await client.auth.exchangeCodeForSession(code);
  return error ? appRedirect("/sign-in?notice=link", request) : appRedirect("/workspace", request);
}
