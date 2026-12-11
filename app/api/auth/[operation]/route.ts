import { z } from "zod";
import { liveAuthClient, workspaceAccess } from "@/lib/live-auth";
import { ownerEmail, supabaseAuthConfig, usesSupabaseAuth } from "@/lib/live-config";
import { appRedirect, liveForm } from "@/lib/live-request";

const emailAddress = z.email().max(254);
const credentials = z.object({ email: emailAddress, password: z.string().min(1).max(256) });
const newPasswordFields = z.object({
  password: z.string().min(12).max(128),
  confirmation: z.string().max(128),
}).refine(({ password, confirmation }) => password === confirmation);
const authOperation = z.enum(["sign-in", "sign-out", "email-link", "sign-up", "password"]);

export async function POST(request: Request, context: { params: Promise<{ operation: string }> }) {
  if (!usesSupabaseAuth()) return new Response(null, { status: 404 });
  const parsed = authOperation.safeParse((await context.params).operation);
  if (!parsed.success) return new Response(null, { status: 404 });

  const operation = parsed.data;
  const form = await liveForm(request);
  if (!form) return new Response("Invalid request", { status: 403 });
  if (!supabaseAuthConfig()) {
    return appRedirect(operation === "sign-up" ? "/sign-up?notice=signup-unavailable" : "/sign-in?notice=unavailable", request);
  }

  const client = await liveAuthClient();
  if (operation === "sign-out") {
    const { error } = await client.auth.signOut({ scope: "local" });
    return appRedirect(error ? "/workspace?notice=signout" : "/sign-in", request);
  }

  const email = form.get("email")?.trim().toLowerCase();
  const callback = new URL("/auth/callback", process.env.NEXT_PUBLIC_APP_URL ?? request.url).toString();

  if (operation === "email-link") {
    if (email && email === ownerEmail()) {
      const { error } = await client.auth.signInWithOtp({ email, options: { emailRedirectTo: callback } });
      if (error?.status === 429) return appRedirect("/sign-in?method=email&notice=limited", request);
      if (error) {
        console.error("Owner sign-in email failed", error.status || "unknown");
        return appRedirect("/sign-in?method=email&notice=unavailable", request);
      }
    }
    return appRedirect("/sign-in?method=email&notice=sent", request);
  }

  if (operation === "sign-up" || operation === "password") {
    const input = newPasswordFields.safeParse({
      password: form.get("password"),
      confirmation: form.get("confirmation"),
    });

    if (operation === "password") {
      const access = await workspaceAccess();
      if (access.kind === "signed-out") return appRedirect("/sign-in?method=email", request);
      if (access.kind !== "school" && access.kind !== "setup") return new Response(null, { status: 403 });
      if (!input.success) return appRedirect("/account?notice=password-invalid", request);
      const { error } = await client.auth.updateUser({ password: input.data.password });
      return appRedirect(error ? "/account?notice=password-unavailable" : "/account?notice=password-updated", request);
    }

    const address = emailAddress.safeParse(email);
    if (!input.success || !address.success) return appRedirect("/sign-up?notice=signup-invalid", request);
    if (address.data !== ownerEmail()) return appRedirect("/sign-up?notice=signup-access", request);

    const { data, error } = await client.auth.signUp({
      email: address.data,
      password: input.data.password,
      options: { emailRedirectTo: callback },
    });
    if (data.session) {
      await client.auth.signOut({ scope: "local" });
      console.error("School signup unexpectedly bypassed email confirmation");
      return appRedirect("/sign-up?notice=signup-unavailable", request);
    }
    if (error) {
      const duplicate = error.code === "user_already_exists" || error.code === "email_exists";
      const notice = duplicate ? "signup-sent" : error.status === 429 ? "limited" : "signup-unavailable";
      return appRedirect("/sign-up?notice=" + notice, request);
    }
    return appRedirect("/sign-up?notice=signup-sent", request);
  }

  const input = credentials.safeParse({ email, password: form.get("password") });
  if (!input.success) return appRedirect("/sign-in?notice=invalid", request);
  const { error } = await client.auth.signInWithPassword(input.data);
  if (error) return appRedirect(error.status === 429 ? "/sign-in?notice=limited" : "/sign-in?notice=invalid", request);
  return appRedirect("/workspace", request);
}
