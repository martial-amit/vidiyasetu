import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import type { UserRole } from "@prisma/client";
import { features, isDemoMode } from "@/lib/config";

/**
 * Auth surface. Tries Clerk first; falls back to a deterministic demo user when
 * Clerk keys aren't configured (CLAUDE.md: "If API keys are missing in .env,
 * use mock implementations and add clear TODO comments").
 *
 * TODO(prod): replace mock branch with required Clerk auth once keys are wired.
 */

export type VidiyaSetuUser = {
  id: string;
  clerkId?: string | null;
  schoolId?: string | null;
  email?: string | null;
  phone?: string | null;
  firstName: string;
  lastName?: string | null;
  avatarUrl?: string | null;
  role: UserRole;
  /** Subscription gate — set by lookups against DB */
  subscriptionActive?: boolean;
};

const DEMO_USER: VidiyaSetuUser = {
  id: "demo_user",
  clerkId: null,
  schoolId: "demo_school",
  email: "demo@vidiyasetu.app",
  phone: "+919999912345",
  firstName: "Demo",
  lastName: "Admin",
  avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=demo-admin-sunrise",
  role: "SCHOOL_ADMIN",
  subscriptionActive: true,
};

/**
 * Returns the current user, or null if anonymous. Never throws.
 * Server-only — call from layouts, page server components, server actions, or
 * route handlers.
 *
 * Wrapped in React `cache()` so layout + page + nested RSCs share one Clerk
 * round-trip per request. Without this, a typical dashboard render calls
 * Clerk 3-4× (layout, page, components).
 */
export const getCurrentUser = cache(async (): Promise<VidiyaSetuUser | null> => {
  if (!features.clerk) return DEMO_USER;

  try {
    // Lazy import so non-Clerk environments don't pay the cost.
    const { auth, currentUser } = await import("@clerk/nextjs/server");
    const { userId } = await auth();
    if (!userId) return null;
    const cu = await currentUser();
    if (!cu) return null;

    const meta = (cu.publicMetadata ?? {}) as { schoolId?: string; role?: UserRole };

    return {
      id: cu.id,
      clerkId: cu.id,
      schoolId: meta.schoolId ?? null,
      email: cu.emailAddresses[0]?.emailAddress ?? null,
      phone: cu.phoneNumbers[0]?.phoneNumber ?? null,
      firstName: cu.firstName ?? "User",
      lastName: cu.lastName ?? null,
      avatarUrl: cu.imageUrl ?? null,
      role: (meta.role ?? "SCHOOL_ADMIN") as UserRole,
    };
  } catch (err) {
    console.error("[auth] getCurrentUser failed", err);
    return null;
  }
});

/** Redirects to /sign-in when the request is not authenticated. */
export async function requireAuth(): Promise<VidiyaSetuUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  return user;
}

export async function requireRole(...roles: UserRole[]): Promise<VidiyaSetuUser> {
  const user = await requireAuth();
  if (!roles.includes(user.role)) redirect(rolesHome(user.role));
  return user;
}

export async function getSchoolId(): Promise<string | null> {
  const user = await getCurrentUser();
  return user?.schoolId ?? null;
}

/** Blocks routes when subscription is expired — except billing/onboarding. */
export async function requireActiveSubscription(): Promise<VidiyaSetuUser> {
  const user = await requireAuth();
  if (!user.subscriptionActive && !isDemoMode) redirect("/billing");
  return user;
}

/** Where each role lands by default. */
export function rolesHome(role: UserRole): string {
  switch (role) {
    case "TEACHER":
      return "/dashboard/teacher";
    case "PARENT":
    case "STUDENT":
      return "/dashboard/parent";
    case "SUPER_ADMIN":
    case "SCHOOL_ADMIN":
    default:
      return "/dashboard/admin";
  }
}
