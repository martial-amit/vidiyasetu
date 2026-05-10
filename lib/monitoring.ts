/**
 * Error monitoring stub — wraps the Sentry surface so swapping in
 * `@sentry/nextjs` later is a one-file change.
 *
 * To enable Sentry:
 *   pnpm add @sentry/nextjs
 *   npx @sentry/wizard@latest -i nextjs
 *   set SENTRY_DSN + NEXT_PUBLIC_SENTRY_DSN in env
 *   replace the no-op exports below with the real ones
 */

type Severity = "fatal" | "error" | "warning" | "log" | "info" | "debug";

export interface ErrorContext {
  user?: { id: string; schoolId?: string; role?: string };
  tags?: Record<string, string>;
  extra?: Record<string, unknown>;
  level?: Severity;
}

/**
 * Capture an exception with optional context. Always safe to call —
 * never throws, never blocks.
 */
export function captureException(err: unknown, context: ErrorContext = {}) {
  // eslint-disable-next-line no-console
  console.error("[monitoring]", err, context);
  // TODO(prod): Sentry.captureException(err, {
  //   user: context.user,
  //   tags: context.tags,
  //   extra: context.extra,
  //   level: context.level ?? "error",
  // });
}

export function captureMessage(message: string, context: ErrorContext = {}) {
  // eslint-disable-next-line no-console
  console.log("[monitoring]", message, context);
  // TODO(prod): Sentry.captureMessage(message, { ... });
}

export function setUser(user: { id: string; schoolId?: string; role?: string } | null) {
  void user;
  // TODO(prod): Sentry.setUser(user)
}

/**
 * Wrap a server action / route handler so unhandled errors are reported
 * once with full context. The original error still bubbles to the caller.
 */
export function withMonitoring<TArgs extends unknown[], TResult>(
  name: string,
  fn: (...args: TArgs) => Promise<TResult>
): (...args: TArgs) => Promise<TResult> {
  return async (...args: TArgs) => {
    try {
      return await fn(...args);
    } catch (err) {
      captureException(err, { tags: { action: name } });
      throw err;
    }
  };
}
