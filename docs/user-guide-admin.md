# Vidiya Setu · Admin user guide

> **For school principals + office admins** · 5-minute read · Hindi + English

## Pehla din: setup checklist

1. **Sign up** — phone OTP se login karein
2. **Onboarding** — 4 steps me school details (naam, type, board, city, contact, logo, color)
3. **Add classes** — har class ko apna section + subjects assign karein
4. **Add teachers** — phone OTP se invite. Teacher ko apna login mil jayega
5. **Add students** — Excel se bulk import (200 students 1 minute me)
6. **Fee structure** — tuition + transport + annual setup karein, classes me apply
7. **First WhatsApp blast** — welcome message bhejna prove karta hai sab connected hai

> **Sales tip** — first 3 months free hain. Trial me kuch bhi try karein.

---

## Daily workflow

| Kaam                       | Where                                          | Time      |
| -------------------------- | ---------------------------------------------- | --------- |
| Today's snapshot           | `/dashboard/admin`                             | 10 sec    |
| Collect cash fees          | `/dashboard/admin/fees/collection`             | 30 sec/student |
| Send urgent notice         | `/dashboard/admin/notices`                     | 1 min     |
| Check fee defaulters       | `/dashboard/admin/fees/reports` → Defaulters   | 30 sec    |
| Reply to parent on WA      | Help button → WhatsApp                         | 30 sec    |

## Weekly workflow

- **Monday**: review last week's attendance trend (`/dashboard/admin/attendance`)
- **Thursday**: send fee reminder broadcast (`Communications → Send Broadcast → fee_due`)
- **Friday**: PTM scheduling notice
- **Sunday**: monthly close — collection summary, defaulter list to accountant

## Monthly workflow

- 1st: Generate fee structures for next quarter, apply to students
- 5th: Daily reminders auto-send via `/api/cron/send-fee-reminders`
- 25th: Collect remaining cash fees, mark partial payments
- Last day: Export Excel ledger from Settings → Data export

---

## Admin features at a glance

### Students
- Add: 3-step drawer (basic → academic → parents)
- Bulk: drag-drop Excel, error highlighting on rejected rows
- Profile: 5 tabs (Overview, Attendance, Fees, Academics, Documents)
- Delete: 5-second toast undo before commitment

### Classes
- Bento card grid grouped by frequency
- Apply structure → bulk-creates payment rows for entire class

### Teachers
- Add via phone OTP invite
- Subject + class assignment via MultiSelect

### Attendance
- 3 tabs: Overview (animated %), Reports, Calendar
- "Not yet marked" alert with one-tap teacher reminder
- Low-attendance flag (<75%) with WhatsApp warning button

### Fees
- 3 tabs: Collection, Structure, Reports
- 5 payment methods (Cash, UPI, Card, Razorpay, Cheque)
- Branded PDF receipt auto-downloads
- Report includes class-wise % bars + 0/30/60/90+ aging bars

### Communications
- 4 tabs: Send Broadcast, Message Log, Templates, Settings
- Auto-trigger toggles (10 templates) + quiet hours (default 22:00 → 07:00)
- Real-time message status (QUEUED → SENT → DELIVERED → READ)

### Settings
- 7 sections: Profile, Academic year, Users, Notifications, Subscription, Data export, Danger zone
- Export full school data as Excel/CSV/ZIP

---

## Keyboard shortcuts

| Key             | Action                                |
| --------------- | ------------------------------------- |
| `⌘K` / `Ctrl+K` | Command palette (jump anywhere)       |
| `/`             | Focus search on Students page         |
| `J` / `K`       | Navigate down/up Students list        |
| `Enter`         | Open selected student profile         |
| `Shift+N`       | Add new student                       |

---

## Troubleshooting

**Q. WhatsApp messages not delivering?**
A. Check `Communications → Message Log`. Status FAILED means AiSensy rejected — usually a template approval issue. WhatsApp `Help` button to ping us; we re-submit within an hour.

**Q. Razorpay payment came but receipt not generated?**
A. Webhook signature might have failed. Check `/api/health` and Razorpay dashboard webhook log. We can manually mark paid from `Fees → Collection → Cash`.

**Q. Forgot which class a student is in?**
A. Cmd+K, type student name, click — opens profile.

**Q. Need to reset a teacher's password?**
A. Settings → Users → Re-invite. New OTP goes to their phone.

---

## Getting more help

- `/help` page has FAQ + 6 video tutorials
- WhatsApp +91 12345 67890 — actual engineer answers
- Email `support@vidiyasetu.school` for non-urgent
- For data / privacy questions: `dpo@vidiyasetu.school`
