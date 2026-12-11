import Link from "next/link";
import { BrandLink, FormField, Notice, button, field, secondaryButton } from "./ui";
import { ThemeSwitch } from "./theme-switch";
import { PasswordField } from "./password-field";

const messages: Record<string, string> = {
  invalid: "That email and password didn't match. If you haven't set a password, use an email link.",
  limited: "Too many attempts. Wait a few minutes before trying again.",
  unavailable: "Sign-in is temporarily unavailable. Try again later.",
  sent: "If this email has access, a sign-in link will arrive shortly. Open it in this browser.",
  link: "That sign-in link expired or was opened in a different browser. Request a new one.",
  invite: "Sign in with the email enabled for your school workspace.",
  "signup-sent": "Check your inbox for a confirmation link and open it in this browser. If you already have an account, sign in or use an email link.",
  "signup-access": "This email isn't enabled for account creation. Use the email approved for your school workspace.",
  "signup-invalid": "Use a valid email address and enter the same password twice. Choose at least 12 characters.",
  "signup-unavailable": "We couldn't send your confirmation email right now. Try again later or use the email-link sign-in option if you already have access.",
};

const textLink = "font-semibold text-blue-700 underline-offset-4 hover:underline dark:text-blue-300";

function AuthLayout({ title, subtitle, children, signup }: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  signup?: boolean;
}) {
  return <div className="min-h-screen bg-background text-foreground">
    <header className="border-b border-border bg-card/70">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8">
        <BrandLink />
        <div className="flex items-center gap-3">
          <Link className={secondaryButton} href={signup ? "/sign-in" : "/sign-up"}>{signup ? "Sign in" : "Create account"}</Link>
          <ThemeSwitch />
        </div>
      </div>
    </header>
    <main className="mx-auto grid max-w-5xl items-start gap-10 px-5 py-10 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-20 lg:py-24">
      <div className="lg:pt-9">
        <p className="mb-3 text-sm font-semibold text-blue-700 dark:text-blue-300">School workspace</p>
        <h1 className="max-w-lg text-balance text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-md text-pretty leading-7 text-muted-foreground">{subtitle}</p>
        <Link href="/" className={textLink + " mt-6 inline-block text-sm"}>Back to homepage</Link>
      </div>
      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">{children}</section>
    </main>
  </div>;
}

function StatusMessage({ notice }: { notice?: string }) {
  const message = notice && Object.hasOwn(messages, notice) ? messages[notice] : undefined;
  if (!message) return null;
  return <div className="mb-5"><Notice tone={notice === "sent" || notice === "signup-sent" ? "success" : "error"}>{message}</Notice></div>;
}

export function LiveSignIn({ notice, method }: { notice?: string; method?: string }) {
  const email = method === "email" || notice === "sent" || notice === "link";

  return <AuthLayout title="Sign in to Vidiya Setu" subtitle="Open your school workspace to manage classes, students and fee records.">
    <nav className="mb-5 grid grid-cols-2 gap-1 rounded-lg border border-border bg-muted/55 p-1" aria-label="Sign-in method">
      <Link href="/sign-in" aria-current={email ? undefined : "page"}
        className={"rounded-md px-3 py-2 text-center text-sm font-semibold " + (email ? "text-muted-foreground hover:text-foreground" : "bg-card text-foreground shadow-sm")}>Password</Link>
      <Link href="/sign-in?method=email" aria-current={email ? "page" : undefined}
        className={"rounded-md px-3 py-2 text-center text-sm font-semibold " + (email ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>Email link</Link>
    </nav>
    <StatusMessage notice={notice} />
    <form method="post" action={email ? "/api/auth/email-link" : "/api/auth/sign-in"} className="grid gap-4">
      <FormField label="Email address">
        <input className={field} name="email" type="email" autoComplete="username" maxLength={254}
          placeholder="you@school.com" required />
      </FormField>
      {email ? <p className="text-sm leading-6 text-muted-foreground">Use the email approved for your school. Open the link in this browser.</p> : <PasswordField />}
      <button className={button} type="submit">{email ? "Send sign-in link" : "Sign in"}</button>
    </form>
    <div className="mt-5 grid gap-2 border-t border-border pt-4 text-sm text-muted-foreground">
      <p>First time here? <Link href="/sign-up" className={textLink}>Create account</Link></p>
      {!email && <p>Can’t use a password? <Link href="/sign-in?method=email" className={textLink}>Sign in by email link</Link></p>}
    </div>
  </AuthLayout>;
}

export function LiveSignUp({ notice }: { notice?: string }) {
  return <AuthLayout title="Create your school account" signup
    subtitle="Verify your email first. After signing in, you can set up your school, add classes and start saving records.">
    <h2 className="mb-2 text-xl font-semibold tracking-tight">Create account</h2>
    <p className="mb-5 text-sm leading-6 text-muted-foreground">Registration is currently invite-only. Use the email enabled for your school workspace.</p>
    <StatusMessage notice={notice} />
    <form method="post" action="/api/auth/sign-up" className="grid gap-4">
      <FormField label="Approved email address">
        <input className={field} name="email" type="email" autoComplete="username" maxLength={254}
          placeholder="you@school.com" required />
      </FormField>
      <PasswordField autoComplete="new-password" />
      <PasswordField label="Confirm password" name="confirmation" autoComplete="new-password" />
      <p className="text-xs text-muted-foreground">Use at least 12 characters.</p>
      <button className={button} type="submit">Create account</button>
    </form>
    <p className="mt-5 border-t border-border pt-4 text-sm text-muted-foreground">Already registered? <Link href="/sign-in" className={textLink}>Sign in</Link></p>
  </AuthLayout>;
}
