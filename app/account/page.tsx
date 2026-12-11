import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BrandLink, Notice, Panel, button } from "@/components/workspace/ui";
import { PasswordField } from "@/components/workspace/password-field";
import { ThemeSwitch } from "@/components/workspace/theme-switch";
import { workspaceAccess } from "@/lib/live-auth";
import { supabaseAuthConfig, usesSupabaseAuth } from "@/lib/live-config";

export const dynamic = "force-dynamic";

const messages: Record<string, string> = {
  "password-updated": "Password saved. You can now use it to sign in.",
  "password-invalid": "Enter the same password twice. Choose at least 12 characters.",
  "password-unavailable": "Your password could not be saved. Sign in again by email link and retry.",
};

export default async function AccountPage({ searchParams }: {
  searchParams: Promise<{ notice?: string }>;
}) {
  if (!usesSupabaseAuth()) notFound();
  if (!supabaseAuthConfig()) redirect("/sign-in?notice=unavailable");
  const access = await workspaceAccess();
  if (access.kind === "signed-out") redirect("/sign-in?method=email");
  if (access.kind === "unassigned") redirect("/workspace");

  const { notice } = await searchParams;
  const message = notice && Object.hasOwn(messages, notice) ? messages[notice] : undefined;

  return <div className="min-h-screen bg-background text-foreground">
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <BrandLink /><ThemeSwitch />
      </div>
    </header>
    <main className="mx-auto grid max-w-xl gap-5 px-5 py-10">
      <Link href="/workspace" className="w-fit text-sm font-medium underline-offset-4 hover:underline">Back to workspace</Link>
      <h1 className="text-3xl font-semibold tracking-tight">My account</h1>
      {message && <Notice tone={notice === "password-updated" ? "success" : "error"}>{message}</Notice>}
      <Panel title="Set or change your password">
        <form method="post" action="/api/auth/password" className="grid gap-4">
          <PasswordField label="New password" name="password" autoComplete="new-password" />
          <PasswordField label="Confirm password" name="confirmation" autoComplete="new-password" />
          <p className="text-xs text-muted-foreground">Use at least 12 characters.</p>
          <button className={button} type="submit">Save password</button>
        </form>
      </Panel>
    </main>
  </div>;
}
