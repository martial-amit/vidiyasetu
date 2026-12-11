import { z } from "zod";
import { liveAuthClient } from "@/lib/live-auth";
import { ownerEmail, supabaseAuthConfig, usesSupabaseAuth } from "@/lib/live-config";
import { appRedirect, liveForm } from "@/lib/live-request";

const credentials = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(256),
});

export async function POST(request: Request, context: { params: Promise<{ operation: string }> }) {
  if (!usesSupabaseAuth()) return new Response(null, { status: 404 });
  const { operation } = await context.params;
  if (operation !== "sign-in" && operation !== "sign-out" && operation !== "email-link") return new Response(null, { status: 404 });
  const form = await liveForm(request);
  if (!form) return new Response("Invalid request", { status: 403 });
  if (!supabaseAuthConfig()) return appRedirect("/sign-in?notice=unavailable", request);

  const client = await liveAuthClient();
  if (operation === "sign-out") {
    const { error } = await client.auth.signOut({ scope: "local" });
    return appRedirect(error ? "/workspace?notice=signout" : "/sign-in", request);
  }

  if (operation === "email-link") {
    const allowedEmail = ownerEmail();
    const email = form.get("email")?.trim().toLowerCase();
    if (allowedEmail && email === allowedEmail) {
      const base = process.env.NEXT_PUBLIC_APP_URL ?? request.url;
      const { error } = await client.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: new URL("/auth/callback", base).toString() },
      });
      if (error?.status === 429) return appRedirect("/sign-in?notice=limited", request);
      if (error) {
        console.error("Owner sign-in email failed", error.status || "unknown");
        return appRedirect("/sign-in?notice=unavailable", request);
      }
    }
    return appRedirect("/sign-in?notice=sent", request);
  }

  const input = credentials.safeParse({
    email: form.get("email")?.trim(),
    password: form.get("password"),
  });
  if (!input.success) return appRedirect("/sign-in?notice=invalid", request);

  const { error } = await client.auth.signInWithPassword(input.data);
  if (error) {
    return appRedirect(error.status === 429 ? "/sign-in?notice=limited" : "/sign-in?notice=invalid", request);
  }
  return appRedirect("/workspace", request);
}
