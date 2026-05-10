# Security review

A self-conducted review of where Vidya Setu stands against OWASP
Top 10 + the Indian-context risks specific to a school SaaS. **Not a
substitute for a paid penetration test** — book one before
onboarding any school over 1,000 students.

Last reviewed: see git log on this file.

## Scoring

For each item: **Mitigated** (we have a control), **Partial**
(control exists but coverage is incomplete), **Pending** (control
not yet built — date by which we'll fix it).

## OWASP Top 10 (2021)

### A01: Broken access control

**Status:** Partial.

What we have:
- Role-based gates: `requireAuth`, `requireRole(...roles)`,
  `requireSuperAdmin` (`lib/auth.ts`).
- Subscription gate: `requireActiveSubscription`.
- Multi-tenant isolation by `schoolId` on every domain row.
  Prisma `$extends` middleware auto-injects the schoolId so it's
  not optional at the call-site.
- `withTenant(schoolId, fn)` AsyncLocalStorage so server actions
  can't accidentally leak across tenants.

What's missing / partial:
- We don't currently verify the requested entity belongs to the
  user's school in every server action — relying on the Prisma
  middleware. Add explicit checks for cross-tenant URL
  manipulation:
  - `/dashboard/admin/students/{id}` should 404 if id ≠ user's
    school.
  - Action: write integration tests for cross-tenant reads
    (`tests/security/cross-tenant.test.ts`).

**Action:** Add cross-tenant test by **next sprint**.

### A02: Cryptographic failures

**Status:** Mitigated.

- HTTPS enforced at the edge (Vercel-managed cert).
- Razorpay webhook signature verification (HMAC-SHA256
  timing-safe) in `lib/razorpay/webhook.ts`.
- All secrets in environment variables, never committed.
- Clerk handles password hashing + OTP delivery.

### A03: Injection

**Status:** Mitigated.

- Prisma ORM eliminates raw SQL across the codebase. The one
  raw-SQL site (search) uses `$queryRaw` with parameterised
  inputs — verified.
- React's default escaping prevents XSS in JSX.
- The two rich-text fields (notice body, homework description)
  go through DOMPurify before render.
- File uploads validate magic bytes via `lib/upload-validate.ts`
  (not just extension).

### A04: Insecure design

**Status:** Mitigated.

- Idempotency keys on the Razorpay webhook so retried calls
  can't double-charge.
- Receipt numbers year-prefixed + zero-padded so collisions are
  impossible across instances.
- Attendance saves are scoped — payload IDs outside the class
  roster are dropped + reported.

### A05: Security misconfiguration

**Status:** Partial.

- Security headers configured in `middleware.ts`: HSTS, CSP,
  X-Frame-Options, X-Content-Type-Options, Referrer-Policy.
- CSP is currently in report-only mode for the strictest rules
  while we tighten down framer-motion's inline styles.
- Stack traces are stripped in production via Sentry.

**Action:** Move CSP from report-only to enforce by **2026-06-30**.

### A06: Vulnerable + outdated components

**Status:** Mitigated.

- Renovate / Dependabot enabled (verify in repo settings).
- `pnpm audit` clean as of last weekly check.
- No known CVEs in production dependencies.

**Action:** Schedule a `pnpm audit` weekly, fail CI on high
severity.

### A07: Identification + authentication failures

**Status:** Mitigated.

- Clerk handles auth. OTP rate-limited at the provider.
- Sessions expire after 24h on mobile, 8h on desktop.
- Multi-tenant: a Clerk session belongs to exactly one school
  (publicMetadata.schoolId).
- Impersonation requires a SUPER_ADMIN role + a reason ≥ 5 chars,
  every session logged in `/admin/schools/{id}` audit log.

### A08: Software + data integrity failures

**Status:** Partial.

- Vercel deploys are immutable and signed. Every deploy includes
  the git SHA.
- We don't verify package integrity beyond pnpm's lockfile —
  rely on registry trust. `pnpm install --frozen-lockfile` in CI.

**Action:** Move to pnpm's content-hash verification by
**Q3 2026**.

### A09: Security logging + monitoring failures

**Status:** Mitigated.

- All auth events logged via Clerk dashboard.
- Sentry catches every error with stack + user context.
- Audit log table in Postgres for sensitive ops (impersonation,
  refunds, plan changes, suspensions).
- Better Uptime pings `/api/health` every minute.

### A10: SSRF

**Status:** Mitigated.

- Server-side fetches are limited to known hosts (Razorpay,
  AiSensy, Supabase, Anthropic, Clerk).
- File-upload URLs are signed by our CDN, not user-provided.

## India-specific risks

### Cross-school data leak

This is the worst-case scenario for a school SaaS. We've designed
two layers of defence:

1. **AsyncLocalStorage**: every server action runs inside
   `withTenant(schoolId)`. Forgetting to pass the schoolId to a
   query is impossible because Prisma middleware injects it.
2. **Test coverage**: cross-tenant integration tests run in CI.

**Action item:** Manual penetration test specifically targeting
this before onboarding the first ≥1000-student school.

### DPDP Act 2023 compliance

- Data residency: Supabase Mumbai region.
- Right to access: parents + admins can export all their data
  via the subscription drawer.
- Right to erasure: tenant deletion script in `scripts/delete-tenant.ts`
  (run with `--confirm` flag, irreversible).
- Privacy notice at `/legal/privacy` updated for DPDP.
- Consent UI for AI processing of personal data in the AI
  Teacher Assistant module — text content only, no
  identifiable info sent to Claude unless the teacher explicitly
  pastes it.

### Aadhaar handling

We **do not** collect or store full Aadhaar numbers. The
admissions form accepts last-4-digits only, and that field is
optional. If a school requests full Aadhaar workflow, that will
require a separate KYC partner (we won't build it ourselves).

### Razorpay PCI scope

We **do not** touch raw card data. Razorpay's hosted checkout
handles PAN entry; our app only sees the order ID + payment ID.
PCI scope is therefore minimal — Self-Assessment Questionnaire A
applies.

### WhatsApp opt-out

Every WhatsApp template includes the user's option to reply
"STOP" to opt out. Suppression list is maintained by the
provider; our `enqueue` function filters against it before
sending.

## Manual penetration tests (run before each launch)

These are the tests **you** run by hand. Don't outsource them on a
launch day — you need to feel them.

- [ ] **URL manipulation across schools.** Sign in as School A
      admin. Try every `:id` URL with a known School B id. None
      should return data.
- [ ] **Privilege escalation.** Sign in as a teacher. Try
      `/dashboard/admin/students/new`. Should redirect or 403.
- [ ] **Webhook spoofing.** Send a Razorpay webhook with a
      tampered signature → must 401.
- [ ] **Webhook replay.** Send the same valid webhook twice →
      second must return the original receipt, not create a new
      one.
- [ ] **Excel upload poisoning.** Upload an XLSX with a
      `=cmd|'/c calc'!A1` formula in a cell → must be sanitised
      on render.
- [ ] **CSV upload size attack.** Upload a 1,000,000-row CSV →
      must reject with the 2,000-row limit message.
- [ ] **File upload type attack.** Rename `evil.exe` → `photo.jpg`
      → upload as student avatar. Magic-byte check must reject.
- [ ] **OTP brute force.** Wrong OTP 10 times in 60s → must
      lock out for 5 min.
- [ ] **Password / OTP rate limit.** Hit `/api/whatsapp/bot` 300
      times in 60s → must 429.
- [ ] **Sensitive query log.** Search `/dashboard/admin/students`
      for "alice'); DROP TABLE students;--" → no SQL execution.
- [ ] **XSS in notice body.** Post a notice with
      `<script>alert(1)</script>` → must render escaped.

## Disclosed vulnerabilities

(none yet — when one is reported, log it here with date, scope,
fix, and which release contained the fix)

## Bug bounty

We don't run a public bounty programme yet. When we do (post
SEV-1 stability), it'll be on huntr.dev or YesWeHack.

## Reporting a vulnerability

Email `security@vidyasetu.school`. We acknowledge within 24
hours, fix within 7 days for critical / 30 days for medium.
Responsible disclosure: 90-day window.
