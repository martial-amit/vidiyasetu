# 20-minute demo walkthrough

The script we use when pitching to a school principal. Battle-tested over
50+ demos — covers what they actually want to see, in the order their
brain expects it.

> Run **`pnpm demo:reset`** before every demo so the school sees
> identical numbers to every prior demo. Trust depends on it.

## Before you start (5 min before the call)

- [ ] `pnpm demo:reset && pnpm dev` running on http://localhost:3000
- [ ] Mobile emulator open: Chrome DevTools, set to "Pixel 7"
- [ ] Browser zoom at 100%, no extensions visible
- [ ] WhatsApp Web open on a second screen (we'll demo a real send if asked)
- [ ] Walkthrough script (this doc) printed or on a tablet

## The 20-minute arc

```
 0:00–02:00  Open with the parent's pain          (2 min · empathy)
 02:00–05:00  Parent dashboard tour                (3 min · WhatsApp-easy)
 05:00–09:00  Teacher attendance flow              (4 min · the killer feature)
 09:00–13:00  Admin: fees + WhatsApp confirmation  (4 min · the money story)
 13:00–17:00  Principal dashboard 2.0              (4 min · the leadership story)
 17:00–19:00  AI Teacher Assistant + Insights      (2 min · the "wow" moment)
 19:00–20:00  Pricing + onboarding ask             (1 min · the close)
```

## 0:00 — Open with the parent's pain

> "Three things every parent in your school complains about: they
> don't know if their child reached school today, they have no idea
> how much fees are due, and they never see the report card on time.
> Today I'll show you how Vidya Setu fixes all three — without
> downloading any new app."

- [ ] Open WhatsApp on the projector. No app, no login. This is
      the entire point.
- [ ] Type "haazri" to a fake school number → bot replies in Hindi
      with the child's attendance for today.
- [ ] Type "fees" → bot replies with pending dues + a Pay link.

**Talking point:** "Most parents in tier-2/3 cities never download
school apps. We meet them where they already are."

## 2:00 — Parent dashboard tour

Open `/dashboard/parent` in mobile-Pixel-7 emulation.

- [ ] Show the 3 cards: Attendance %, Pending Fees, Today's Homework.
- [ ] Tap "Fees" → show the upcoming dues list.
- [ ] Tap "Pay now" → show the Razorpay drawer (don't actually pay
      — say "this would open Razorpay UPI; the receipt arrives on
      WhatsApp instantly").
- [ ] Open `/dashboard/parent/results` → show the report card
      download.
- [ ] Mention: "All of this also works through WhatsApp — they
      pick what they want."

**Talking point:** "Our average parent opens this once a week.
WhatsApp gets the daily traffic."

## 5:00 — Teacher attendance flow

This is the moment that closes most demos. The principal will tell
you their teachers spend 10–15 min on attendance every morning. We
do it in 30 seconds.

- [ ] Open `/dashboard/teacher/attendance` on mobile.
- [ ] Show the class list — 40 students rendered with photos.
- [ ] Default everyone Present, then tap 3 students to mark Absent.
- [ ] Hit Save. Show the "WhatsApp queued for 3 absent parents"
      confirmation.
- [ ] Open WhatsApp Web → show the actual message that gets sent
      (read it out loud — the personalised Hindi feels different
      from the generic "your ward was absent").

**Talking point:** "60-second class. Multiply by 30 classes ×
180 days. That's 90 hours of teacher time saved per year per
school."

## 9:00 — Admin: fees + WhatsApp confirmation

Switch to desktop view, sign in as admin.

- [ ] `/dashboard/admin/fees` — show the collection KPIs (today's
      collection, this month's collection, defaulters).
- [ ] Click "Collect fee" → walk through the drawer:
  - Pick a student
  - Pick the fee (show how partial payments work)
  - Method: Cash. Receipt no auto-generated (RC-2026-025xxx).
- [ ] Hit Collect. Receipt PDF previews. WhatsApp confirmation
      appears in the activity feed.
- [ ] Open the receipt → show: school logo, GST-compliant lines,
      amount in words ("Rupees Two Thousand Five Hundred Only"),
      QR code for verification.

**Talking point:** "Every receipt is GST-compliant out of the box.
Your CA will love this."

## 13:00 — Principal dashboard 2.0

`/dashboard/admin/principal`

- [ ] Show the celebrations card (today's birthdays, anniversaries,
      festivals — all auto-wished on WhatsApp at 7am).
- [ ] Show the four KPI cards (Students, Month collection,
      Defaulters, New admissions).
- [ ] Show the "Schools needing attention" list.
- [ ] Show the school-pulse widget (attendance, homework
      completion, fee collection trend, parent NPS).

**Talking point:** "Your morning briefing in 30 seconds. No more
pulling reports."

## 17:00 — AI Teacher Assistant + Insights

The "wow" moment. Most school management software doesn't have
this; the principal will pause.

- [ ] `/dashboard/teacher/ai` — pick "Lesson plan", fill in
      Class 8 Math · Linear Equations · 45 min. Generate.
      A markdown plan appears in 2 seconds with timing table,
      differentiation, homework. Read 2 lines aloud.
- [ ] Switch to "Report comment". Fill in Aarav · strong sports ·
      math needs focus · warm tone. Generate. 90-word remark
      appears.
- [ ] Pivot to `/dashboard/admin/insights` — show the Dropout
      Risk list with the SVG ring scores. Click one → student
      profile + WhatsApp parent button.

**Talking point:** "Every teacher saves an hour a day on lesson
prep + report cards. Every principal catches at-risk kids before
mid-term."

## 19:00 — Pricing + onboarding ask

> "Pro plan, ₹15 per student per month, paid annually. Free trial
> for 30 days, no card needed. Onboarding takes a week — Day 1 is
> setup, Day 2-3 we import your students from your existing
> Excel, Day 4-5 we train your teachers, Day 6 we go live with
> one class to test, Day 8 full school."

Close with: **"Want to set up the trial today, while we're still
on this call?"**

If yes — open `/admissions/sunrise-pune` (or the equivalent for
their state) and walk through the public form together.

## Things that always come up

| Question | Answer |
|---|---|
| "What if internet goes down?" | Show the offline banner; explain attendance queues locally and syncs on reconnect. |
| "Hindi me bhi hai?" | Show the language switcher in the topbar. Hindi + Punjabi today; Marathi/Tamil/Telugu/Bengali/Gujarati on the way. |
| "Data sirf India me hai?" | Yes — Supabase Mumbai region. We have DPDP Act compliance docs. Point to `/legal/privacy`. |
| "Tally integration?" | "Yes, on the Enterprise plan — we export accounting data in Tally JSON." |
| "What about hostel?" | If they have boarding, flip the `hostel` flag on their tenant; show the rooms grid. |

## Don't do these on a demo

- Don't open the super-admin (`/admin`) — that's our internal ops view.
- Don't show the empty states — the demo data is there for a reason.
- Don't try to demo the WhatsApp bot live unless AISENSY is configured;
  the simulator works fine on a stage.
- Don't read every feature in the sidebar. Show 5; mention 2 more
  ("we also have transport, library, ID cards"); let them ask.

## After the call

- [ ] Note the questions you got that aren't covered above —
      add to this doc.
- [ ] Update the FAQ if the same question comes up twice.
- [ ] If they signed up: open the onboarding playbook
      (`docs/onboarding-playbook.md`) and start Day 0.
