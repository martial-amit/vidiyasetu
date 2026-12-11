import { BrandLink, FormField, Notice, button, field, secondaryButton } from "./ui";

const messages: Record<string, string> = {
  invalid: "We couldn't sign you in. Check your email and password and try again.",
  limited: "Too many attempts. Wait a few minutes before trying again.",
  unavailable: "Sign-in is temporarily unavailable. Try again later.",
  sent: "If this email has access, a sign-in link will arrive shortly. Open it in this browser.",
  link: "That sign-in link expired or was opened in a different browser. Request a new link.",
  invite: "Access is set up by the Vidiya Setu team. Sign in with the account you were given.",
};

export function LiveSignIn({ notice }: { notice?: string }) {
  const message = notice && Object.hasOwn(messages, notice) ? messages[notice] : undefined;

  return <main className="grid min-h-screen place-items-center bg-slate-50 px-5 py-12">
    <div className="w-full max-w-md">
      <div className="mb-8"><BrandLink /></div>
      <section className="rounded-2xl border bg-card p-6 sm:p-8">
        <h1 className="text-3xl font-semibold tracking-tight">Sign in</h1>
        <p className="mb-6 mt-2 text-sm text-muted-foreground">Use your school account to open the workspace.</p>
        {message && <div className="mb-5"><Notice tone={notice === "sent" ? "success" : "error"}>{message}</Notice></div>}
        <form method="post" action="/api/auth/sign-in" className="grid gap-4">
          <FormField label="Email address">
            <input className={field} name="email" type="email" autoComplete="username" maxLength={254} required />
          </FormField>
          <FormField label="Password">
            <input className={field} name="password" type="password" autoComplete="current-password" maxLength={256} required />
          </FormField>
          <button className={button} type="submit">Sign in</button>
        </form>
        <details className="mt-6 border-t pt-4" open={notice === "sent" || notice === "link" || undefined}>
          <summary className="cursor-pointer text-sm font-medium">School owner? Sign in by email link</summary>
          <form method="post" action="/api/auth/email-link" className="mt-4 grid gap-3">
            <FormField label="Owner email address">
              <input className={field} name="email" type="email" autoComplete="email" maxLength={254} required />
            </FormField>
            <button type="submit" className={secondaryButton}>Send sign-in link</button>
          </form>
        </details>
      </section>
    </div>
  </main>;
}
