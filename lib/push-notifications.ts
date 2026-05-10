/**
 * Web push notifications — scaffold only. v1 stores subscriptions in a
 * local registry; v2 will sync to Prisma and use `web-push` to deliver
 * via VAPID keys.
 *
 * Usage in client:
 *   const reg = await navigator.serviceWorker.register("/sw.js");
 *   const sub = await reg.pushManager.subscribe({ ... });
 *   await registerPushSubscription(sub);
 */

export interface PushSubscriptionDTO {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
  userId: string;
  userRole: "admin" | "teacher" | "parent";
  createdAt: string;
}

const subscriptions: PushSubscriptionDTO[] = [];

export function registerSubscription(sub: PushSubscriptionDTO) {
  // Replace existing subscription for the same endpoint
  const idx = subscriptions.findIndex((s) => s.endpoint === sub.endpoint);
  if (idx >= 0) subscriptions[idx] = sub;
  else subscriptions.push(sub);
  return sub;
}

export function unregisterSubscription(endpoint: string) {
  const idx = subscriptions.findIndex((s) => s.endpoint === endpoint);
  if (idx >= 0) {
    subscriptions.splice(idx, 1);
    return true;
  }
  return false;
}

export function listSubscriptions(filter?: { userId?: string; userRole?: PushSubscriptionDTO["userRole"] }) {
  let rows = subscriptions.slice();
  if (filter?.userId) rows = rows.filter((s) => s.userId === filter.userId);
  if (filter?.userRole) rows = rows.filter((s) => s.userRole === filter.userRole);
  return rows;
}

export interface PushNotificationPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  data?: Record<string, unknown>;
  actions?: { action: string; title: string }[];
}

/**
 * v1: logs to console (mock). v2: uses `web-push` package with VAPID keys
 * from env (NEXT_PUBLIC_VAPID_PUBLIC_KEY + VAPID_PRIVATE_KEY) to actually
 * deliver to the client.
 */
export async function sendPush(
  subscription: PushSubscriptionDTO,
  payload: PushNotificationPayload
): Promise<{ ok: boolean; mocked: boolean; error?: string }> {
  const vapidConfigured =
    !!process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && !!process.env.VAPID_PRIVATE_KEY;
  if (!vapidConfigured) {
    console.log("[push:mock]", subscription.userId, payload.title, payload.body);
    return { ok: true, mocked: true };
  }
  // TODO(prod): import("web-push") with VAPID keys and send for real
  return { ok: true, mocked: false };
}

export async function sendPushToUser(userId: string, payload: PushNotificationPayload) {
  const subs = listSubscriptions({ userId });
  const results = await Promise.all(subs.map((s) => sendPush(s, payload)));
  return {
    sent: results.filter((r) => r.ok).length,
    failed: results.filter((r) => !r.ok).length,
  };
}

export async function sendPushBroadcast(
  role: PushSubscriptionDTO["userRole"],
  payload: PushNotificationPayload
) {
  const subs = listSubscriptions({ userRole: role });
  const results = await Promise.all(subs.map((s) => sendPush(s, payload)));
  return {
    sent: results.filter((r) => r.ok).length,
    failed: results.filter((r) => !r.ok).length,
    total: subs.length,
  };
}
