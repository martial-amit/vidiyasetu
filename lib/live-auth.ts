import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";
import { db } from "@/lib/db";
import { authCookieOptions, ownerEmail, supabaseAuthConfig } from "@/lib/live-config";

export async function liveAuthClient() {
  const config = supabaseAuthConfig();
  if (!config) throw new Error("Supabase Auth is not configured");
  const jar = await cookies();
  return createServerClient(config.url, config.key, {
    cookieOptions: authCookieOptions,
    cookies: {
      getAll: () => jar.getAll(),
      setAll(updates) {
        try {
          for (const { name, value, options } of updates) jar.set(name, value, options);
        } catch (error) {
          // Middleware refreshes cookies before rendering a read-only Server Component.
          if (!(error instanceof Error) || !error.message.includes("Cookies can only be modified")) throw error;
        }
      },
    },
  });
}

export const workspaceAccess = cache(async () => {
  const auth = await liveAuthClient();
  const { data, error } = await auth.auth.getUser();
  const identity = data.user;
  if (error || !identity?.email || !identity.email_confirmed_at) {
    return { kind: "signed-out" } as const;
  }

  const user = await db.user.findUnique({
    where: { id: identity.id },
    select: {
      id: true, active: true, role: true, firstName: true,
      school: { select: { id: true, name: true, city: true } },
    },
  });

  if (user?.active && user.role === "SCHOOL_ADMIN" && user.school) {
    return { kind: "school", user, school: user.school } as const;
  }

  if (!user && identity.email.toLowerCase() === ownerEmail()) {
    return { kind: "setup", identity: { id: identity.id, email: identity.email } } as const;
  }

  return { kind: "unassigned" } as const;
});
