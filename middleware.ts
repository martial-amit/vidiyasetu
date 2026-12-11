import { createServerClient } from "@supabase/ssr";
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { authCookieOptions, supabaseAuthConfig, usesSupabaseAuth } from "./lib/live-config";

const hasClerk = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.startsWith("pk_") &&
  !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY.includes("xxxx");

const legacyProtected = createRouteMatcher(["/dashboard(.*)", "/teacher(.*)", "/parent(.*)", "/onboarding(.*)", "/billing(.*)"]);
const legacyPublicAuth = createRouteMatcher(["/sign-in(.*)", "/sign-up(.*)"]);

const legacyMiddleware = hasClerk
  ? clerkMiddleware(async (auth, request) => {
      if (legacyProtected(request)) await auth.protect();
      if (legacyPublicAuth(request) && (await auth()).userId) {
        return NextResponse.redirect(new URL("/dashboard", request.url));
      }
      return NextResponse.next();
    })
  : () => NextResponse.next();

const authPosts = new Set(["/api/auth/sign-in", "/api/auth/sign-out", "/api/auth/email-link"]);
const workspacePosts = new Set([
  "/api/workspace/setup", "/api/workspace/class", "/api/workspace/student",
  "/api/workspace/student-status", "/api/workspace/payment",
]);
const publicRoutes = new Set(["/", "/sign-in", "/favicon.ico", "/api/health", "/auth/callback"]);
const formerWorkspace = /^\/(?:dashboard|onboarding|teacher|parent|billing|admin)(?:\/|$)/;

export async function middleware(request: NextRequest, event: NextFetchEvent) {
  if (!usesSupabaseAuth()) return legacyMiddleware(request, event);

  const { pathname } = request.nextUrl;
  if (request.method === "POST" && (authPosts.has(pathname) || workspacePosts.has(pathname))) {
    return NextResponse.next();
  }
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new NextResponse(null, { status: 405 });
  }
  if (pathname === "/sign-up") {
    return NextResponse.redirect(new URL("/sign-in?notice=invite", request.url));
  }
  if (formerWorkspace.test(pathname)) {
    return NextResponse.redirect(new URL("/workspace", request.url));
  }
  if (publicRoutes.has(pathname)) {
    const response = NextResponse.next();
    if (pathname === "/sign-in") response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
  if (pathname !== "/workspace") return new NextResponse(null, { status: 404 });

  const config = supabaseAuthConfig();
  if (!config) return NextResponse.redirect(new URL("/sign-in?notice=unavailable", request.url));

  let response = NextResponse.next({ request });
  const supabase = createServerClient(config.url, config.key, {
    cookieOptions: authCookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(updates) {
        for (const { name, value } of updates) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of updates) response.cookies.set(name, value, options);
      },
    },
  });

  await supabase.auth.getClaims();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
