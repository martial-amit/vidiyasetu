# Performance baselines

The numbers we hold ourselves to. Every release should be measured
against these — regressions block the deploy.

## Headline targets

| Surface | Metric | Target | Stretch |
|---|---|---|---|
| Landing page | LCP | < 2.0s | < 1.5s |
| Landing page | CLS | < 0.05 | 0 |
| Sign-in page | TTI | < 1.5s | < 1.0s |
| Dashboard (admin) | LCP | < 2.0s | < 1.2s |
| Dashboard (parent on 4G mobile) | LCP | < 2.5s | < 1.8s |
| Attendance save | Action latency | < 500ms (p95) | < 300ms |
| Fee receipt PDF | Generation | < 3.0s | < 1.5s |
| Bulk import 100 students | End-to-end | < 30s | < 15s |
| Search 1,000 students | Response | < 200ms | < 100ms |
| Public status page | LCP | < 1.0s | < 0.7s |

## How we measure

### Lighthouse — landing + sign-in + dashboard

Run on every deploy preview via `pnpm lighthouse:run` (configured
in `.github/workflows/lighthouse.yml` once you wire it). Manual
fallback: Chrome DevTools → Lighthouse → Mobile, Slow 4G, simulated
throttling, 6× CPU slowdown.

Scores we accept:
- Performance ≥ 90
- Accessibility ≥ 95
- Best Practices ≥ 95
- SEO ≥ 95
- PWA: Installable

### Real-user monitoring — Vercel Analytics + PostHog

Vercel Analytics gives us LCP / FID / CLS / INP segmented by route
and device class. The dashboard at
`/admin/analytics → Performance` (when it lands) reads from these.

Watch:
- **Slow LCP routes** — anything > 2.5s at p75. Pages most likely
  to drift: `/dashboard/admin/students` (large list) and
  `/dashboard/admin/fees/collection` (drawer + PDF preview).
- **Long INP events** — anything > 200ms. Filter / sort
  interactions on the students page are usually the offenders.

### Action latency — server-action timing

Every server action ends with `revalidatePath(...)`; total
round-trip time is what the user feels. We measure with a Sentry
performance trace per action.

Watch:
- `attendance.saveAttendance` — target p95 < 500ms.
- `fees.collectFee` — target p95 < 800ms (PDF render dominates).
- `students.bulkCreateStudents` — target p95 < 30s for 100 rows.

### Bundle size

Initial JS budget:
- Landing page: 100 KB gzipped (excluding fonts).
- Dashboard shell: 220 KB gzipped.
- Heaviest leaf route: 50 KB gzipped.

Run `pnpm analyze` (alias for `ANALYZE=true pnpm build`) before
each release. Anything > +10% over baseline gets a code-splitting
review.

## Heavy components — code-split

These are dynamically imported because they're rarely on the
critical path:

- `@react-pdf/renderer` (receipt + report card + invoice + ID-card)
- `recharts` charts (admin reports)
- `xlsx` parser (bulk import modal)
- `qrcode` generator (ID cards)

Verify the dynamic-import boundaries hold after every refactor —
a stray import from the dashboard bundle is the most common
regression.

## Image optimisation

- All `<Image />` usages have explicit `width` + `height` to
  prevent CLS.
- WebP/AVIF served by Next.js automatically.
- Below-the-fold images use `loading="lazy"`.
- Large user uploads (school logos, student photos) are resized
  on upload via the Supabase image transformation API to a max
  of 800×800 + WebP.

## Database performance

Indexes that came up in load testing:
- `attendance(school_id, class_id, date)` — every attendance
  query hits this.
- `fee_payment(school_id, status, due_date)` — defaulter list +
  upcoming dues.
- `subscription(status)` — super-admin filters by lifecycle stage.
- `notice(school_id, published_at DESC)` — recent-notices view.

If a slow query lands in the slow-query log, add the index in a
migration before merging.

## Network conditions tested

We test critical flows on these throttled profiles before every
release:

- **Fast 3G** (1.6 Mbps down, 750 Kbps up, 562ms RTT) — typical
  tier-2 city
- **Slow 3G** (400 Kbps down, 400 Kbps up, 2000ms RTT) —
  tier-3 city peak
- **Offline** — service worker + offline shell

Acceptable behaviour:
- Fast 3G — every flow works in target time + 50%.
- Slow 3G — attendance + fees + sign-in still work; the rest
  may load in lite mode.
- Offline — banner shows; previously visited pages render from
  cache; navigation to new routes shows the offline shell.

## Long-list rendering (≥ 1,000 items)

The students list is the canonical stress. Targets:
- 1,000-row table renders in < 200ms after data lands.
- Search filters in < 100ms.
- Scroll stays at 60fps on a Pixel 4a.

How: `react-window` or `@tanstack/virtual` for virtualisation. Verify
on the demo data + a synthetic 5,000-row tenant once a release.

## When a regression appears

1. **Reproduce on Lighthouse** with the failing URL. Save the
   trace.
2. **Check the deploy diff** for the route in question.
3. **Find the regression** — usually a new import, new third-party
   script, or a missing image dimension.
4. **Fix or revert.** Don't merge fixes that don't restore the
   baseline.

## Annual retest

Every April 1 (start of academic year) — the same week schools
suddenly add 200+ students per tenant — re-run the full load test
suite (`pnpm load:*`) against staging. Document drift in this file.
