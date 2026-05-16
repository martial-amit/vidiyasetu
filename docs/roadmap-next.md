# What to build next — opinionated roadmap

A list of additions worth doing in the next 6 months, ordered by **(impact / effort)** ratio for an Indian school SaaS at launch.

Each entry has:
- **Why it matters** — the concrete pain it solves for the school
- **Effort** — a rough estimate (1 day → 4 weeks)
- **Dependencies** — what needs to exist first
- **First success criterion** — what "shipped" looks like

---

## 🚀 Top 5 to do IMMEDIATELY after launch (Months 1–2)

### 1. Email backups for parents (SMS fallback)
**Why**: 20% of parents in tier-3 cities don't have WhatsApp Business support — phone-only or dual-SIM Jio users. Today we WhatsApp everything; when delivery fails, the message just sits in the queue.
**Effort**: 2–3 days
**Deps**: MSG91 or Textlocal account (₹0.15/SMS)
**Ship**: Notice / fee reminder / OTP — try WhatsApp first, fall back to SMS after 30s if not delivered. Toggle in school settings.

### 2. Razorpay UPI Autopay (recurring fee mandate)
**Why**: Parents currently pay one fee at a time. Autopay lets them tap once on day 1 and never think about it again. Massive collection-rate win for schools.
**Effort**: 1 week
**Deps**: Razorpay live KYC, monthly fee structures in DB
**Ship**: "Auto-pay" toggle on the parent fees page. Razorpay subscription created. Cron debits on the 5th of each month. Failed mandate → SMS + WhatsApp + admin alert.

### 3. Photo bulk upload for student records
**Why**: Schools have a "photo day" once a year — admin needs to drop 200 photos and have them auto-mapped to students. Right now it's one-by-one click.
**Effort**: 3 days
**Deps**: Supabase Storage configured
**Ship**: Drag folder of photos → admin enters naming convention (e.g. `{admissionNo}.jpg`) → preview screen → confirm. Failed matches shown so admin can rename + retry.

### 4. PWA install prompt + iOS Add-to-Home-Screen guide
**Why**: PWA is already wired (manifest, service worker), but parents don't know it exists. A polite prompt on the 3rd visit makes the home-screen install rate jump.
**Effort**: 1 day
**Deps**: none
**Ship**: After 3 visits to /dashboard/parent, show a bottom-sheet "Install Vidiya Setu on home screen — no app store needed". Different copy for iOS (since it can't trigger install automatically).

### 5. Bulk WhatsApp Web export
**Why**: Schools that haven't bought AiSensy can still send to parents — paste a generated `wa.me/?text=...` list and admin clicks each. Saves 90% of typing time.
**Effort**: 2 days
**Deps**: none
**Ship**: On any notice / fee reminder, a "Bulk send via WhatsApp Web" button generates a printable list of clickable links, one per parent.

---

## 📈 Months 3–4: Growth + retention features

### 6. Referral program — schools refer schools
**Why**: Each referred school = 1 month free for the referrer + 1 month free for the referee. Single best growth lever in B2B SaaS in India.
**Effort**: 1 week
**Ship**: `/dashboard/admin/refer` — unique referral code, simple share text, status tracker (pending / signed up / paid).

### 7. Parent referrals — "refer a friend to this school"
**Why**: Schools want to grow enrolment. Parents are the best ambassadors. Today this happens informally on WhatsApp; we can structure it.
**Effort**: 1 week
**Ship**: Parent gets a personalised "refer your friend's child to {school}" link. School admin sees referrals come in as admission applications with `source: PARENT_REFERRAL`. Reward: ₹500 fee credit per successful enrolment.

### 8. Sibling discount auto-apply
**Why**: Most schools give 5–10% off for the second child onwards. Today admin manually adjusts each fee. Mistake-prone + invisible to parents.
**Effort**: 3 days
**Ship**: Settings → Sibling discount → set % off + max cap. Auto-applied at fee structure assignment time. Discount line item shows on receipt + WhatsApp confirmation.

### 9. Lead capture form on school's public site
**Why**: Schools have their own websites with a "Contact us" form that gets ignored. Embed our admissions form so leads land directly in our admissions module.
**Effort**: 4 days
**Ship**: Embed snippet (1 line of `<script>`) school admins paste on their site. Leads land in `/dashboard/admin/admissions` with `source: WEBSITE_FORM`.

### 10. Customer health score + churn predictor
**Why**: We have all the signals (login frequency, feature adoption, support tickets, payment history). Surface as a single score in the super-admin so we can intervene BEFORE a school cancels.
**Effort**: 1 week
**Ship**: `/admin/schools/[id]` shows health 0–100. Schools <40 flagged for proactive call. Reasons explain the score ("Hasn't logged in for 14 days, 3 open tickets, fee collection -20% MoM").

---

## 🌟 Months 5–6: Bigger bets

### 11. Real offline-first attendance
**Why**: We have the PWA scaffold; the attendance flow still requires connectivity. In rural schools with patchy WiFi this is the most-requested missing piece.
**Effort**: 2 weeks
**Deps**: IndexedDB schema design, conflict-resolution logic
**Ship**: Teachers can mark attendance offline; saves to IndexedDB; auto-syncs when online. Conflict resolution: last-write-wins by `markedAt` timestamp.

### 12. AI question paper generator with marking scheme
**Why**: The AI Teacher Assistant already drafts a paper. The next 30 minutes of teacher work is writing the answer key. Add that.
**Effort**: 1 week
**Deps**: ANTHROPIC_API_KEY
**Ship**: Each question generated comes with a 1–2 line solution + mark-allocation rubric. Teacher publishes the paper + a confidential marking guide PDF for the exam invigilators.

### 13. Government school UDISE+ export
**Why**: Government schools have to file UDISE+ data annually. Today it's manual data entry into the government portal. Generate the upload-ready CSV from our data.
**Effort**: 1 week
**Deps**: UDISE+ schema documentation
**Ship**: `/dashboard/admin/reports/udise` → pick academic year → CSV download in the exact UDISE+ shape.

### 14. Parent-teacher chat (one-to-one, moderated)
**Why**: Parents WhatsApp teachers privately today, blurring work/personal life. Our chat keeps it on the platform with audit logs and quiet-hours.
**Effort**: 2 weeks (depends on WebSocket infra)
**Deps**: Pusher or Supabase Realtime
**Ship**: `/dashboard/parent/chat` → list of child's teachers → 1:1 thread. Teacher sees aggregate inbox. Quiet hours (8 PM → 7 AM) enforce delayed delivery. All messages stored for audit; admin can review on report.

### 15. School store (e-commerce mini)
**Why**: Schools sell uniforms, books, lab kits to their own parents. Today this is messy (cash, no records). Build a tiny store inside our app.
**Effort**: 2 weeks
**Ship**: Admin creates products → parents see in their app → pay via Razorpay → admin sees orders → marks shipped. Revenue stays with the school; we charge no commission.

### 16. Mobile app (React Native + Expo)
**Why**: PWA covers 80% of needs; native app gives push notifications, biometric login, and "the school has an app" credibility.
**Effort**: 4 weeks (separate codebase)
**Ship**: Parent + teacher app on Play Store + App Store. Shares the same API + Prisma schema.

---

## 🧪 Quick wins (1–2 days each)

These don't move the strategic needle but make daily users very happy:

- **Bulk birthday wish on the principal dashboard** — auto-curated list of today's celebrating students with one-click "Send class-wide wishes"
- **Photo gallery per event** — admin uploads after-event photos; parents see them
- **Holiday calendar import** — admin picks state → import all observed holidays in one click (we already have HOLIDAYS_2026 seeded)
- **Class strength dashboard widget** — present % today per class, color-coded, real-time
- **"Reissue receipt" button** — parent reports missing receipt; admin one-clicks to email + WhatsApp again
- **Fee discount approval workflow** — teacher requests a discount → admin approves/rejects → goes onto fee
- **Bus tracking driver-side input** — driver app says "Reached stop A" → parents waiting see it instantly
- **Live exam result publishing** — toggle "published" → all parents get WhatsApp summary within 60 seconds
- **Custom report card template per board** — CBSE vs ICSE expect different fields; right now it's hard-coded
- **Print-friendly attendance register** — A4 PDF with school header, month grid, signature row
- **Stock register for library** — admin can add 50 new books at once via Excel
- **Drag-to-reorder periods in timetable** — instead of clicking each cell

---

## 🛡️ Production-hardening items (always-on, ongoing)

Not features but ongoing investments — most impactful when done early:

- **Real Sentry integration** — replace the stub in `lib/monitoring.ts` with actual SDK + source maps
- **Real PostHog integration** — replace stub in `lib/analytics.ts`; track funnel events
- **Database read replica** — once we have 10 paying schools, route reporting queries to a replica
- **Background job queue (BullMQ or Inngest)** — currently WhatsApp queue is in-memory. Persist + retry properly
- **CDN for uploaded files** — Supabase Storage already has CDN, but we don't always link through it
- **Image optimisation pipeline** — auto-resize on upload, WebP conversion (currently raw uploads stored)
- **Lighthouse CI** — fail builds when LCP regresses past 2s
- **Visual regression tests (Playwright snapshots)** — catch UI breakage automatically
- **Database backups verification** — automated weekly restore-to-staging + integrity check

---

## ❌ Don't build (yet) — common requests we should resist

- **Multi-school transfer flow** — only 2% of students transfer. Manual export+import works for now.
- **Live video classroom** — Zoom / Meet integration is enough.
- **Custom mobile theme per school** — visual customisation creates support nightmares.
- **Admin marketplace for plugins** — premature; we don't have a stable enough public API.
- **Blockchain certificate verification** — sounds cool, schools don't ask for it, parents don't care.

---

## How to use this list

Don't build top-down — build by **what your next 3 schools are asking for**. Most of these items become obvious priorities when you talk to your customers. The list is here so you don't reinvent it from scratch when one of them comes up.

**Quarterly review:** kill items that lost relevance, add what's now obvious, re-order by current customer pain.
