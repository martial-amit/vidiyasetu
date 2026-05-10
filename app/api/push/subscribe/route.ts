import { NextResponse, type NextRequest } from "next/server";
import { registerSubscription, unregisterSubscription } from "@/lib/push-notifications";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "unauthenticated" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as { endpoint: string; keys: { p256dh: string; auth: string } };
    if (!body?.endpoint) {
      return NextResponse.json({ ok: false, error: "missing endpoint" }, { status: 400 });
    }
    const sub = registerSubscription({
      endpoint: body.endpoint,
      keys: body.keys,
      userId: user.id,
      userRole: user.role === "SCHOOL_ADMIN" ? "admin" : user.role === "TEACHER" ? "teacher" : "parent",
      createdAt: new Date().toISOString(),
    });
    return NextResponse.json({ ok: true, subscription: { endpoint: sub.endpoint } });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const body = (await req.json()) as { endpoint: string };
    const removed = unregisterSubscription(body.endpoint);
    return NextResponse.json({ ok: removed });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 400 });
  }
}
