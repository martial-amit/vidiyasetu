# Vidya Setu — operational docs

Index of every operational document. Bookmark this page; pin in
Slack.

## Daily operations

| Doc | When to read it |
|---|---|
| [demo-walkthrough.md](demo-walkthrough.md) | Before every sales demo |
| [onboarding-playbook.md](onboarding-playbook.md) | Day 0 of every new school |
| [incident-response.md](incident-response.md) | When something breaks |
| [monitoring-and-alerts.md](monitoring-and-alerts.md) | Setting up / tuning alerts |
| [faqs.md](faqs.md) | Mirror to `/help` in-app |

## Pre-launch

| Doc | When to read it |
|---|---|
| [launch-checklist.md](launch-checklist.md) | Before flipping production live |
| [security-review.md](security-review.md) | Annually + before any pen-test |
| [accessibility-audit.md](accessibility-audit.md) | Before every release |
| [performance-baselines.md](performance-baselines.md) | Before merging perf-affecting code |

## User guides (mirror to /help)

| Audience | File |
|---|---|
| Admins | [user-guide-admin.md](user-guide-admin.md) |
| Teachers | [user-guide-teacher.md](user-guide-teacher.md) |
| Parents | [user-guide-parent.md](user-guide-parent.md) |
| WhatsApp templates | [whatsapp-templates.md](whatsapp-templates.md) |

## Adding a doc here

1. Write it as a Markdown file in `docs/`.
2. Add the row to the table above.
3. If it's user-facing, also link from `/help`.
4. If it's ops-facing, link from your Slack ops-channel pin.

Stale docs are worse than missing docs. If you read something here
and the world has moved on, update it in the same PR — don't file
a "fix doc" ticket.
