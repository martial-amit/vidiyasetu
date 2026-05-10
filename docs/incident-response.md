# Incident response runbook

When things break in production. Follow the order. Don't skip the
post-mortem step — that's how the next incident becomes shorter.

## Severity levels

| Severity | Definition | First response | Comms cadence |
|---|---|---|---|
| **SEV-1** | Whole product down, all schools affected, data at risk. | Acknowledge < 5 min · all-hands page | Status page update every 15 min |
| **SEV-2** | One major surface down (fees / attendance), or one whole school can't sign in. | Acknowledge < 15 min · primary on-call | Status page update every 30 min |
| **SEV-3** | Degraded experience — slow page, one feature flaky, single user blocked. | Acknowledge < 1 hr | Ticket reply within 4 hr |
| **SEV-4** | Cosmetic, minor bug, single browser. | Filed and triaged in next standup | Ticket reply within 24 hr |

## Universal first 5 minutes

1. **Acknowledge in the ops channel.** "I'm on it" — even before you
   know what's wrong. Silence makes everyone assume the worst.
2. **Open a War Room thread.** Pin it. Every update goes here. Don't
   debug in DMs.
3. **Decide severity** in 60 seconds. If unsure, round up.
4. **Open `/admin/incidents` and create the incident.**
   This auto-publishes to `/status` so schools see it before they
   call you.
5. **Page the second responder if SEV-1 or SEV-2.**

## Playbooks by symptom

### "All schools getting 500 errors"
- [ ] Vercel dashboard → check the function logs.
- [ ] Sentry → check for a new error type spiking.
- [ ] If a recent deploy: **rollback first, debug second**.
      `vercel rollback` to the last good build.
- [ ] If not a deploy: check Supabase status, Razorpay status,
      AiSensy status. Most "everything is down" turns out to be one
      sub-processor.
- [ ] Update `/admin/incidents` with what you found.

### "One school can't sign in"
- [ ] Check Clerk dashboard for that school's user pool.
- [ ] Check `/admin/schools/{id}` — is their subscription suspended?
      Past-due grace periods auto-suspend after 7 days; principal
      may not realise.
- [ ] If genuinely broken: impersonate via `/admin/schools/{id}` →
      Impersonate (with a real reason) → reproduce.

### "Razorpay webhook isn't firing"
- [ ] Check `/api/webhooks/razorpay` 200/500 rates in Vercel.
- [ ] Check Razorpay dashboard → Webhooks → recent deliveries.
- [ ] If their endpoint is correct but ours is 500ing: rollback.
- [ ] Idempotency saves us here — when the webhook recovers it can
      replay safely. Document the gap to the school in writing.

### "WhatsApp messages aren't going through"
- [ ] Check AiSensy dashboard → message logs → look for rate
      limits / template rejection.
- [ ] If rate-limited: queue is doing its job. Confirm it'll
      drain in time.
- [ ] If template rejected: check `lib/whatsapp/templates.ts` for
      drift from the AiSensy-approved version. Re-submit.
- [ ] Fallback: enable SMS in `/admin/schools/{id}` → notify school
      that today's messages are going via SMS not WhatsApp.

### "Database is slow / connection pool exhausted"
- [ ] Supabase dashboard → connection pool → kill long-running
      queries.
- [ ] Add a temp index if a slow query is repeating.
- [ ] If pool is exhausted: scale connection pool size.
- [ ] Check `/admin/quotas` — is one school running away? If yes,
      contact them; if necessary, throttle them with the quota
      controls.

### "Mass data corruption suspected"
- [ ] **Stop writes immediately.** Set the school's subscription
      to `SUSPENDED` in `/admin/schools/{id}` if it's contained,
      or flip the global maintenance flag if it's spreading.
- [ ] Quote: "We've taken Vidya Setu read-only while we
      investigate. Your data is safe." Post on `/status`.
- [ ] Snapshot the current Postgres state to a separate bucket
      before you change anything.
- [ ] Compare the latest backup vs the live state — find the
      delta.
- [ ] Restore the affected tenant from backup; re-apply known-good
      writes; reconcile.
- [ ] Post-mortem mandatory. RCA must include: how did corruption
      happen, why didn't tests catch it, what guard prevents the
      next one.

## Communication templates

### School-facing (status page + email)

> **Investigating** — We're looking into reports that [feature] is
> [degraded/down]. Status will update within 15 minutes.
>
> *— posted by [you], [time IST]*

> **Identified** — The issue is [root cause in one sentence,
> jargon-free]. We're working on a fix.

> **Monitoring** — A fix is rolled out. We're watching to confirm
> things have stabilised.

> **Resolved** — All systems back to normal as of [time IST].
> Total impact: [duration]. We'll publish a full post-mortem within
> 5 working days.

### Internal (war-room thread)

```
🚨 SEV-{level} • [feature] • [opened HH:MM IST]

Symptom: [one sentence]
Affected: [scope — all schools / one school / one feature]
Status page: [link]
War room: [link]
Lead: @[name]
Comms: @[name]
```

## Escalation tree

```
SEV-1
  └── Page the founder (any hour)
  └── Page the on-call engineer
  └── Notify the schools' sales lead so they can pre-empt calls

SEV-2
  └── Primary on-call resolves
  └── Founder informed within 30 min if not resolved

SEV-3
  └── Filed in the queue
  └── Resolved within next business day

SEV-4
  └── Triaged in next standup
```

## Post-incident (within 5 working days)

Mandatory for SEV-1 and SEV-2; optional but encouraged for SEV-3.

Format: `docs/post-mortems/YYYY-MM-DD-short-title.md`

Sections:
1. **Summary** — 3 sentences, jargon-free.
2. **Timeline** — what happened when, in IST.
3. **Impact** — schools affected, duration, financial cost if any.
4. **Root cause** — the thing that actually broke.
5. **What went well** — anything we should keep doing.
6. **What didn't go well** — without blame.
7. **Action items** — concrete tickets with owners and due dates.

Share the post-mortem with affected schools. Their trust deepens
with transparency, not with silence.

## After-hours coverage

- Primary on-call: rotates weekly. Acknowledges within 30 min,
  resolves SEV-1 within 2 hr.
- Backup on-call: rotates weekly. Pages if primary doesn't respond
  in 30 min.
- Founder: always reachable for SEV-1.

## Annual fire drill

Once a year, schedule a chaos day:
1. Pick a quiet Saturday.
2. Disable a sub-processor (e.g. AiSensy) on the staging tenant.
3. Run through the playbook as if it were real.
4. Time how long each step takes.
5. Update this runbook with what you learned.
