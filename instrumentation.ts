/**
 * Next.js boot hook (`next.config` opts in via experimental.instrumentationHook
 * historically; in Next 15 the file is auto-loaded). Runs once when the server
 * (Node or Edge) boots.
 *
 * We use it to validate env so a misconfigured deploy fails fast at startup
 * instead of mid-request.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { validateEnv } = await import("./lib/env");
    try {
      validateEnv();
    } catch (err) {
      console.error(err instanceof Error ? err.message : err);
      // In production we want the process to exit so the orchestrator restarts /
      // surfaces the failure. In dev we keep going so HMR + the dashboard work.
      if (process.env.NODE_ENV === "production") process.exit(1);
    }
  }
}
