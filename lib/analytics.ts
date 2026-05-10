/**
 * Provider-agnostic event tracking surface for Vidiya Setu.
 *
 * Today: console-logs in dev, no-op in prod (no SDK installed).
 * Tomorrow: install `posthog-js` and wire it in `clientInit()` — the public
 * `track()` API is unchanged, so callers don't need to update.
 *
 * Why this layer exists: we want to call `track("first_attendance_marked")`
 * from anywhere without leaking SDK details into product code.
 */

export type EventName =
  // Acquisition
  | "landing_view"
  | "demo_form_submitted"
  | "sign_up_started"
  | "sign_up_completed"
  // Onboarding (4 steps in /onboarding/onboarding-flow.tsx)
  | "onboarding_step_completed"
  | "onboarding_completed"
  // Activation milestones — these are the ones that matter
  | "first_student_added"
  | "first_attendance_marked"
  | "first_fee_collected"
  | "first_homework_assigned"
  | "first_notice_sent"
  // Tour
  | "tour_started"
  | "tour_step_completed"
  | "tour_completed"
  | "tour_skipped"
  // Feature usage
  | "feature_used"
  | "session_duration"
  // Communications
  | "broadcast_sent"
  | "whatsapp_template_sent"
  // Reports
  | "report_exported"
  | "report_card_downloaded"
  // Settings
  | "settings_changed"
  | "data_exported";

export interface EventProperties {
  [key: string]: string | number | boolean | null | undefined;
}

interface IdentityHandle {
  userId?: string;
  schoolId?: string;
  role?: string;
  /** True for the seeded demo tenant; segments out of activation funnels. */
  demo?: boolean;
}

let identity: IdentityHandle = {};

/**
 * Attach user/school identity to subsequent events. Call after sign-in.
 */
export function identify(handle: IdentityHandle) {
  identity = { ...identity, ...handle };
  // TODO(prod): posthog.identify(userId, { schoolId, role, demo })
  // TODO(prod): Sentry.setUser({ id: userId, schoolId })
}

/**
 * Track an event. Safe to call from server actions or client components.
 * No-ops gracefully if no provider is configured.
 */
export function track(event: EventName, properties: EventProperties = {}) {
  const payload = {
    event,
    properties: {
      ...properties,
      ...identity,
      timestamp: new Date().toISOString(),
    },
  };

  // 1. PostHog (browser)
  if (typeof window !== "undefined") {
    const posthog = (window as { posthog?: { capture?: (e: string, p: object) => void } }).posthog;
    if (posthog?.capture) {
      try {
        posthog.capture(event, payload.properties);
      } catch {
        /* ignore */
      }
    }
  }

  // 2. PostHog (server) — TODO when posthog-node is installed
  // if (typeof window === "undefined" && posthogServer) {
  //   posthogServer.capture({ distinctId: identity.userId ?? "anonymous", event, properties: payload.properties });
  // }

  // 3. Dev console — easy to grep in the dev server log
  if (process.env.NODE_ENV === "development") {
    // eslint-disable-next-line no-console
    console.log(`[analytics] ${event}`, payload.properties);
  }
}

/**
 * Convenience for the activation milestones — only fires once per user
 * via localStorage so re-renders don't re-fire.
 */
export function trackOnce(event: EventName, properties: EventProperties = {}) {
  if (typeof window === "undefined") {
    track(event, properties);
    return;
  }
  const key = `vidiyasetu.tracked.${event}`;
  try {
    if (localStorage.getItem(key) === "1") return;
    localStorage.setItem(key, "1");
  } catch {
    /* ignore */
  }
  track(event, properties);
}

/**
 * Time how long a user has been active on a page. Returns a stop function.
 *   const stop = startSession("dashboard"); ... stop();
 */
export function startSession(label: string): () => void {
  const start = Date.now();
  return () => {
    track("session_duration", { label, ms: Date.now() - start });
  };
}
