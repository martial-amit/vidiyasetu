# Vidiya Setu architecture

A reference doc for engineers joining the codebase. Covers system design, data flow, deployment topology, and the key tradeoffs we made.

## High-level

```
┌──────────────┐    ┌────────────────┐    ┌──────────────┐
│   Browser    │ ←→ │  Next.js 15    │ ←→ │  Supabase    │
│  (PWA-ready) │    │  (Vercel · BOM)│    │  (Postgres + │
└──────────────┘    └────────────────┘    │   Storage)   │
                          ↕               └──────────────┘
                    ┌────────────┐    ┌──────────────┐
                    │  Razorpay  │    │  AiSensy     │
                    │  (UPI/Card)│    │  (WhatsApp)  │
                    └────────────┘    └──────────────┘
                          ↕
                    ┌────────────┐
                    │  Vercel Cron│
                    │  (5 jobs)  │
                    └────────────┘
```

Single Next.js app on Vercel, single Postgres on Supabase, both Mumbai-region. No microservices — multi-tenant via `schoolId` on every domain row.

## Stack choices

| Layer        | Tool             | Why                                                   |
| ------------ | ---------------- | ----------------------------------------------------- |
| Framework    | Next.js 15 (App Router · Turbopack) | Server actions are perfect for thin-action CRUD; React Query handles client state |
| Language     | TypeScript strict | Catches whole classes of bugs at compile               |
| Styling      | Tailwind 3 + shadcn/ui | Consistent across 100+ components, no CSS-in-JS bundle |
| Motion       | Framer Motion    | Spring + layoutId animations are core to the brand    |
| Forms        | react-hook-form + zod | Server actions take zod-validated payloads end-to-end |
| Data fetch   | React Query      | Optimistic updates with rollback for delete/edit flows |
| DB           | Supabase Postgres | Indian region, RLS-capable, has Storage + Realtime built in |
| ORM          | Prisma 6         | Schema-first, generates types we use across server actions |
| Auth         | Clerk            | Phone OTP UX is best-in-class for India + handles sessions |
| Payments     | Razorpay         | Indian rails, webhook reliable, pricing acceptable    |
| WhatsApp     | AiSensy (BSP)    | Cheaper than Twilio, India-native team                |
| Storage      | Supabase Storage | Same region as DB, public bucket for receipts         |
| PDF          | @react-pdf/renderer | Browser-side rendering for receipts + report cards   |
| Hosting      | Vercel (Mumbai)  | Cron support, edge functions, easy preview deploys    |
| Monitoring   | (planned) Sentry | Hooks already in `lib/monitoring.ts` — wiring is one line |
| Analytics    | (planned) PostHog | `lib/analytics.ts` is provider-agnostic; swap-in is one line |

## Data model

24 Prisma models. Tenant root is `School`; every domain entity has `schoolId` + composite indexes for the queries the dashboards run.

```
School
  ├─ User (role: SUPER_ADMIN | SCHOOL_ADMIN | TEACHER | PARENT | STUDENT)
  ├─ AcademicYear
  │   ├─ Class
  │   │   ├─ Student
  │   │   │   ├─ Attendance (per day per student)
  │   │   │   ├─ FeePayment → Receipt
  │   │   │   ├─ HomeworkSubmission
  │   │   │   ├─ ExamResult
  │   │   │   └─ StudentParent (junction → User w/ role=PARENT)
  │   │   ├─ Homework → HomeworkSubmission
  │   │   ├─ Notice (audience-based fan-out at read time)
  │   │   └─ Exam
  │   │       ├─ ExamSubject
  │   │       └─ ExamResult
  │   ├─ FeeStructure → FeePayment
  │   └─ Subject → ClassSubject (junction)
  ├─ Teacher (1:1 with User where role=TEACHER)
  ├─ WhatsAppQueue → WhatsAppLog
  ├─ AuditLog
  └─ Subscription
```

### Multi-tenancy

Two-layer enforcement, belt + suspenders:

1. **Code layer** — every server action calls `withTenant(schoolId, fn)`. Within `fn`, calls to `db.someModel.create({ data: { schoolId } })` should explicitly include the schoolId. This is the primary defense.

2. **Query layer** — `lib/db.ts` extends Prisma with a `query` middleware that auto-injects `schoolId` into `where` and `data` for every operation on tenant-scoped models. Catches the case where a developer forgets the explicit pass.

If code is ever loaded without `withTenant`, queries silently return zero rows — no leak across schools.

### Money

All monetary amounts stored as **integers in paise**. No floats anywhere near totals. Display formatting via `formatINR(rupees)` which uses `Intl.NumberFormat("en-IN")` — gives the lakh/crore grouping schools expect.

### Soft delete vs hard delete

| Entity            | Strategy            | Reason                                               |
| ----------------- | ------------------- | ---------------------------------------------------- |
| Student           | Soft delete (active flag + deletedAt — TODO add column) | Audit trail · re-admit common · TC requires history |
| Teacher           | Soft delete         | Same                                                 |
| Attendance        | Hard delete         | Daily corrections OK                                 |
| FeePayment / Receipt | Hard delete BLOCKED — only refund flow allowed | Financial audit                                      |
| Homework          | Hard delete OK      | Not load-bearing                                     |
| Notice            | Hard delete OK      |                                                      |
| AuditLog          | NEVER deleted in <1 year | Compliance                                           |

## Key flows

### Mark attendance

```
Teacher swipes/taps row
   ↓
Optimistic UI: status pill morphs immediately
   ↓
Save (mutation queued offline if no network)
   ↓
Server action: saveAttendance({ classId, date, records })
   ↓
1. db.attendance.upsert per row (within withTenant)
2. enqueue WhatsApp absent_alert per absent student
   ↓
Response → success animation → WhatsApp confirm modal
   ↓
User confirms → flushIds(messageIds) sends them
```

### Collect fee (cash)

```
Admin: Collect → drawer
   ↓
Pick payments (default all pending)
   ↓
Method = CASH → enter amount + reference + notes
   ↓
Server: collectFee({ paymentIds, method, amount, reference, collectedBy })
   ↓
1. update FeePayment rows (paidAt, method, txnId)
2. create Receipt row
3. enqueue WhatsApp fee_paid_confirmation
4. AuditLog: action=CREATE, entity=Receipt
   ↓
Confetti success card · ReceiptDownloadLink renders PDF
```

### Pay fee (parent online)

```
Parent: Pay all → openRazorpayCheckout()
   ↓
createRazorpayOrderForPayments(input) → Razorpay /v1/orders
   ↓
[ Real ] Razorpay checkout iframe opens
[ Demo ] Simulated 1.9s success
   ↓
Razorpay webhook → /api/webhooks/razorpay
   ↓
1. verifyWebhookSignature (HMAC-SHA256, timing-safe)
2. Idempotency check (event id ring buffer)
3. payment.captured → markRazorpayPaid(orderRef, { paymentIds, razorpayPaymentId })
4. Receipt + WhatsApp queued
   ↓
Parent UI polls / refetches → success overlay + PDF download
```

### Daily cron schedule (UTC)

| Job                              | Schedule (UTC) | IST   | Purpose                                  |
| -------------------------------- | -------------- | ----- | ---------------------------------------- |
| `process-whatsapp`               | every minute   | —     | Drain queue                              |
| `send-fee-reminders`             | 4:30           | 10:00 | fee_due to defaulters                    |
| `check-low-attendance`           | 5:30           | 11:00 | low_attendance_warning <75%              |
| `cleanup`                        | 20:30          | 02:00 | Drop FAILED queue >7d, sweep rate-limit  |
| `reset-demo`                     | 20:00          | 01:30 | Wipe + reseed Sunrise tenant             |

All authenticated via `Bearer ${CRON_SECRET}`.

## Security

- **TLS 1.3** end-to-end · HSTS preloaded for 2 years (production)
- **CSP** locks script-src + frame-src + connect-src to known origins
- **Permissions-Policy** — camera/mic/geo all disabled
- **Rate limiting** in `lib/rate-limit.ts` — 6 named policies (signin, demoForm, passwordReset, bulkImport, webhookRzp, apiDefault). In-memory for v1, swap for Upstash Redis when multi-instance.
- **Audit log** in `lib/audit.ts` — auto-redacts password/secret/token/otp/cvv/pin keys before persistence.
- **Webhook signatures** verified for Razorpay (HMAC-SHA256, `crypto.timingSafeEqual`).
- **No user passwords stored** — Clerk handles auth entirely.

## Performance posture

- **Indian region pinned** (Vercel `bom1`, Supabase ap-south-1) — keeps p50 latency <200ms across Indian ISPs.
- **Edge runtime** for `/opengraph-image` and middleware — fast cold start.
- **Image optimization** via next/image; AVIF/WebP fallback chain; remote patterns whitelisted (api.dicebear.com, supabase.co).
- **Code splitting** — Razorpay SDK lazy-loaded, react-pdf only loaded when receipt is requested.
- **Cache** — React Query staleTime tuned per query (10s for attendance live, 30s for rosters, 60s for fee structures).
- **Bundle** — no heavy chart library (recharts pulled but only used in landing); we draw most charts as inline SVGs with motion-driven path animations.

## Demo mode

Vidiya Setu runs end-to-end without Postgres / Clerk / Razorpay / AiSensy by feature-flagging via `lib/config.ts`. Each module has a mock store that mirrors Prisma DTOs:

- `lib/mock-store.ts` — students, teachers, classes, subjects
- `lib/attendance-store.ts` — attendance snapshots + heatmap synthesizer
- `lib/fees-store.ts` — structures + payments + receipts
- `lib/homework-store.ts` — homework + submissions
- `lib/exams-store.ts` — exams + results
- `lib/notices-store.ts` — notices

When `features.database === true`, server actions branch to Prisma (TODO blocks documented in each action file). When `features.razorpay === false`, `openRazorpayCheckout()` simulates a 1.9s success. When `features.whatsapp === false`, `MockProvider` logs to console with progressing SENT → DELIVERED → READ statuses.

This pattern made the entire MVP testable without a single API key.

## Open todos for production

- [ ] Wire `@sentry/nextjs` (stub already in `lib/monitoring.ts`)
- [ ] Wire `posthog-js` (stub already in `lib/analytics.ts`)
- [ ] Switch in-memory rate limiter to Upstash Redis
- [ ] IndexedDB-backed offline attendance queue (currently localStorage)
- [ ] Add `paidAmount` column to FeePayment schema for partial-pay tracking (currently inferred from `notes`)
- [ ] Build `/dashboard/admin/insights` internal funnel page
- [ ] Sentry release tagging from Vercel deploy hooks
- [ ] DPA template signed PDFs in `/docs/legal/`
