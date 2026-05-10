# Vidiya Setu

> School chalana ab simple hai.

A WhatsApp-easy school management SaaS for Indian tier-2/3 schools — attendance, fees, homework, results, all under one roof.

## Stack

- **Next.js 15** (App Router · Turbopack) + TypeScript + Tailwind 3 + shadcn/ui
- **Framer Motion** for the entire motion language
- **Prisma 6** + Postgres (Supabase) — multi-tenant via `schoolId` on every row
- **Clerk** for phone-OTP / email auth
- **Razorpay** for fees online · **AiSensy** for WhatsApp templates
- **Supabase Storage** for photo / receipt assets
- `@react-pdf/renderer` for receipts + report cards
- React Query + server actions for data flow

## Quickstart

```bash
pnpm install
cp .env.example .env.local      # fill in keys (see "Demo mode" below)
pnpm db:generate                # generates Prisma client
pnpm db:push                    # only if DATABASE_URL is real
pnpm db:seed                    # only if DATABASE_URL is real
pnpm dev
```

Open http://localhost:3000.

### Demo mode (no API keys)

Vidiya Setu degrades gracefully when third-party keys are missing:

| Service       | Without keys                                  |
| ------------- | --------------------------------------------- |
| **Clerk**     | Mock auth — any 10-digit phone + any OTP signs in as the seeded admin (Harpreet Singh, DAV Public School). |
| **Razorpay**  | `openRazorpayCheckout` simulates a 1.9-second success and runs the same `confirmRazorpayPayment` server action that real payments would. PDF receipt downloads. |
| **AiSensy**   | Messages enqueue and "deliver" through the mock provider — visible in `/dashboard/admin/communications` log with progressing SENT → DELIVERED → READ statuses. |
| **Supabase**  | Photos saved to `/public/uploads/` (dev fallback). |
| **Postgres**  | `lib/mock-store.ts` + companion module-level stores hold a seeded DAV Ludhiana tenant in memory. |

This makes the codebase a working demo + sales prototype without any external setup.

## Environment

See `.env.example` for the full list. The required vars to boot:

```
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

All other keys are optional — the app feature-flags itself off them via `lib/config.ts`.

For production, additionally set:

```
DATABASE_URL          (Supabase pooled connection)
DIRECT_URL            (Supabase direct, for Prisma migrations)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
CLERK_SECRET_KEY
RAZORPAY_KEY_ID
RAZORPAY_KEY_SECRET
RAZORPAY_WEBHOOK_SECRET
AISENSY_API_KEY
NEXT_PUBLIC_SUPABASE_URL
SUPABASE_SERVICE_KEY
CRON_SECRET           (auths /api/cron/* callbacks)
```

## Routes (high-level)

```
/                                           Landing page
/sign-in /sign-up /onboarding               Auth + first-school setup
/help                                       FAQs + WhatsApp support

/dashboard                                  Role redirector
/dashboard/admin                            Admin home (stats, today's collection)
/dashboard/admin/students[/id]              Roster + 3-step add drawer + bulk import + profile
/dashboard/admin/teachers[/id]              Faculty roster + add drawer + profile
/dashboard/admin/classes[/id]               Bento grid + add drawer + class detail
/dashboard/admin/attendance                 Overview / Reports / Calendar tabs
/dashboard/admin/fees/{collection,structure,reports}
/dashboard/admin/exams                      Schedule + grade + publish
/dashboard/admin/notices                    Notice editor with audience targeting
/dashboard/admin/communications             Send Broadcast / Message Log / Templates / Settings
/dashboard/admin/settings                   School profile / Users / Subscription / Danger zone

/dashboard/teacher                          Today's classes + quick actions
/dashboard/teacher/attendance               Mark attendance (mobile-first, swipe gestures)
/dashboard/teacher/homework                 Card grid + create drawer (with WhatsApp toggle)
/dashboard/teacher/marks?exam=xxx           Excel-like grid with Tab/Enter nav

/dashboard/parent                           Child snapshot
/dashboard/parent/attendance                Month calendar with emoji
/dashboard/parent/fees                      Pay-all hero + Razorpay checkout + history
/dashboard/parent/homework                  Today's banner + filter chips + cards
/dashboard/parent/results                   Latest hero + tabs (Recent/All/Trend) + report card PDF
/dashboard/parent/notices                   Notice board feed

/api/webhooks/razorpay                      Webhook receiver (signature-verified)
/api/cron/process-whatsapp                  WhatsApp queue processor (Vercel cron, every minute)
```

## Architecture notes

- **Multi-tenancy**: every domain row has `schoolId`. `lib/db.ts` uses Prisma `$extends` + AsyncLocalStorage to auto-inject `schoolId` on every query inside `withTenant(id, fn)`.
- **Server actions** for all mutations under `app/actions/*` — clients call them directly from React Query mutations.
- **Mock stores** for each domain (`lib/mock-store.ts`, `attendance-store`, `fees-store`, `homework-store`, `exams-store`, `notices-store`) serve as drop-in replacements when `features.database === false`. When you wire Postgres, branch in the server actions on `features.database` to call Prisma instead.
- **WhatsApp adapter pattern** in `lib/whatsapp/` — `MockProvider` for dev, `AiSensyProvider` for prod. `processQueue()` runs from `/api/cron/process-whatsapp`.
- **Money in paise** everywhere — no floats touch any total.

## Scripts

| Command          | Purpose                                       |
| ---------------- | --------------------------------------------- |
| `pnpm dev`       | Next dev with Turbopack                       |
| `pnpm build`     | Production build                              |
| `pnpm start`     | Production server                             |
| `pnpm lint`      | next lint                                     |
| `pnpm db:generate` | Prisma client                              |
| `pnpm db:push`   | Sync schema to Postgres (no migrations)       |
| `pnpm db:seed`   | Seed DAV Ludhiana demo data                   |
| `pnpm db:studio` | Prisma Studio                                 |
| `pnpm seed:demo` | Wipes mock store + reseeds (in-memory; useful for sales demos in dev) |

## Contribute

This is the Vidiya Setu mono-repo. Conventions live in `CLAUDE.md`.

```
- Three-click rule: any common task ≤ 3 taps from home
- 48px tap targets on mobile
- No jargon: "Add Student", not "Create Entity Record"
- Bilingual copy (Hinglish default for parent-facing flows)
- Money in paise, dates in ISO, formatINR for display
```

## License

Proprietary — DAV Public School demo data is sample only.
