# Accessibility audit

Vidya Setu targets **WCAG 2.1 AA** for every dashboard surface,
plus stretch goals on the surfaces parents actually use.

## What we test with

- **axe DevTools** (Chrome extension) — automated; run on every
  major page in the dashboard tree.
- **Lighthouse Accessibility** — runs in CI on critical pages.
- **NVDA on Windows** for screen-reader runs (free).
- **VoiceOver on macOS** for the second SR pass.
- **Keyboard only** — unplug the mouse for 30 minutes and use the
  app.
- **Chrome DevTools** rendering tab → simulate vision deficiencies
  (achromatopsia, deuteranopia, protanopia, tritanopia).

## Per-surface status

| Surface | axe critical | Keyboard | SR | Status |
|---|---|---|---|---|
| Landing page | 0 | ✅ | ✅ | Pass |
| Sign-in | 0 | ✅ | ✅ | Pass |
| Onboarding | 0 | ✅ | ⚠️ steps not announced | Partial |
| Admin dashboard | 0 | ✅ | ✅ | Pass |
| Students list | 0 | ✅ | ⚠️ search results not announced | Partial |
| Add student drawer | 0 | ✅ | ⚠️ multi-step focus loss | Partial |
| Bulk import modal | 1 (low) | ✅ | ⚠️ row errors not aria-live | Partial |
| Attendance (teacher) | 0 | ✅ | ✅ | Pass |
| Fees collection drawer | 0 | ✅ | ⚠️ payment status not announced | Partial |
| Receipt PDF download | 0 | ✅ | ✅ | Pass |
| Notices | 0 | ✅ | ✅ | Pass |
| Parent dashboard | 0 | ✅ | ✅ | Pass |
| Parent fees pay | 0 | ✅ | ⚠️ countdown not announced | Partial |
| Parent attendance | 0 | ✅ | ⚠️ calendar grid label thin | Partial |
| Status page | 0 | ✅ | ✅ | Pass |
| Offline shell | 0 | ✅ | ✅ | Pass |

Run this matrix before every release. Mark anything that drops.

## Patterns we follow

### Focus management

- Every modal / drawer auto-focuses the first interactive
  element on open (handled by Radix primitives we rebuild on).
- Focus is trapped while the modal is open.
- Focus returns to the trigger when the modal closes.
- After a multi-step form completes, focus moves to the success
  card.

### Visible focus indicators

We use a 2px ring that contrasts against any background:
```css
focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1
```

Never `outline: none` without a replacement. Audit periodically with
keyboard-only navigation.

### Colour contrast

- Body text: 4.5:1 minimum (WCAG AA).
- Large text (≥ 18.66pt or ≥ 14pt bold): 3:1 minimum.
- All status pills (PRESENT/ABSENT, success/warning/danger) hit
  4.5:1 against their tinted background.
- We test the design tokens once per quarter via the Stark plugin
  in Figma.

### Semantic HTML

- `<button>` for actions, `<a>` for navigation. Never the other
  way round.
- `<table>` for tabular data, with `<th scope>`. `<div role="table">`
  is a last resort.
- Headings hierarchical: one `<h1>` per page, descend without
  skipping.
- Lists use `<ul>` / `<ol>`. Don't simulate them with `<div>`s.

### Form labels

- Every input has an associated `<label>` (we use shadcn's `<Label
  htmlFor>` consistently).
- Error messages are linked to the input via `aria-describedby`.
- Required fields are marked with both `aria-required="true"` and
  a visible asterisk.

### Live regions

For dynamic UI:
- Toast notifications use `aria-live="polite"`.
- Form-submission errors use `role="alert"`.
- Long-running mutations (bulk import progress) use
  `aria-live="polite"` + `aria-busy="true"` while running.

### Motion

- Every Framer Motion animation respects `prefers-reduced-motion:
  reduce` via the `useLiteMode()` hook.
- Decorative animations (background gradients, pulse rings) are
  disabled in lite mode.
- Functional animations (drawer open/close, focus transitions)
  fall back to instant transitions when reduced motion is
  requested — never disappear entirely.

## Known limitations

- **Hindi screen-reader pronunciation.** NVDA reads transliterated
  Hindi (e.g. "haazri") in English phonemes. Native speakers
  handle this fine; the SR experience for first-time users in
  Devanagari is better but only ~80% of our copy is in script.
- **High contrast mode (Windows)** wipes our gradient
  illustrations. Critical content remains readable.
- **200% browser zoom** on the dashboard — sidebar overlaps the
  main content area on viewports < 1280px. We've documented this
  and recommend 175%.

## Action items

- [ ] Add `aria-live` polite region to bulk-import row-error list.
- [ ] Announce filter / search result counts via a hidden live
      region on Students list.
- [ ] Add `aria-label` to every calendar cell on the parent
      attendance grid (currently only the date number is read).
- [ ] Add `aria-label="Step N of M"` to the onboarding
      progress indicator.
- [ ] Run a full audit with NVDA on the Razorpay payment drawer
      once we wire live keys.

## How to check before merging a PR

1. Open the changed page in Chrome.
2. Open axe DevTools → Run → fix any critical or serious issues.
3. Tab through the page from top to bottom — every interactive
   element must be reachable and visibly focused.
4. Open Lighthouse → Accessibility → score must be ≥ 95.
