# Production launch checklist

Run through this end-to-end before flipping `vidyasetu.school` to live
traffic. Each section maps to a `pnpm` script, a dashboard URL, or a
manual verification.

> Mark every item in this doc with `[x]` when complete. Don't tick
> from memory — actually execute the check.

## 1. Infrastructure

- [ ] **Domain.** `vidyasetu.school` registered, renewal auto-on,
      contact email is a shared inbox not a personal one.
- [ ] **DNS.** A/AAAA records pointing at Vercel. CNAME for `www`
      → apex. TTL 300s during launch (raise to 3600 once stable).
- [ ] **SSL.** Vercel-managed cert green. `https://vidyasetu.school`
      and `https://www.vidyasetu.school` both load.
- [ ] **DNS deliverability.** SPF + DKIM + DMARC configured for
      transactional email (Resend / SendGrid). Run
      [mail-tester.com](https://mail-tester.com) — score ≥ 9/10.
- [ ] **CDN.** Vercel Edge Network enabled. Verify a static asset
      is served from the nearest PoP (BLR / BOM for Indian users).

## 2. Environment variables

Tick each one in the Vercel dashboard. **Never** check secrets into
the repo.

- [ ] `NEXT_PUBLIC_APP_URL=https://vidyasetu.school`
- [ ] `NODE_ENV=production`
- [ ] `DATABASE_URL` (Supabase pooled, IST=Mumbai region)
- [ ] `DIRECT_URL` (Supabase direct, for Prisma migrations)
- [ ] `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_…`
- [ ] `CLERK_SECRET_KEY=sk_live_…`
- [ ] `RAZORPAY_KEY_ID=rzp_live_…`
- [ ] `RAZORPAY_KEY_SECRET=…`
- [ ] `RAZORPAY_WEBHOOK_SECRET=…`
- [ ] `AISENSY_API_KEY=…` (or Meta Cloud API equivalents)
- [ ] `WHATSAPP_VERIFY_TOKEN=…` (Meta Cloud webhook verification)
- [ ] `CRON_SECRET=…` (Vercel cron auth)
- [ ] `SUPABASE_SERVICE_KEY=…`
- [ ] `NEXT_PUBLIC_SUPABASE_URL=…`
- [ ] `SENTRY_DSN=…` + `NEXT_PUBLIC_SENTRY_DSN=…`
- [ ] `POSTHOG_KEY=phk_…` + `NEXT_PUBLIC_POSTHOG_HOST=…`
- [ ] `ANTHROPIC_API_KEY=…` (for the AI Teacher Assistant)

## 3. Database

- [ ] **Migrations applied.** `pnpm db:push` (or `prisma migrate
      deploy`) ran successfully against production. Verify with
      `prisma studio` that the latest table exists.
- [ ] **Seed data.** Production has the master school record + a
      single super-admin user. **No demo schools.**
- [ ] **Backups.** Supabase point-in-time recovery enabled.
      Window: 7 days minimum. Take a manual snapshot now and
      label it `pre-launch`.
- [ ] **Backup restore tested.** Pick the snapshot. Restore to a
      staging DB. Confirm row counts match. Confirm a recent
      record is queryable. Document the time it took.
- [ ] **Indexes.** Slow query log reviewed; the indexes that came
      up in load testing (attendance by class+date, payments by
      schoolId+status, subscriptions by status) are present.
- [ ] **Connection pool.** Pgbouncer transaction mode for the
      pooled URL. Pool size sized for 5x worst-case (60 teachers
      × 4 functions = 240 connections worst-case → pool of 1200).

## 4. Auth + multi-tenancy

- [ ] **Clerk live keys.** Sign-in flow works in incognito
      end-to-end with a real phone number / email.
- [ ] **OTP delivery.** Test on Jio + Airtel + Vi numbers. < 30s
      delivery.
- [ ] **Tenant isolation verified.** Sign in as one school's admin,
      try to access another school's URL (`/dashboard/admin/students/{otherSchoolStudentId}`)
      — must 404 or redirect, never leak.
- [ ] **Role escalation prevented.** Sign in as a teacher, try to
      hit `/admin` — must redirect or 403.
- [ ] **Session expiry.** Clerk session timeout configured (24h
      mobile, 8h desktop).
- [ ] **Impersonation logged.** Test the super-admin
      impersonation flow with a real reason; confirm it shows up
      in `/admin/schools/{id}` audit log.

## 5. Payments

- [ ] **Razorpay live mode active.** ₹1 test transaction completes
      end-to-end:
      → fee drawer → Razorpay checkout → success → receipt PDF
      → WhatsApp confirmation.
- [ ] **Webhook signature verified.** Send a known-good webhook
      payload via Razorpay dashboard's "Send test"; confirm 200.
      Send a known-bad signature; confirm 401.
- [ ] **Duplicate webhook is idempotent.** Re-send the same payload;
      confirm only one receipt exists for that razorpayPaymentId.
- [ ] **Refund flow tested.** Refund the ₹1 transaction; confirm
      refund record in `/admin/billing`.
- [ ] **GST invoices.** Generate one for an intra-state and one for
      an inter-state school; check CGST+SGST vs IGST split is
      correct.

## 6. WhatsApp

- [ ] **Templates approved.** Every template in
      `lib/whatsapp/templates.ts` exists and is approved in AiSensy
      / Meta Business Manager.
- [ ] **Verify token.** `WHATSAPP_VERIFY_TOKEN` matches the value
      in Meta's webhook config.
- [ ] **End-to-end test.** Mark a real student absent in staging;
      confirm parent receives the WhatsApp.
- [ ] **Quiet hours.** Configured (22:00–07:00 IST default).
- [ ] **Quota set.** Per-school WhatsApp/month cap matches plan.

## 7. Cron jobs

In Vercel dashboard under Cron:

- [ ] `/api/cron/auto-wishes` — daily 01:30 UTC (07:00 IST).
- [ ] `/api/cron/send-fee-reminders` — daily 04:30 UTC (10:00 IST).
- [ ] `/api/cron/check-low-attendance` — weekly Saturday.
- [ ] `/api/cron/process-whatsapp` — every 5 minutes.
- [ ] `/api/cron/cleanup` — daily 18:30 UTC (00:00 IST).
- [ ] All crons authenticated by `CRON_SECRET`.

## 8. Observability

- [ ] **Sentry capturing.** Trigger a deliberate error in staging;
      confirm it appears in Sentry within 30 seconds.
- [ ] **Sentry alert rules.** > 10 errors / 5 min → page on-call.
- [ ] **PostHog events firing.** `signed_up`, `attendance_marked`,
      `fee_collected`, `notice_sent` all show up.
- [ ] **Vercel Analytics.** LCP / FID / CLS visible.
- [ ] **Better Uptime monitor.** Pings `/api/health` every minute.
      Alerts on 2 consecutive failures.
- [ ] **Status page live.** `/status` reflects all 6 services.

## 9. Public surfaces

- [ ] Landing page loads in < 2s on Slow 3G (Chrome DevTools).
- [ ] `/legal/terms`, `/legal/privacy`, `/legal/refund`,
      `/legal/security`, `/legal/sla` all reviewed by a CA / lawyer.
- [ ] Privacy policy mentions DPDP Act 2023 compliance + data
      residency in Mumbai.
- [ ] Status page reachable.
- [ ] OG image renders correctly (Twitter Card validator).
- [ ] sitemap.xml + robots.txt configured.

## 10. Demo + sales

- [ ] Demo environment is on a separate Vercel project + separate
      database — **never** share with production.
- [ ] `pnpm demo:reset` succeeds against the demo DB.
- [ ] Sunrise Public School data is pristine in the demo.
- [ ] `docs/demo-walkthrough.md` printed for sales.
- [ ] Pricing page (`/pricing`) shows live plans with Razorpay
      checkout wired.

## 11. Support

- [ ] `support@vidyasetu.school` mailbox exists, autoresponder
      configured ("we reply within 4 working hours").
- [ ] WhatsApp Business number active for support.
- [ ] In-app feedback widget post to a Slack channel + a ticket
      tool.
- [ ] Help docs at `/help` mirror the user guides in
      `docs/help/*.md`.
- [ ] FAQ accessible.

## 12. Final smoke

These are the manual checks no automation replaces. Do them
yourself, on the actual production URL, before announcing.

- [ ] Sign up as a fresh school. Walk through onboarding.
- [ ] Add a class, a teacher, a student.
- [ ] Mark attendance for the student.
- [ ] Collect a ₹1 fee. Verify receipt + WhatsApp.
- [ ] Sign out. Sign back in. Same data.
- [ ] Open in Hindi. Open in Punjabi. UI strings translate.
- [ ] Open on a Pixel 4a. Open on an iPhone SE. Both fluid.
- [ ] Cancel the test subscription via the subscription drawer.
      Confirm the data export download works.

## 13. Day 0 launch

- [ ] Branch `main` matches what you tested.
- [ ] Vercel production deploy at exactly the SHA you tested.
- [ ] DNS pointed live.
- [ ] First school onboarded that day, not a week later.
- [ ] You're available on WhatsApp for the next 24 hours.
- [ ] First-school principal has your direct number.

## When something breaks on Day 1

Don't panic. Don't apologise excessively. Open
`docs/incident-response.md` and follow the runbook. Most launches
have one SEV-2 in week 1 — what matters is how fast you communicate
and resolve.
