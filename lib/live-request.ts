import { NextResponse } from "next/server";

const previousProductionOrigin = "https://vidiyasetu.vercel.app";

export function appOrigin(request: Request) {
  const requestOrigin = new URL(request.url).origin;
  const canonical = new URL(process.env.NEXT_PUBLIC_APP_URL ?? request.url).origin;
  // Keep forms and Supabase PKCE callbacks on the host that owns their cookies.
  if (process.env.VERCEL_ENV === "production" && requestOrigin === previousProductionOrigin) {
    return previousProductionOrigin;
  }
  return canonical;
}

export function appRedirect(path: string, request: Request) {
  return NextResponse.redirect(new URL(path, appOrigin(request)), {
    status: 303,
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function liveForm(request: Request) {
  const contentType = request.headers.get("content-type")?.split(";")[0]?.trim();
  const origin = appOrigin(request);
  if (request.headers.get("origin") !== origin || new URL(request.url).origin !== origin ||
      contentType !== "application/x-www-form-urlencoded") {
    return null;
  }

  const length = Number(request.headers.get("content-length"));
  if (length > 8192) return null;
  const body = await request.text();
  return body.length <= 8192 ? new URLSearchParams(body) : null;
}
