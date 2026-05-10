/**
 * Vidiya Setu middleware
 *
 * - When Clerk keys are configured: protects /dashboard, /teacher, /parent,
 *   /onboarding, /billing — redirects unauthenticated users to /sign-in.
 * - When Clerk keys are missing (demo mode): no-op pass-through so the dev
 *   experience works out of the box.
 *
 * NOTE: middleware runs on the Edge Runtime; we lazy-import Clerk only when
 * keys are present (the static import works at edge but throws at first call
 * without keys, so a key-gate is sufficient).
 */
import { NextResponse, type NextRequest } from "next/server";
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const hasClerk =
  !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY.startsWith("pk_") &&
  !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY.includes("xxxx");

const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/teacher(.*)",
  "/parent(.*)",
  "/onboarding(.*)",
  "/billing(.*)",
]);

const isPublicAuth = createRouteMatcher(["/sign-in(.*)", "/sign-up(.*)"]);

const handler = hasClerk
  ? clerkMiddleware(async (auth, req) => {
      // Auth gate
      if (isProtectedRoute(req)) {
        await auth.protect();
      }

      // If signed in and visiting auth page, bounce to dashboard
      if (isPublicAuth(req)) {
        const { userId } = await auth();
        if (userId) return NextResponse.redirect(new URL("/dashboard", req.url));
      }

      return NextResponse.next();
    })
  : (_req: NextRequest) => NextResponse.next();

export default handler;

export const config = {
  matcher: [
    // Run on app pages; exclude Next assets and static files
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
    // Always run for api/trpc
    "/(api|trpc)(.*)",
  ],
};
