import { NextResponse } from "next/server";

export function appRedirect(path: string, request: Request) {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? request.url;
  return NextResponse.redirect(new URL(path, base), {
    status: 303,
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function liveForm(request: Request) {
  const contentType = request.headers.get("content-type")?.split(";")[0]?.trim();
  const base = process.env.NEXT_PUBLIC_APP_URL ?? request.url;
  if (request.headers.get("origin") !== new URL(base).origin ||
      contentType !== "application/x-www-form-urlencoded") {
    return null;
  }

  const length = Number(request.headers.get("content-length"));
  if (length > 8192) return null;
  const body = await request.text();
  return body.length <= 8192 ? new URLSearchParams(body) : null;
}
