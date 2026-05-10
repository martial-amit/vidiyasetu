# Frequently asked questions

The 50 questions schools / parents / teachers actually ask. Mirror
this content into `/help` for in-app access.

## For school admins / principals

### Setup

**Q. How long does onboarding take?**
A. Typically 7–10 days from contract sign to full school go-live.
Day 1 is setup with you; Days 2–3 are data import; Days 4–5 are
training; Day 6 is a one-class pilot; Day 8 is full rollout.

**Q. Can we use Vidya Setu without internet?**
A. The teacher attendance flow works offline — marks are saved on
the phone and sync when connection returns. Other features (fees,
reports, notices) need internet because they involve payments,
WhatsApp, or PDFs.

**Q. Can we keep our existing Excel records?**
A. Yes. We provide a template; download it, paste your data, upload
it back. Re-import any time — duplicates are caught automatically.

**Q. Do you support our state board?**
A. Yes. We support 22 boards including CBSE, ICSE, IB, IGCSE, and
all major state boards (Punjab, Maharashtra, Tamil Nadu, Karnataka,
Andhra Pradesh, Telangana, West Bengal, Bihar, UP, Madhya Pradesh,
Rajasthan, Gujarat, Haryana, Jharkhand, Kerala, Odisha, Delhi).

**Q. We're a CBSE school. Do you support CGPA?**
A. Yes. We support percentage, CGPA (10-point), and letter-grade
schemes. Switch in `/dashboard/admin/settings`.

### Data + privacy

**Q. Where is our data stored?**
A. Indian region (Supabase Mumbai). Never leaves India. We are
DPDP Act 2023 compliant — see `/legal/privacy`.

**Q. Can we get a data export?**
A. Yes. Any time, at the push of a button from
`/dashboard/admin/settings → Export data`. You also get an
automatic export when you cancel.

**Q. Who can see our data?**
A. Only your school's users. We have multi-tenant isolation
enforced at the database layer — even if you knew another
school's URL, you couldn't read their data.

**Q. Can the Vidya Setu team see our data?**
A. Only if you grant impersonation access for a support session,
and only with a logged reason. Every session shows up in your
`/dashboard/admin/settings → Audit log`.

**Q. Do you sell our data?**
A. No. Never. See our privacy policy.

### Pricing + billing

**Q. How much does it cost?**
A. Pro is ₹15 per student per month (₹150/year per student with the
20% annual discount). Enterprise (with AI features, multi-campus,
custom integrations) is ₹25 per student per month. Free trial for
30 days.

**Q. Can we pause our subscription during summer break?**
A. Yes. Use the "Pause subscription" option in
`/dashboard/admin/settings`. You'll be billed only for active
months.

**Q. What if we want to cancel?**
A. Cancel any time. You retain read-only access for 7 days and
get a full data export. We keep your data for 90 more days in
case you change your mind, then delete permanently.

**Q. Do you have GST invoices?**
A. Yes. Every invoice is GST-compliant — CGST + SGST split for
intra-state, IGST for inter-state. Your CA gets a clean PDF.

**Q. Can we negotiate enterprise pricing?**
A. For schools > 1,000 students or school groups (5+ schools),
yes — write to billing@vidyasetu.school.

### Features

**Q. Does it integrate with Tally?**
A. Yes (Enterprise plan). We export accounting data in Tally JSON.

**Q. Can parents pay in instalments?**
A. Yes. Set up an instalment plan in the fee structure;
parents see the schedule and can pay each instalment separately.

**Q. We have a hostel. Does that work?**
A. Yes. Turn on the Hostel module in your settings (off by
default since most day schools don't need it).

**Q. Can we send parent messages in Hindi?**
A. Yes. Templates can be in English, Hindi-Roman, or full
Devanagari. Most schools mix — "Aapke ward Aarav ki haazri 95% hai"
reads more naturally than either pure language.

**Q. Does the WhatsApp bot work for parents who don't have the
app?**
A. The bot lives in WhatsApp itself — every parent who has WhatsApp
gets it for free. They send a message; the bot replies. Zero app
download.

**Q. Can teachers mark attendance from a basic phone?**
A. The mobile web app works on any Android 8+ or iOS 12+ phone.
Below that, we offer a SMS-based attendance fallback (Enterprise).

## For teachers

**Q. How do I mark a student late vs absent?**
A. On the attendance screen, tap a student's pill twice — first
tap toggles them to Absent, second tap to Late. Tap again to go
back to Present.

**Q. I marked attendance wrong. Can I fix it?**
A. Yes, until end of day. After that, ask the school admin to
reopen attendance — it's a one-tap operation.

**Q. The class teacher is on leave. Can a substitute mark
attendance?**
A. The class teacher can grant edit access from
`/dashboard/teacher/classes/{id}` for the day. Or the school
admin can do it directly.

**Q. How do I send a homework attachment?**
A. On `/dashboard/teacher/homework → New`, drag-drop the PDF /
image into the description box. Parents get the WhatsApp with the
attachment attached.

**Q. Can I see how many parents opened my notice?**
A. Yes. Each notice shows reads + a list of unread parents so you
can follow up.

**Q. I have a class of 60. Will the attendance screen lag?**
A. We've tested up to 200 students per class. Save time stays
under a second.

## For parents

**Q. Do I need to download an app?**
A. No. WhatsApp the school's number and reply with words like
"haazri", "fees", "homework". The bot replies instantly. Or sign
in to the web app at vidyasetu.school for the full view.

**Q. How do I pay fees?**
A. Three ways: tap the WhatsApp link, sign in and tap Pay, or
walk into school. All three give you a digital receipt.

**Q. I paid but no receipt arrived.**
A. Check WhatsApp first — the receipt usually arrives within 30
seconds. If not, the receipt is also visible in
`/dashboard/parent/fees → Payment history`. Still not visible?
WhatsApp the school office.

**Q. My child changed schools. How do I get our data?**
A. Ask your old school's admin for a data export — they have a
one-click button. You can hand the export to the new school if
they also use Vidya Setu, and the new school can import it
directly.

**Q. Can both parents see the data?**
A. Yes. Each parent gets their own login. Both see the same
information about the child.

**Q. I have 3 children in the school. Do I need 3 logins?**
A. No. One parent account, all 3 children listed. Switch between
them in the top bar.

**Q. The bot replies in English but I want Hindi.**
A. Reply with "Hindi" once and the bot remembers your preference.
You can also change it any time in settings.

**Q. Can I report a problem with my child's grade?**
A. Yes. On the result page, tap "Question this grade" — it sends
a private note to the class teacher.

**Q. Will my data be sold?**
A. No. We're DPDP Act compliant. See vidyasetu.school/legal/privacy.

## Troubleshooting

**Q. "Internet nahi hai" banner won't go away even though I have
internet.**
A. Refresh the page. The banner uses the browser's network status,
which sometimes takes 30s to update after Wi-Fi reconnects.

**Q. The page is slow on my phone.**
A. Toggle Lite Mode in the topbar (battery icon). It disables
heavy animations and large images. Works great on entry-level
phones.

**Q. The PDF receipt won't download.**
A. Some Indian browsers (UC Browser, older Samsung Internet) block
client-side PDF generation. Switch to Chrome or Firefox.

**Q. I'm getting "Session expired" repeatedly.**
A. Your phone's clock might be wrong. Sessions are time-stamped;
a clock that's > 5 min off rejects the token. Check Settings →
Date & time → Set automatically.

**Q. WhatsApp isn't receiving notifications.**
A. Check that you haven't blocked the school's number. The school
admin can confirm by sending a test message from their dashboard.

## Adding to this list

When the same question comes up twice in tickets / WhatsApp / demo
calls, add it here. Don't wait until it's the third time —
documentation tax compounds.
