# Monitoring + alerting

Three tools, three jobs. Don't add a fourth without removing one —
alert fatigue is how SEV-2s become SEV-1s.

## Stack

| Tool | What it watches | Pages on |
|---|---|---|
| **Sentry** | Application errors, performance traces | New error type, error rate spike, slow transaction |
| **Better Uptime** | External availability + uptime | `/api/health` failure, status page outage |
| **Vercel Analytics** | Real-user web vitals | (no paging — for review only) |

## Sentry alert rules

### Error rate spikes

```
Trigger: > 10 errors in 5 minutes (any project)
Action:  Page on-call (SEV-2)
```

```
Trigger: > 50 errors in 5 minutes (any project)
Action:  Page on-call + founder (SEV-1)
```

### New error types

```
Trigger: a new (issue.first_seen < 5 min) error appears in production
Action:  Slack #ops with the link
```

### Slow transactions

```
Trigger: p95 of any server action > 3s for 10 min
Action:  Slack #ops
```

```
Trigger: p95 of /api/whatsapp/bot or /api/webhooks/razorpay > 1s for 5 min
Action:  Slack #ops + email on-call
```

### Webhook health

```
Trigger: > 5 Razorpay webhook 5xx in 10 min
Action:  Page on-call (SEV-2). Webhooks failing = lost payments.
```

```
Trigger: > 10 AiSensy / Meta WhatsApp send failures in 10 min
Action:  Slack #ops
```

## Better Uptime monitors

```
URL:        https://vidyasetu.school/api/health
Frequency:  Every 1 minute
Grace:      2 consecutive failures
Page:       SEV-1 + post on /status
```

```
URL:        https://vidyasetu.school/status
Frequency:  Every 5 minutes
Grace:      3 consecutive failures
Page:       SEV-2
```

```
URL:        https://vidyasetu.school/sign-in
Frequency:  Every 5 minutes
Grace:      3 consecutive failures
Page:       SEV-2 (auth being down means new schools can't onboard)
```

## Internal dashboards

Bookmark in a shared folder:

- **Vercel** → Project → Logs (filter: 5xx, last 1h)
- **Vercel** → Project → Functions (slowest in last 24h)
- **Supabase** → Database → Performance Insights
- **Supabase** → Auth → Logs
- **Razorpay** → Webhooks → Recent deliveries
- **AiSensy** → Messages → Failed
- **Sentry** → Issues → Unresolved (sorted by users)
- **PostHog** → Insights → daily DAU per role

## Application-side health

Every cron writes a heartbeat to the audit log. Cron monitor:

```
For each cron:
  Trigger: cron didn't run in the last (interval × 2)
  Action:  Slack #ops
```

Crons covered:
- `/api/cron/auto-wishes` — daily 07:00 IST
- `/api/cron/send-fee-reminders` — daily 10:00 IST
- `/api/cron/check-low-attendance` — weekly Saturday
- `/api/cron/process-whatsapp` — every 5 minutes
- `/api/cron/cleanup` — daily 00:00 IST

## Subscription + trial alerts

These are commercial alerts — they go to the success team's Slack,
not the engineering on-call.

```
Trigger: a school's trial ends in 5 days
Channel: #success
Action:  Customer Success contacts the principal personally
```

```
Trigger: a school's subscription is past_due > 24h
Channel: #success
Action:  CS reaches out; if no response in 3 days, move to grace
```

```
Trigger: a school is at 80% of any quota (whatsapp / storage / students)
Channel: #success
Action:  CS proposes upgrade conversation
```

These rules live in `lib/billing-store.ts` already; the alerting
job that reads them and posts is the one piece you need to wire on
launch day.

## Logs

- **Application logs** — Vercel Functions tab (90-day retention).
- **Audit log** — Postgres `audit_log` table (forever; never
  pruned).
- **Cron logs** — Vercel Cron tab (90-day retention).
- **Sentry breadcrumbs** — 30-day retention by default.

## Quiet hours

The on-call gets paged 24/7 for SEV-1. SEV-2 alerts are batched
between 22:00–07:00 IST and delivered at 07:00 unless they cross
the SEV-1 threshold during the night.

This is configured in Better Uptime's escalation policy. Don't
change it without team agreement.

## Annual review

Every January, walk through this doc and:
1. Remove alerts that no one acted on in the past year (false
   positives).
2. Add alerts for any incident that took > 30 min to detect.
3. Recalibrate thresholds against actual traffic from the past
   year.
