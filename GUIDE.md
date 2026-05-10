# Vidiya Setu — Complete Guide

The single document covering everything from the first deployment to fixing things at 2 AM. Read top-to-bottom on day one, then jump to whichever section you need later.

> **Repo:** https://github.com/martial-amit/vidiyasetu
> **Stack:** Next.js 15 · TypeScript · Tailwind · Prisma · Supabase Postgres · Clerk · Razorpay · AiSensy WhatsApp
> **Status:** 48 commits, 88 unit tests passing, CI green on `main`

---

## Table of contents

1. [Project structure — what is where](#1-project-structure--what-is-where)
2. [Tech stack — what we use and why](#2-tech-stack--what-we-use-and-why)
3. [Environment variables](#3-environment-variables)
4. [Local development setup](#4-local-development-setup)
5. [Deployment to production](#5-deployment-to-production)
6. [Updating after deployment](#6-updating-after-deployment)
7. [How to use the app (per role)](#7-how-to-use-the-app-per-role)
8. [Common workflows for the school team](#8-common-workflows-for-the-school-team)
9. [Troubleshooting](#9-troubleshooting)
10. [Security + maintenance checklist](#10-security--maintenance-checklist)

---

## 1. Project structure — what is where

```
vidiyasetu/
├── app/                          # Next.js App Router — all pages live here
│   ├── (legal)/                    # Terms, Privacy, Refund, SLA, Security
│   ├── actions/                    # Server actions (mutations) — every form posts here
│   ├── admin/                      # SUPER-ADMIN portal (your operations team)
│   │   ├── page.tsx                  # Ops overview: MRR, schools, system health
│   │   ├── schools/                  # All schools list + per-school detail
│   │   ├── billing/                  # Invoices, dunning queue, plan distribution
│   │   ├── support/                  # Ticket queue
│   │   ├── system/                   # Per-service health
│   │   ├── incidents/                # Public incident management
│   │   ├── analytics/                # Revenue + cohort breakdown
│   │   └── quotas/                   # Per-school quota usage
│   ├── admissions/                 # PUBLIC admissions form (parents apply here)
│   │   ├── [schoolSlug]/             # /admissions/dav-ludhiana
│   │   └── status/[token]/           # Application status by token
│   ├── api/                        # API routes
│   │   ├── cron/                     # Scheduled jobs (fee reminders, auto-wishes, …)
│   │   ├── health/                   # GET /api/health for uptime monitors
│   │   ├── no-dues/                  # No-dues certificate flow
│   │   ├── onboarding/demo/          # Demo-mode bootstrap
│   │   ├── org/                      # Organisation settings (campuses, features)
│   │   ├── push/subscribe/           # Web push subscription
│   │   ├── status/subscribe/         # Status page email subscribe
│   │   ├── webhooks/razorpay/        # Razorpay payment webhook
│   │   └── whatsapp/bot/             # Inbound WhatsApp parent bot
│   ├── dashboard/                  # SCHOOL-FACING dashboards (admin/teacher/parent)
│   │   ├── admin/                    # School admin: 25 modules
│   │   │   ├── students/               # CRUD + bulk Excel import
│   │   │   ├── classes/                # Sections, subjects, class teacher
│   │   │   ├── teachers/               # Faculty + invites
│   │   │   ├── attendance/             # Daily roll-up across classes
│   │   │   ├── fees/                   # Structure + collection + reports
│   │   │   ├── homework/               # All classes' homework
│   │   │   ├── exams/                  # Exam setup + result publishing
│   │   │   ├── notices/                # WhatsApp + in-app notices
│   │   │   ├── events/                 # School calendar + RSVPs
│   │   │   ├── timetable/              # Per-class grid + substitutes
│   │   │   ├── transport/              # Routes + buses + drivers
│   │   │   ├── library/                # Catalogue + issues + reservations
│   │   │   ├── hostel/                 # Rooms + occupants + leaves
│   │   │   ├── staff/                  # Non-teaching staff + payroll
│   │   │   ├── id-cards/               # Bulk PDF generator with QR
│   │   │   ├── admissions/             # Application review + interviews
│   │   │   ├── communications/         # WhatsApp broadcasts
│   │   │   ├── insights/               # Predictive insights (dropout risk, …)
│   │   │   ├── wellbeing/              # Counselor dashboard
│   │   │   ├── wishes/                 # Auto-wishes settings
│   │   │   ├── principal/              # Principal Dashboard 2.0
│   │   │   ├── no-dues/                # Department clearance workflow
│   │   │   ├── reports/                # PDF + Excel exports
│   │   │   ├── settings/               # School profile + integrations
│   │   │   └── whatsapp-bot/           # Bot conversation inspector
│   │   ├── teacher/                  # Teacher app (mobile-first)
│   │   │   ├── attendance/             # Swipe-to-mark roster
│   │   │   ├── classes/                # Today's schedule
│   │   │   ├── homework/               # Assign + track
│   │   │   ├── marks/                  # Grade entry
│   │   │   ├── timetable/              # Personal weekly grid
│   │   │   ├── notices/                # Class notices
│   │   │   └── ai/                     # AI Teacher Assistant (Claude)
│   │   └── parent/                   # Parent app (mobile-first)
│   │       ├── attendance/             # Month grid for child
│   │       ├── fees/                   # Pay via Razorpay
│   │       ├── homework/               # What to do today
│   │       ├── results/                # Latest report card
│   │       ├── notices/                # Inbox
│   │       ├── timetable/              # Child's weekly grid
│   │       ├── transport/              # Bus route + driver contact
│   │       ├── library/                # Books issued + reserve
│   │       ├── events/                 # School calendar + RSVP
│   │       ├── wellbeing/              # Mood check-in
│   │       └── no-dues/                # Apply + status
│   ├── help/                       # In-app help centre
│   ├── offline/                    # PWA offline shell
│   ├── onboarding/                 # First-time school setup wizard
│   ├── sign-in/, sign-up/          # Clerk auth pages
│   └── status/                     # PUBLIC status page
│
├── components/                     # Reusable React components
│   ├── ui/                           # shadcn-style primitives (Button, Input, Dialog, …)
│   ├── ai/                           # AI assistant FAB + chat
│   ├── animations/                   # Framer Motion wrappers
│   ├── auth/                         # Sign-in shell
│   ├── billing/                      # GST invoice PDF
│   ├── brand/                        # Logo
│   ├── dashboard/                    # Sidebar, topbar, bottom-nav, page-header
│   ├── exams/                        # Report card PDF
│   ├── fees/                         # Receipt PDF + collection drawer
│   ├── id-cards/                     # ID card PDF (10/A4)
│   ├── inputs/                       # Indian phone + address inputs
│   ├── landing/                      # Marketing site components
│   ├── onboarding/                   # Multi-step setup
│   ├── providers/                    # Auth + Theme + Query + Locale + Org providers
│   ├── shared/                       # Help FAB, language switcher, offline banner
│   ├── skeletons/                    # Loading skeletons
│   ├── timetable/                    # Read-only grid
│   └── wellbeing/                    # Helpline strip
│
├── lib/                            # Pure logic + integrations (no React)
│   ├── auth.ts                       # Clerk wrapper, demo-mode fallback
│   ├── config.ts                     # features.* feature gating
│   ├── env.ts                        # Zod env validation
│   ├── domain.ts                     # DTOs the UI consumes
│   ├── feature-flags.ts              # Plan-tier gates (free/pro/enterprise)
│   ├── friendly-error.ts             # Bilingual error catalogue
│   ├── india-format.ts               # Currency, dates, phone, words, academic year
│   ├── india-context.ts              # States, boards, classes, holidays, cities
│   ├── indian-cities.ts              # Pincode lookup seed
│   ├── number-to-words.ts            # Rupees-in-words
│   ├── design-tokens.ts              # Tailwind theme tokens
│   ├── i18n/                         # Component-level i18n (en/hi/pa)
│   ├── i18n.ts, i18n-server.ts       # SEO metadata translation
│   ├── org/                          # Multi-org type system (school vs college)
│   ├── mock-store.ts                 # In-memory students/classes/teachers
│   ├── attendance-store.ts           # In-memory attendance with idempotency
│   ├── fees-store.ts                 # Fees + payments + receipts (idempotent)
│   ├── homework-store.ts             # In-memory homework
│   ├── exams-store.ts                # In-memory exams + results
│   ├── notices-store.ts              # In-memory notices
│   ├── events-store.ts               # In-memory events + RSVPs
│   ├── timetable-store.ts            # In-memory timetable + substitutes
│   ├── transport-store.ts            # In-memory routes/buses/drivers
│   ├── library-store.ts              # In-memory books + reservations
│   ├── hostel-store.ts               # In-memory hostel
│   ├── staff-store.ts                # In-memory staff + payroll
│   ├── admissions-store.ts           # In-memory applications + stages
│   ├── wellbeing-store.ts            # Mood + reports + counselor cases
│   ├── insights-engine.ts            # Predictive heuristics
│   ├── wishes-store.ts               # Birthdays + festivals
│   ├── ai-assistant.ts               # Claude adapter (mock when no API key)
│   ├── billing-store.ts              # Plans + subscriptions + invoices
│   ├── ops-store.ts                  # Services + incidents + tickets
│   ├── no-dues-store.ts              # Department clearance state
│   ├── quotas.ts                     # Per-school quota engine
│   ├── quota-middleware.ts           # Rate-limit middleware for routes
│   ├── rate-limit.ts                 # Sliding-window limiter
│   ├── audit.ts                      # Audit log
│   ├── analytics.ts                  # PostHog stub
│   ├── monitoring.ts                 # Sentry stub
│   ├── push-notifications.ts         # Web push registry + send
│   ├── razorpay/                     # Order create + webhook verify
│   ├── whatsapp/                     # Provider adapter (Mock + AiSensy + Meta)
│   ├── whatsapp-bot.ts               # Parent bot intent parser + handlers
│   ├── use-form-draft.ts             # Auto-save form drafts to localStorage
│   └── db.ts                         # Prisma client + multi-tenant guard
│
├── prisma/                         # Database schema + seeders
│   ├── schema.prisma                 # 24 models, multi-tenant via schoolId
│   ├── seed.ts                       # Empty-tenant bootstrap
│   └── seed-demo.ts                  # Sunrise Public School demo (200 students)
│
├── tests/                          # Three layers: unit, e2e, load
│   ├── unit/                         # 88 Vitest tests (pure logic)
│   ├── e2e/                          # 5 Playwright spec files
│   └── load/                         # 3 k6 scripts
│
├── public/                         # Static assets served at /
│   └── sw.js                         # Service worker (PWA)
│
├── docs/                           # Operational documentation
│   ├── user-guide-admin.md
│   ├── user-guide-teacher.md
│   ├── user-guide-parent.md
│   ├── whatsapp-templates.md
│   ├── onboarding-playbook.md        # Day-1 to day-30 school setup
│   ├── incident-response.md          # What to do when things break
│   ├── launch-checklist.md           # Pre-production gating
│   ├── security-review.md            # OWASP walkthrough
│   ├── performance-baselines.md      # Target SLAs
│   └── monitoring-and-alerts.md      # Sentry + uptime + alerts setup
│
├── scripts/
│   └── demo-reset.ts                 # `pnpm demo:reset` — restore Sunrise demo
│
├── .github/workflows/              # CI
│   ├── ci.yml                        # Lint + tsc + Vitest on every PR
│   └── e2e.yml                       # Playwright nightly + on PR
│
├── hooks/                          # Reusable React hooks (queue, voice, …)
├── middleware.ts                   # Auth + locale routing middleware
├── next.config.ts                  # Next.js config
├── tailwind.config.ts              # Theme tokens + safelist
├── package.json                    # Scripts + deps
├── pnpm-workspace.yaml             # pnpm v11 build approvals
├── tsconfig.json                   # Production TypeScript config
├── tsconfig.tests.json             # Test-only config (excludes from build)
├── vitest.config.ts                # Vitest config
├── playwright.config.ts            # Playwright config
├── CLAUDE.md                       # Project conventions
├── ARCHITECTURE.md                 # System architecture
├── DEPLOYMENT.md                   # Quick deployment notes
├── LAUNCH-CHECKLIST.md             # Pre-launch gating
├── README.md                       # Quick-start
└── GUIDE.md                        # ← you are here
```

**The 4 directories you'll touch most:**

| Directory | When you edit it |
|---|---|
| `app/dashboard/{admin,teacher,parent}/` | Adding a new module / page |
| `lib/*-store.ts` | Adding a new domain entity |
| `app/actions/*.ts` | Adding a server-side mutation |
| `components/ui/` and `components/dashboard/` | Adding a reusable widget |

---

## 2. Tech stack — what we use and why

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 15 (App Router, Turbopack) | Server components for data, server actions for mutations, single deploy unit |
| Language | TypeScript strict | Catches bugs before they reach a parent's phone |
| UI | Tailwind CSS 3 + shadcn-style primitives | Consistent design system, fast iteration |
| Animation | Framer Motion 12 | Layout transitions + shared element transitions |
| State (server) | React Query 5 | Optimistic updates + background refetch |
| State (form) | react-hook-form 7 + Zod 4 | Type-safe validation |
| Database | PostgreSQL via Prisma 6 | Multi-tenant schema with row-level `schoolId` |
| DB host | Supabase (Mumbai region) | Indian data residency + auto-backups |
| Auth | Clerk | OTP + email + Google sign-in out of the box |
| Payments | Razorpay (Orders + Subscriptions) | Indian first; UPI + cards + netbanking |
| WhatsApp | AiSensy primary, Meta Cloud API fallback | Template approval simpler on AiSensy |
| PDFs | @react-pdf/renderer | Client-side generation = zero server cost |
| Charts | Recharts 3 | Composable, accessible |
| Icons | lucide-react | Tree-shakeable, consistent stroke |
| Excel | xlsx | Read-only import |
| Tests | Vitest (unit) + Playwright (e2e) + k6 (load) | Three layers, each fast at its level |
| CI | GitHub Actions | Free for public + private repos under 2k mins/month |
| Hosting | Vercel (recommended) | Next.js native; preview deployments per PR |
| Monitoring | Sentry + Vercel Analytics | Errors + perf, free tier covers first 50 schools |

---

## 3. Environment variables

The `.env*` files are **not in the git repo** — every host adds them in their dashboard. Here's the canonical list (also documented in `lib/env.ts` with Zod validation):

```bash
# REQUIRED — always
NEXT_PUBLIC_APP_URL=https://app.vidiyasetu.school

# Database (production)
DATABASE_URL="postgresql://...pooled..."
DIRECT_URL="postgresql://...direct..."  # Prisma migrations only

# Auth (production)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_xxx
CLERK_SECRET_KEY=sk_live_xxx

# Payments (production)
RAZORPAY_KEY_ID=rzp_live_xxx
RAZORPAY_KEY_SECRET=xxx
RAZORPAY_WEBHOOK_SECRET=xxx

# WhatsApp (production)
AISENSY_API_KEY=xxx
WHATSAPP_VERIFY_TOKEN=random-string-for-meta-webhook

# Storage (optional — falls back to /public/uploads/)
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_KEY=xxx

# Cron auth (production)
CRON_SECRET=$(openssl rand -hex 32)

# AI Teacher Assistant (optional — falls back to mock generators)
ANTHROPIC_API_KEY=sk-ant-xxx

# Web push (optional)
NEXT_PUBLIC_VAPID_PUBLIC_KEY=xxx
VAPID_PRIVATE_KEY=xxx

# Observability (optional)
SENTRY_DSN=https://xxx@xxx.ingest.sentry.io/xxx
NEXT_PUBLIC_SENTRY_DSN=https://xxx@xxx.ingest.sentry.io/xxx
POSTHOG_KEY=phc_xxx
NEXT_PUBLIC_POSTHOG_HOST=https://app.posthog.com
```

**Demo mode** — if you only set `NEXT_PUBLIC_APP_URL`, every other integration falls back to a mock provider. The whole app works end-to-end without spending a rupee on infrastructure. Perfect for first 100 demos.

Copy `.env.example` from the repo to `.env.local` and fill in the values.

---

## 4. Local development setup

**One-time setup on a new machine:**

```bash
# 1. Install Node 22+ and pnpm 11
# Windows: https://nodejs.org/en/download (pick v22 LTS)
# macOS: brew install node@22 pnpm
# Linux: nvm install 22 && nvm use 22 && npm i -g pnpm

# 2. Clone the repo
git clone https://github.com/martial-amit/vidiyasetu.git
cd vidiyasetu

# 3. Install dependencies (this also runs `prisma generate`)
pnpm install

# 4. Set up env (demo mode is fine for first run)
cp .env.example .env.local
# Edit .env.local — set NEXT_PUBLIC_APP_URL=http://localhost:3000

# 5. Start dev server
pnpm dev
```

App on http://localhost:3000.

**Daily commands:**

```bash
pnpm dev                   # dev server with hot reload
pnpm lint                  # ESLint
pnpm test                  # Vitest unit tests (88 tests, ~2s)
pnpm test:watch            # Vitest in watch mode
pnpm test:e2e              # Playwright (needs `pnpm dev` running)
npx tsc --noEmit           # TypeScript check
pnpm build                 # production build (catches build-time errors)
pnpm start                 # serve the production build locally
pnpm demo:reset            # reset demo data
```

**Database commands** (only when DATABASE_URL is set):

```bash
pnpm db:generate           # regenerate Prisma client (after schema change)
pnpm db:push               # push schema to DB (dev / first setup)
pnpm db:studio             # GUI for inspecting DB rows
pnpm db:seed               # seed an empty tenant
pnpm seed:demo             # seed Sunrise Public School demo
```

---

## 5. Deployment to production

### Option A — Vercel (recommended, 5 minutes)

**Pre-requisites:** GitHub account (you have one), Vercel account (free tier).

```
Step 1.  Sign in to https://vercel.com with your GitHub account.

Step 2.  Click "Add New… → Project".

Step 3.  Find `martial-amit/vidiyasetu` in the list, click "Import".

Step 4.  Vercel auto-detects Next.js. Leave Framework / Build / Output as-is.

Step 5.  Expand "Environment Variables" and add:

         For DEMO MODE (no real keys, just to see it live):
           NEXT_PUBLIC_APP_URL = https://your-project.vercel.app

         For PRODUCTION (with real schools):
           Paste each key from Section 3 above.

Step 6.  Click "Deploy". 2-3 minutes later you'll have a live URL.

Step 7.  Optional — add a custom domain:
         Vercel project → Settings → Domains → Add → vidiyasetu.school
         Vercel gives you DNS records to add at your domain registrar.
         SSL certificate is auto-provisioned.
```

### Option B — Railway (Postgres + app on one platform)

Good when you don't want a separate Supabase account.

```
Step 1.  https://railway.app — sign in with GitHub.
Step 2.  New project → Deploy from GitHub repo → vidiyasetu.
Step 3.  Click "+ New → Database → Add PostgreSQL".
Step 4.  Railway provisions both. Copy the Postgres DATABASE_URL into
         the app service's variables.
Step 5.  Add the rest of the env vars (Section 3).
Step 6.  Each push to `main` auto-deploys.
```

### Option C — Self-host on a VPS (DigitalOcean / Hetzner / AWS Lightsail)

Cheaper at scale, more work. The general flow:

```bash
# On the server (Ubuntu 22.04)
sudo apt update && sudo apt install -y nodejs npm postgresql nginx certbot python3-certbot-nginx
npm i -g pnpm pm2

git clone https://github.com/martial-amit/vidiyasetu.git
cd vidiyasetu
pnpm install
echo 'NEXT_PUBLIC_APP_URL=https://your-domain.com' > .env.production
# Add the rest of the env vars to .env.production
pnpm build
pm2 start "pnpm start" --name vidiyasetu
pm2 startup && pm2 save

# Nginx reverse proxy + SSL
sudo nano /etc/nginx/sites-available/vidiyasetu  # paste a proxy_pass to localhost:3000
sudo ln -s /etc/nginx/sites-available/vidiyasetu /etc/nginx/sites-enabled/
sudo certbot --nginx -d your-domain.com
sudo systemctl restart nginx
```

### Database setup (Supabase, recommended)

```
1. https://supabase.com → New project → Region: Mumbai (ap-south-1).
2. Database password: save it.
3. Project Settings → Database → Connection string:
   • "Transaction" mode → DATABASE_URL (use this in the app)
   • "Direct connection" → DIRECT_URL (for Prisma migrations only)
4. Locally:
   pnpm db:push           # creates all 24 tables
   pnpm seed:demo         # adds Sunrise Public School demo data
5. Add DATABASE_URL + DIRECT_URL to Vercel environment variables.
6. Redeploy (Vercel → Deployments → Redeploy latest).
```

### Razorpay setup

```
1. https://dashboard.razorpay.com → KYC → activate live mode.
2. Settings → API Keys → generate live key pair.
3. Settings → Webhooks → add:
     URL: https://your-domain.com/api/webhooks/razorpay
     Events: payment.captured, payment.failed, subscription.charged
     Webhook secret: random string — save it as RAZORPAY_WEBHOOK_SECRET.
4. Add the three keys to Vercel env vars.
5. Test with a ₹1 transaction first. ALWAYS.
```

### Clerk setup

```
1. https://clerk.com → New application.
2. Sign-in methods: enable Phone (OTP) + Email — Indian schools use phone first.
3. Customise: paste your school's primary colour and logo.
4. Copy publishable key and secret key into Vercel env vars.
5. Webhooks → add user.created → https://your-domain.com/api/webhooks/clerk
   so new sign-ups can be linked to the right school.
```

### AiSensy WhatsApp setup

```
1. https://aisensy.com — sign up, complete KYC.
2. Get a WhatsApp Business API number approved (1-3 days).
3. Submit message templates from `docs/whatsapp-templates.md` for approval
   (Meta reviews each template — typically 24h).
4. Copy API key into Vercel env: AISENSY_API_KEY.
5. Test sending a `welcome_parent` template to your own number.
```

---

## 6. Updating after deployment

The point of git + Vercel is that updates are completely safe:

```
You write code on your laptop.
   │
   ▼
git add . && git commit -m "feat: add fee discount"
   │
   ▼
git push
   │
   ▼
GitHub receives the push
   │
   ▼
Vercel detects the push → builds → deploys → live site updates
   │ (2-3 minutes)
   ▼
Schools see the new feature, no downtime.
```

**Sample workflow — adding a new feature to a hosted app:**

```bash
# Get the latest code on your dev machine
git pull origin main

# Make a feature branch (good practice — keeps main clean)
git checkout -b feat/scholarship-tracker

# Edit code in VS Code / Cursor / whatever
# Test locally
pnpm dev
pnpm test
pnpm lint

# Commit + push
git add .
git commit -m "feat(fees): scholarship discount tracker"
git push -u origin feat/scholarship-tracker
```

Then open a Pull Request on GitHub. Vercel gives you a **preview URL** for the PR — share with school admin to review before merging. Merge → main → production.

**Rollback in one click:**
Vercel → Deployments → find a previous green deployment → "Promote to Production". Live in 5 seconds. The bad commit is still in git history; you can fix-forward when ready.

**Database schema changes:**

```bash
# 1. Edit prisma/schema.prisma
# 2. Generate a migration
npx prisma migrate dev --name add_scholarship_field

# 3. Commit BOTH the schema change AND the migration files
git add prisma/
git commit -m "db: add scholarship_amount column"
git push

# 4. After deploy, apply migration to production:
npx prisma migrate deploy
# (Or wire this into your Vercel build command:
#  "build": "prisma migrate deploy && next build")
```

---

## 7. How to use the app (per role)

### 🏫 School Admin

**First-time login → Onboarding wizard (5 steps, ~10 minutes):**

1. **Organisation type** — School / College / Coaching
2. **School profile** — Name, board, address, phone, logo upload
3. **Branding** — Primary colour (parents see this on receipts + WhatsApp)
4. **Plan + features** — Pick Free / Pro / Enterprise, toggle modules
5. **Invite team** — Send WhatsApp invites to teachers + accountant

**Daily admin home (`/dashboard/admin`):**
- Today's attendance % across all classes
- Today's fee collection running total
- Pending: notices to send, fees overdue, admissions to review
- Quick actions: Add student, Mark attendance, Collect fees, Send notice

**Setting up classes + fee structures (one-time, day 1):**

```
Classes  →  + New class  →  pick grade (1-12 or LKG/UKG/...) + section + class teacher
Subjects → automatically pulled from grade. Customise per class if needed.
Fees → Structure → + New structure  →  
        Tuition / Transport / Books, amount, frequency (monthly/quarterly/annual),
        which classes apply, due date.
```

**Bulk-importing students from old ERP / Excel:**

```
Students → Bulk Import → Download template Excel
Open the template — has columns:
  First Name | Last Name | Class | Admission No | Roll No |
  Father Name | Father Phone | Mother Name | Mother Phone
Fill from your old data. Save.
Drag-and-drop the file into the modal.
Review screen shows:
  ✓ valid rows  ✗ rows with errors (each error explained)
Click "Import valid rows" — partial success is fine, fix errors in
a second pass.
```

**Collecting a fee (cash / UPI / cheque):**

```
Fees → Collection → search student / scan QR / pick from list
Drawer opens with all dues for this student.
Tick the items being collected (or "Select all").
Enter amount (defaults to total).
Pick method: Cash / UPI / Cheque / Online (Razorpay link to parent).
Optional: reference number, notes.
Click "Collect". Receipt PDF generates instantly.
"Send on WhatsApp" — receipt sent to parent's primary phone.
```

### 👩‍🏫 Teacher

Teachers are mobile-first — assume they're using a ₹15k Android phone.

**Marking attendance (60 students, 30 seconds):**

```
Open app → Attendance (default tab) → today's class auto-loads.
Default state: everyone marked Present (saves time — most are present).
Tap an absent student → flips to Absent (red).
Long-press → cycles Present → Absent → Late → Half-day.
Bottom button: "Save attendance".
WhatsApp absent-alerts queue automatically (deduped — no double-sends
on re-save).
```

**Assigning homework:**

```
Homework → + New → pick class → subject → title → description.
Optional: PDF / image attachment.
Due date defaults to tomorrow.
"Notify parents on WhatsApp" — toggle on.
Submit. Parents get the notification immediately.
```

**Entering marks:**

```
Marks → pick exam → grid view (rows = students, cols = subjects)
Tab key moves right, Enter moves down.
Grid auto-saves every 10 seconds.
"Publish" button at the top — only after marks are reviewed.
Once published, parents see results on their app + a WhatsApp summary.
```

**AI Teacher Assistant:**

```
Floating "Ask AI" gradient button on every teacher page.
Tap → drawer with 5 task types:
  • Lesson plan
  • Question paper
  • Report card comment
  • Worksheet
  • Parent email
Fill the form, hit Generate.
Output appears as markdown. "Copy" or "Download .md" to use elsewhere.
First call takes ~2s; same inputs cached so subsequent are instant.
```

### 👨‍👩‍👧 Parent

Parents may not even open the app — most flow happens on WhatsApp.

**Web/PWA flow (`/dashboard/parent`):**
- Today's attendance for child
- Pending fees (one-tap pay)
- Today's homework
- Latest results
- Notices inbox
- Bus route + driver contact (if on transport)
- Library books currently issued
- Mood check-in (if school has Wellbeing enabled)

**Pure WhatsApp flow (no app login needed):**

The school's WhatsApp number understands these messages (English or Hindi):

| Type this | What you get |
|---|---|
| `Attendance` / `haazri` | Recent attendance % |
| `Fees` / `shulk` | Pending dues + Razorpay pay link |
| `Homework` / `kaam` | Today's homework across subjects |
| `Result` / `natija` | Latest exam marks summary |
| `Notice` / `soochna` | Last 3 school notices |
| Anything else / `help` | Menu of options |

The bot identifies the parent by their phone number — no PIN, no login.

**Paying fees over WhatsApp:**

1. Type `Fees`. Bot replies with summary + a `Pay now` button.
2. Tap button → opens Razorpay payment page (PWA-style, no install).
3. UPI / Card / Net banking — pick whichever.
4. Receipt PDF arrives on WhatsApp within 10 seconds of success.

---

## 8. Common workflows for the school team

### Morning routine (first 30 min of school)

```
8:30  Principal: open Principal Dashboard → see overnight celebrations,
      action items, urgent admissions.
8:45  Class teachers: open Attendance on phone → mark roster.
9:00  WhatsApp absent-alerts auto-go to parents who haven't responded
      to the morning bell.
9:15  Office staff: open Fees → today's collection + defaulters list.
      Send WhatsApp reminder to defaulters with one click.
```

### End-of-month routine

```
Last 5 days:    Send fee reminders (auto-cron does this; manual top-up if needed).
Day 30:         Generate fee collection report (PDF + Excel) for accountant.
Day 1 next mo:  Run "Apply fee structure" — generates next month's
                outstanding rows.
```

### Exam season

```
2 weeks before:  Exams → Create exam → pick classes + subjects + dates.
                 Notice auto-sent to parents.
During exam:     Attendance still works as usual.
After exam:      Marks → Grid entry per subject teacher.
                 Once all subjects done, Admin clicks "Publish results".
                 Parents see report cards instantly + WhatsApp summary.
                 Bulk PDF download for the office.
```

### Adding a new student mid-year

```
Students → + Add student.
Fill the 3-step drawer:
  Step 1: Name + class + admission no + roll no
  Step 2: Date of birth + gender + blood group + photo
  Step 3: Parent details (father + mother + guardian)
Submit. The student is enrolled instantly.
Auto-actions:
  • Welcome WhatsApp to parent
  • Fee structure auto-applied for the current month onwards
  • Class teacher gets a notification on their app
```

---

## 9. Troubleshooting

### Build / deploy issues

| Symptom | Cause | Fix |
|---|---|---|
| `pnpm install` fails with "ERR_PNPM_IGNORED_BUILDS" | pnpm v11 strict approval mode | Already fixed in `pnpm-workspace.yaml`. If editing, keep `allowBuilds:` with `true` for prisma/esbuild/sharp/etc. |
| TypeScript errors about `@prisma/client` missing types | Prisma client not generated | `pnpm db:generate` (or `postinstall` hook does it on `pnpm install`) |
| Vercel build fails with "out of memory" | Heavy server components | In Vercel project settings, bump build memory or split heavy pages |
| `Prisma can't reach database` in production | Wrong DATABASE_URL or pgBouncer timeout | Use the **pooled** connection string for `DATABASE_URL`, **direct** for `DIRECT_URL` |
| `pnpm lint` warnings about unused eslint-disable | Stale comments | Either restore the rule violation they were silencing, or delete the comment |

### Runtime issues

| Symptom | Likely cause | Fix |
|---|---|---|
| Login spins forever | Clerk keys missing or wrong env | Check `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` matches the secret key's project |
| Razorpay "Order creation failed" | Wrong key / suspended account | Dashboard → Settings → API Keys → regenerate |
| WhatsApp messages stay in QUEUED | AiSensy quota or template not approved | Check AiSensy dashboard → Templates → status |
| Receipt PDF shows old logo | Browser cached the asset | Hard refresh (Ctrl+Shift+R). For repeat fixes, version the asset path |
| "Future date" error on attendance | Teacher's phone clock is off | Phone settings → Date & Time → Auto |
| Parent can't see fees they just paid | Webhook not delivered | Razorpay dashboard → Webhooks → Logs → re-trigger |
| App slow on parent's old phone | Heavy animations | Settings → enable "Lite mode" — disables non-essential animations |

### Data issues

| Symptom | Fix |
|---|---|
| Duplicate admission number on import | Excel had two rows with the same number — fix the Excel, re-upload only those rows |
| Student missing from attendance roster | Student joined after attendance was first marked. The teacher UI shows them under "Added since last save" — mark and save again |
| Fee paid twice (parent + admin both collected) | Use the idempotency: re-sending the same `razorpayPaymentId` returns the original receipt. For cash double-collections, refund through `Refunds` tab |
| Class teacher fired → can't unassign | Teachers → Edit → Class teacher → blank, then Save. Reassign on the class detail page |

### CI / Git issues

| Symptom | Fix |
|---|---|
| GitHub Actions fail with "frozen lockfile" | You added a dep but forgot to run `pnpm install` locally. Run it, commit `pnpm-lock.yaml`, push |
| `git push` rejected | Someone else pushed first. `git pull --rebase` then `git push` |
| Accidentally committed `.env` | `git rm --cached .env && git commit -m "remove env"`. **Then rotate every secret immediately** — git history is forever |
| Merge conflict in pnpm-lock.yaml | Delete the lockfile, run `pnpm install`, commit the regenerated one |

### Where to look for help

```
1. /docs/incident-response.md   — playbook for outages
2. /admin/system                — internal status dashboard
3. /status                      — what schools see
4. GitHub issues                — paper trail
5. Vercel deployment logs       — full build + runtime output
6. Sentry                       — frontend errors with stack traces
7. Supabase logs                — DB queries + slow query log
```

---

## 10. Security + maintenance checklist

**Weekly:**
- [ ] Check Vercel deployments — any failed deploys?
- [ ] Check Sentry — new error patterns?
- [ ] Check `/admin/system` — any incidents to triage?
- [ ] Check Razorpay dashboard — failed payments?

**Monthly:**
- [ ] `pnpm outdated` — update dependencies (especially security-flagged ones)
- [ ] Review audit log (`lib/audit.ts`) for unusual admin actions
- [ ] Database backup verification (restore to staging, confirm rows intact)
- [ ] Review `/admin/quotas` — any school nearing plan limits?

**Quarterly:**
- [ ] Run k6 load tests against staging — `pnpm load:attendance` etc.
- [ ] Penetration test or self-audit per `docs/security-review.md`
- [ ] Review feature flags — anything dead to remove?
- [ ] Update WhatsApp templates if Meta has new requirements

**Annually:**
- [ ] Renew SSL certificates (Vercel auto-renews; if self-hosting, certbot)
- [ ] Renew Razorpay KYC
- [ ] DPDP Act compliance review (Indian data protection)
- [ ] Disaster recovery drill: can you restore from backup in <1 hour?

**Always:**
- [ ] Never commit `.env`, `.env.local`, `.env.production`
- [ ] Use `--frozen-lockfile` in CI to catch un-committed dep changes
- [ ] Rotate `CRON_SECRET` and `RAZORPAY_WEBHOOK_SECRET` if a developer leaves
- [ ] Two-factor auth on GitHub, Vercel, Razorpay, Supabase, Clerk

---

## Quick reference: every URL in the app

| Route | Who | What |
|---|---|---|
| `/` | Public | Landing page |
| `/sign-in`, `/sign-up` | Public | Clerk auth |
| `/onboarding` | New admins | First-time setup wizard |
| `/admissions/[schoolSlug]` | Public | Apply for admission |
| `/admissions/status/[token]` | Public | Application status |
| `/status` | Public | System status page |
| `/legal/{terms,privacy,refund,sla,security}` | Public | Legal pages |
| `/help` | Logged-in | Help centre + FAQs |
| `/dashboard/admin/*` | School admin | School operations |
| `/dashboard/teacher/*` | Teachers | Teaching workflows |
| `/dashboard/parent/*` | Parents | Child progress |
| `/admin/*` | **Saarthi ops team** (super-admin) | Multi-school management |
| `/offline` | All | PWA offline shell |
| `/api/health` | Uptime monitors | Health probe |
| `/api/cron/*` | Vercel cron / GitHub Actions | Scheduled jobs |
| `/api/webhooks/razorpay` | Razorpay | Payment confirmations |
| `/api/whatsapp/bot` | AiSensy / Meta | Inbound parent messages |

---

**That's the whole picture.**

For the launch sequence, follow `LAUNCH-CHECKLIST.md` (19 items). For the first school onboarding, follow `docs/onboarding-playbook.md` (Day 1 to Day 30).

Questions about any specific file? `lib/<module>-store.ts` files all have a top comment explaining what they own and the lifecycle of their data.

🚀
