# Onboarding playbook

The 14-day arc that turns a "yes, we'll try it" into a school using
Vidya Setu daily. Run this for every school. Skipping steps causes
rollouts to stall in week 3.

## Pre-onboarding (Day -3 to 0)

**Goal:** the school arrives with everything you need, in the format
you need it.

Send this list the moment the contract is signed:

```text
Hi [Principal Name],

Welcome to Vidya Setu! To make your launch smooth, please share these
4 things by [Day 0 date]:

  1. School profile
     - Logo (PNG, 500px+ on the longest side)
     - Letterhead (for receipts + report cards)
     - GSTIN if applicable
     - School registration / UDISE code

  2. Class structure
     - List of classes (e.g. "Class 1-A, 1-B, 2-A, ...")
     - Subjects per class
     - Class teachers if assigned

  3. Student data (Excel or CSV — we'll send a template)
     - Required columns: First Name, Last Name, Class, Admission No,
       Father Name, Father Phone, Mother Name, Mother Phone
     - Optional: DOB, Blood Group, Address, Roll No

  4. Fee structure
     - List of fee heads (Tuition, Transport, Books, etc.)
     - Amount per class per term
     - Due dates

Reply "all set" when ready and we'll book your kickoff call.
```

- [ ] Excel template attached (use `/dashboard/admin/students` →
      "Bulk import" → "Download template" then strip seed rows).
- [ ] Subscription created in `/admin/schools/{id}` — Trial status,
      30-day window.
- [ ] Pre-onboarding checklist signed off.

## Day 1 — Setup (90-min Zoom call)

**Who:** the school admin / principal + you.

- [ ] Sign them up at `/sign-up` → confirm OTP arrives → onboarding
      flow auto-runs.
- [ ] Walk through the school profile form together (logo, address,
      GSTIN, primary phone, primary email).
- [ ] Set academic year (defaults to current Apr-Mar) + grading
      system (CBSE → CGPA; ICSE → percentage).
- [ ] Create classes. Don't import them — type 8-12 by hand
      together so the principal feels the form.
- [ ] Add subjects to each class (use the canonical list from
      `lib/india-context.ts`).
- [ ] Invite the accountant to a second admin seat.

End of Day 1: school sees their logo on a dashboard. That single
moment is what makes them believe.

## Day 2-3 — Data import

- [ ] Receive the populated Excel from school.
- [ ] Open `/dashboard/admin/students` → "Bulk import".
- [ ] Upload the Excel → review the flagged rows (admission-no
      duplicates, bad phones, unknown classes).
- [ ] Fix flagged rows in the sheet, re-upload.
- [ ] Repeat for teachers (`/dashboard/admin/teachers`).
- [ ] Create fee structures in `/dashboard/admin/fees/structure` →
      apply to classes.
- [ ] Sanity-check: pick a random class, confirm 100% of students
      imported with parents.

End of Day 3: 100% of student + teacher + fee data is live. Send the
principal a screenshot of the populated student list.

## Day 4 — Admin training (60 min, in person if possible)

**Who:** principal + accountant + you.

- [ ] Walk through the daily-rhythm flow:
  - Morning: dashboard glance, mark notices for today
  - Mid-morning: review attendance summary
  - Lunch: collect any cash fees, review payment failures
  - End of day: send the day's notice
- [ ] Show the fee-collection drawer end-to-end with a real
      student. Let the accountant do the second one.
- [ ] Walk through the principal dashboard 2.0.
- [ ] Set up auto-wishes (`/dashboard/admin/wishes`) — turn on the
      birthday + festival flags.
- [ ] Configure the WhatsApp templates if they want custom Hindi
      copy (defaults are fine for most schools).

## Day 5 — Teacher training (60 min, in groups of 5-8)

**Who:** all teaching staff + you.

The teacher training is **mobile-only**. Tell them in advance:
"bring your phones, no laptops needed."

- [ ] Each teacher signs in on their phone via OTP.
- [ ] Walk through marking attendance for their first class.
      Have them all do it together at the same time so you catch
      any rate-limit / load issues early.
- [ ] Show how to assign homework with an attachment.
- [ ] Show how to enter marks for the next exam.
- [ ] Skip everything else — they'll discover it.
- [ ] Hand out the laminated A5 quick-reference card
      (`docs/help/teacher-quick-reference.md`).

## Day 6 — Pilot run (one class, one full school day)

- [ ] Pick a small, friendly class (Class 5-A is usually fine).
- [ ] That class teacher marks attendance live.
- [ ] One absent parent gets a real WhatsApp.
- [ ] Confirm the parent received it (call them).
- [ ] Note any bugs the teacher hit. Fix or document.

The whole school is **not** using Vidya Setu yet. Just one class.
This is the dress rehearsal.

## Day 7 — Pilot review

- [ ] 30-min call with the principal. What worked? What didn't?
- [ ] Resolve any blockers.
- [ ] Decision: go live tomorrow or extend the pilot 1-2 days.

## Day 8 — Full school go-live

- [ ] Send a "Vidya Setu is live" notice to all parents from
      `/dashboard/admin/notices`.
- [ ] Brief the principal at start of day. Ask them to monitor
      `/dashboard/admin` for surprises.
- [ ] You're on standby on WhatsApp for the first 4 hours.
- [ ] By end of day, you should see ~30 classes' attendance marked.

## Day 9-13 — Settle-in support

- [ ] Daily 15-min check-in WhatsApp from you.
- [ ] Watch the school's `/admin/schools/{id}` health score.
- [ ] Resolve tickets within 4 hours.

## Day 14 — Health-check call

- [ ] Review the first-week stats: attendance coverage, fees
      collected, parent WhatsApp engagement, any errors.
- [ ] Demo any features they haven't discovered (Insights, AI
      Assistant — they often miss these).
- [ ] Hand off to Customer Success or schedule a Day 30 review.

## Day 30 — Quarterly review (next happens at Day 90)

- [ ] Review usage funnel: % teachers using attendance daily,
      % parents opening WhatsApp messages, fee collection vs
      previous month.
- [ ] Surface any at-risk students from the Insights module —
      principal often hasn't looked.
- [ ] Ask for a written testimonial.
- [ ] Schedule the renewal conversation 30 days before the trial /
      annual end.

## Common stalls and how to unblock

| Stall | Fix |
|---|---|
| Principal hasn't sent the Excel by Day 0. | Get on a call. Build it together over screen-share — it's faster than waiting. |
| Teachers aren't marking attendance after Day 8. | Visit the school in person if possible. Pair with the worst-adopting teacher for one class. |
| Parents aren't responding to WhatsApp. | Check the AiSensy delivery dashboard. Ask the principal to send a custom "we're using Vidya Setu now" notice — opens the channel. |
| Accountant resists the new fee flow. | Run an A/B day: morning on Vidya Setu, afternoon on the old system. They'll usually concede after seeing the receipt. |

## Materials to print before Day 1

- [ ] Quick-reference card for teachers (A5, laminated)
- [ ] Quick-reference card for the front office (A5)
- [ ] Vidya Setu launch poster for the staff room (A3)
- [ ] Parent welcome SMS / WhatsApp template (1 page)
