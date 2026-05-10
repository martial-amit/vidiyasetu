# Deploying Vidiya Setu to Production

Step-by-step. Assumes you already have:

- A Vercel account
- A Supabase project (Postgres + Storage)
- A Clerk app
- A Razorpay account (live or test)
- An AiSensy WhatsApp account with templates approved

---

## 1. Database (Supabase)

1. Create a Supabase project (region: Mumbai for low Indian latency).
2. Settings → Database → connection strings — copy:
   - **Pooled** connection → `DATABASE_URL`
   - **Direct** connection → `DIRECT_URL` (used by Prisma for migrations)
3. From your local machine (one-time):
   ```bash
   pnpm db:push   # syncs prisma/schema.prisma to Postgres
   pnpm db:seed   # creates the DAV Ludhiana demo tenant
   ```
4. Storage → create a public bucket called `vidiyasetu-public` for avatars / receipts.

---

## 2. Auth (Clerk)

1. Create a Clerk app (Phone + Email enabled).
2. In Clerk dashboard → API Keys, copy:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
3. Sign-in URL: `/sign-in`. Sign-up URL: `/sign-up`. After-sign-in: `/dashboard`.
4. In **User & Authentication → User profile → Public metadata**, plan to populate `schoolId` and `role` per user via your onboarding flow / admin invites.

---

## 3. Razorpay

1. Razorpay dashboard → Settings → API Keys → Generate live key.
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`
2. Settings → Webhooks → add a webhook:
   - URL: `https://your-domain.com/api/webhooks/razorpay`
   - Events: `payment.captured`, `payment.failed`
   - Secret: any strong string → set as `RAZORPAY_WEBHOOK_SECRET`

The webhook handler verifies the X-Razorpay-Signature HMAC and is idempotent.

---

## 4. AiSensy (WhatsApp)

1. AiSensy → Account → API Key → set as `AISENSY_API_KEY`.
2. **Templates** — register the 10 templates Vidiya Setu uses (names defined in `lib/whatsapp/templates.ts`):
   - `attendance_absent`, `fee_due`, `fee_paid_confirmation`, `homework_new`, `exam_scheduled`, `result_published`, `notice_general`, `payment_link`, `welcome_parent`, `low_attendance_warning`
3. Use the body text in `templates.ts` as the source of truth — paste into AiSensy template editor verbatim. Meta WABA review usually takes 24-48 hours.

---

## 5. Vercel deploy

1. Push the repo to GitHub.
2. Vercel → New Project → import the repo.
3. Framework: **Next.js**, Region: **Mumbai (bom1)**.
4. Build & Output: leave defaults (`pnpm build`).
5. Environment Variables (mark **all** for Production + Preview):
   ```
   DATABASE_URL
   DIRECT_URL
   NEXT_PUBLIC_APP_URL=https://your-domain.com
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
   CLERK_SECRET_KEY
   RAZORPAY_KEY_ID
   RAZORPAY_KEY_SECRET
   RAZORPAY_WEBHOOK_SECRET
   AISENSY_API_KEY
   NEXT_PUBLIC_SUPABASE_URL
   SUPABASE_SERVICE_KEY
   CRON_SECRET=<random 32-char string>
   ```
6. Deploy.

`vercel.json` already configures the WhatsApp processor cron (`/api/cron/process-whatsapp` every minute).

---

## 6. Domain + SSL

1. Vercel → Project → Domains → add `app.vidiyasetu.school` (or your domain).
2. Set DNS records as instructed. Vercel issues SSL automatically.
3. Update `NEXT_PUBLIC_APP_URL` to the production domain → re-deploy.

---

## 7. Post-deploy checks

- [ ] `/` loads the landing page
- [ ] `/sign-in` shows real Clerk widget (not the mock fallback)
- [ ] Sign in → onboarding → dashboard works end-to-end
- [ ] Mark attendance for a class → check `/dashboard/admin/communications` log; messages should progress to SENT
- [ ] Pay fees on `/dashboard/parent/fees` with a Razorpay test card → webhook updates the payment row → receipt downloadable
- [ ] `/api/cron/process-whatsapp` returns `{ ok: true }` with `Authorization: Bearer $CRON_SECRET`
- [ ] Lighthouse on the landing page ≥ 90 (perf, a11y, SEO)

---

## 8. Monitoring (recommended)

- **Sentry** (free tier) — catch runtime errors. Plug into `app/error.tsx` (already has TODO).
- **Vercel Analytics** — built-in, just enable.
- **AiSensy** — has its own delivery dashboard; cross-check against `/dashboard/admin/communications`.
- **Razorpay** — Settings → Webhooks → check delivery logs for failed events.

---

## 9. Rolling back

Vercel keeps every deployment. To roll back, Vercel → Deployments → pick a previous one → "Promote to Production". Database migrations, however, are forward-only — keep `prisma/migrations` reviewed.
