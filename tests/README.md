# Tests

Three layers, each with a different purpose:

| Layer | Tool | When it runs | Location |
|---|---|---|---|
| Unit | Vitest | Every commit + on PR | `tests/unit/**/*.test.ts` |
| E2E (browser) | Playwright | On PR + nightly | `tests/e2e/**/*.spec.ts` |
| Load | k6 | Manually before launch + monthly | `tests/load/*.js` |

## Running locally

```bash
# Install everything (vitest, playwright, etc.)
pnpm install

# Unit tests
pnpm test                    # one-shot
pnpm test:watch              # rerun on change
pnpm test:coverage           # writes coverage/ folder

# E2E tests (need a running dev server)
pnpm dev                     # in another terminal
pnpm test:e2e                # headless
pnpm test:e2e:ui             # interactive Playwright UI

# Load tests (requires k6 installed locally — `brew install k6` / `choco install k6`)
pnpm load:attendance         # 60 simultaneous teachers marking
pnpm load:fees               # 500 simultaneous parents paying
pnpm load:bulk-import        # bulk-import-of-1000-students stress
```

## What each layer covers

**Unit (`tests/unit/`)**
Pure logic that can break silently and lose money / corrupt data:
- Indian formatters (currency, phone, dates, words, academic year)
- Attendance store (future-date guard, idempotent absent alerts, scoped writes)
- Fees store (overpayment guard, Razorpay webhook idempotency, receipt-no format)
- Mock store (admission-no uniqueness, phone normalisation, partial-success bulk import)
- Friendly error catalogue (mapping domain errors → user-readable toasts)
- Quotas + sliding-window rate limiter
- WhatsApp bot intent parser

**E2E (`tests/e2e/`)**
Full-browser journeys that exercise the React tree end-to-end:
- Admin: sign in → onboarding → add student → bulk import → fees → reports
- Teacher: sign in → mark attendance → assign homework → enter marks
- Parent: sign in → view attendance → pay fees → download receipt
- Error paths: wrong OTP, network failure mid-save, Razorpay decline, Excel with bad rows, unauthorised cross-school access

**Load (`tests/load/`)**
Capacity planning. Each script targets a real-world peak:
- Morning attendance rush (60 teachers, 9:15–9:30 AM)
- Fee deadline day (500 parents in the last hour)
- Bulk student import (1000 rows in one upload)

## CI

GitHub Actions runs lint + typecheck + Vitest on every PR (`.github/workflows/ci.yml`). Playwright runs in a separate workflow (`e2e.yml`) so the unit gate is fast. Load tests are manual only — they're for the launch dress rehearsal, not every commit.

## Adding a test

Put it in the layer that gives it the most leverage:
- New pure helper / domain rule → unit test (fast, deterministic)
- New screen / form interaction → E2E (catches integration bugs)
- New endpoint that schools will hammer → load test (catches scale bugs)

Each `tests/unit/*.test.ts` is independent — no shared state, no global fixtures. The mock stores reset on dev-server restart, so tests that mutate them do so on freshly-bootstrapped data.
