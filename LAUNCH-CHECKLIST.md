# Vidiya Setu launch checklist

Run this once per customer onboarding. Each item should be ✅ before the school admin gets the welcome WhatsApp.

## Pre-onboarding (24h before)

- [ ] Customer signed MSA / DPA (if Pro / Enterprise)
- [ ] School slug confirmed (used in URLs, emails — can't change later cleanly)
- [ ] School logo received in PNG / SVG (square, ≥512px)
- [ ] Primary brand color decided (default `#2563EB`)
- [ ] Phone numbers of admin + 1-2 senior teachers confirmed
- [ ] Approximate student count (drives subscription pricing)

## Day 0 — onboarding call

- [ ] Walk through `/onboarding` flow on a screen-share — admin enters details themselves (not us)
- [ ] Add 1 class together so admin sees the bento grid
- [ ] Add 1 student via the 3-step drawer
- [ ] Mark attendance for that 1 student → demonstrate WhatsApp going to your own number
- [ ] Show fee structure setup — leave it for them to apply
- [ ] Show command palette (`⌘K`) and the help button
- [ ] Set their primary brand color
- [ ] Schedule next check-in for Day 7

## Day 1 — bulk import + teachers

- [ ] Admin uploads student Excel (Vidiya Setu template) → handle any errors live
- [ ] Add teachers via Settings → Users → Invite via OTP
- [ ] Each teacher logs in and confirms attendance + homework views work
- [ ] First admission notice broadcast (welcome_parent template)

## Day 7 — first real workflow

- [ ] Admin marks attendance for a full class → review WhatsApp delivery in Communications log
- [ ] Collect 1 cash fee → verify receipt PDF + WhatsApp confirmation
- [ ] Send 1 broadcast notice to parents → confirm delivery
- [ ] Review Reports → Fees defaulters + low-attendance flags
- [ ] Show parent-side: walk admin through what their parents are seeing on `/dashboard/parent`

## Pre-trial-end (Day 80)

- [ ] Engagement check — DAU report, message volume, fee collection trend
- [ ] Subscription discussion — Starter / Pro / Enterprise based on student count
- [ ] If converting: Razorpay subscription link sent
- [ ] If not converting: data export ZIP delivered, deletion scheduled +60d

## Production environment must-haves

These are checked once when first deploying to a new customer's prod (most schools share our shared Vercel deploy, but Enterprise can ask for a dedicated one).

### Vercel

- [ ] Region pinned to `bom1` (Mumbai)
- [ ] Custom domain attached (e.g. `app.<schoolname>.in`)
- [ ] All envs set in Production scope (Preview + Development too if mirroring):
  - [ ] `NEXT_PUBLIC_APP_URL`
  - [ ] `DATABASE_URL`, `DIRECT_URL`
  - [ ] `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`
  - [ ] `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
  - [ ] `AISENSY_API_KEY`
  - [ ] `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_KEY`
  - [ ] `CRON_SECRET` (random 32-char)
  - [ ] (Optional) `POSTHOG_KEY`, `SENTRY_DSN`
- [ ] All 5 cron jobs visible in Vercel → Settings → Cron Jobs
- [ ] Successful production build
- [ ] `/api/health` returns 200 with all services `ok: true`

### Supabase

- [ ] Project created in `ap-south-1`
- [ ] Storage bucket `vidiyasetu-public` exists, policy public-read
- [ ] Database row count seeded via `pnpm db:push && pnpm db:seed` (or `seed:demo` for trials)
- [ ] Daily backups enabled (Supabase Settings → Database → Backups)
- [ ] Point-in-time recovery on (Pro plan)

### Clerk

- [ ] App created in production mode (not test mode)
- [ ] Phone (with OTP) + Email enabled as auth methods
- [ ] Sign-in URL = `/sign-in`, sign-up URL = `/sign-up`, after-sign-in = `/dashboard`
- [ ] Public metadata schema includes `schoolId` and `role` (populated via onboarding)
- [ ] Clerk webhook to Vidiya Setu (optional) for user sync events

### Razorpay

- [ ] Switched to live keys (not test)
- [ ] Webhook URL: `https://<domain>/api/webhooks/razorpay`
- [ ] Webhook events subscribed: `payment.captured`, `payment.failed`
- [ ] Live ₹1 transaction completed end-to-end (delete the order after)
- [ ] Merchant ID printed on receipt (in receipt PDF metadata block)

### AiSensy

- [ ] All 10 templates approved (status = LIVE in dashboard)
- [ ] API key in Vidiya Setu env
- [ ] Sender phone is DLT-registered (for SMS fallback)
- [ ] Test broadcast of welcome_parent successful

### Domain + DNS

- [ ] HTTPS valid (auto via Vercel)
- [ ] CNAME / A records pointed correctly
- [ ] `www` redirects to apex (or vice versa, customer's call)
- [ ] Email DKIM / SPF set up if customer wants their own from-domain on transactional email

### Monitoring

- [ ] Sentry DSN configured (or noted as TODO)
- [ ] PostHog project configured (or noted as TODO)
- [ ] `/api/health` set as a Vercel deploy gate
- [ ] Status page at `status.vidiyasetu.school` mentions this customer's region
- [ ] On-call rotation knows the customer's name

## Day-of-launch

- [ ] Admin signs in successfully
- [ ] Mock attendance for one class to prove the WhatsApp pipe
- [ ] Cron processor visible draining the queue
- [ ] Razorpay test transaction (₹1, refund immediately)
- [ ] Admin has saved `+91 12345 67890` (our support number) in their phone
- [ ] Welcome message sent to school's primary parent group

## Within 72 hours of launch

- [ ] Daily standup with admin first 3 mornings (15 min on WhatsApp)
- [ ] Sentry / log review for any errors specific to this tenant
- [ ] Confirm cron jobs ran successfully (look at Vercel cron logs)
- [ ] Asks: "Anything broken? Anything confusing? What does your favourite teacher think?"

## Sign-off

- [ ] Admin marks "Ready for parents" in Settings → Subscription → Promote to live
- [ ] VidiyaSetu-facing internal CRM updated with launch date
- [ ] Customer added to monthly health-check rotation
- [ ] Marketing — request testimonial / case study at Day 60 if engagement is good

---

> **Lessons learned in past launches** (update this list as new ones come up):
>
> - Always verify the school's WhatsApp Business number is verified — unverified numbers throttle hard.
> - If a school is on shared hosting / proxies, our CSP `frame-src` for Razorpay sometimes needs adjustment — test checkout end-to-end on their network specifically.
> - Bilingual schools may want quick-action labels in their regional language — we bake that in via Settings → Language.
