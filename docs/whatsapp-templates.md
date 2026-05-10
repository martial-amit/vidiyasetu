# WhatsApp templates · AiSensy submission guide

Vidiya Setu uses 10 message templates. Meta's WABA approval flow takes 24-48 hours and templates often come back with edits requested. This doc has every approved template body verbatim, plus backup variants if the original is rejected.

> **Process** Login to AiSensy → Templates → Create new → paste body verbatim → mark variables `{{1}}`, `{{2}}` etc. → category (Transactional/Alerts/Marketing) → submit. Approval lands in your dashboard email when Meta rules.

## Variable conventions

All templates use named placeholders in our codebase (`{{parentName}}`, `{{studentName}}`, etc.) — AiSensy converts these to numbered `{{1}}`, `{{2}}` per Meta's spec. Map order:

| Code variable        | Meta position |
| -------------------- | ------------- |
| parentName           | {{1}}         |
| studentName          | {{2}}         |
| date / dueDate       | {{3}}         |
| schoolName / amount  | {{4}}         |
| extra context        | {{5}}…        |

Keep the order consistent across templates so AiSensy auto-maps; mismatches cause messages to deliver with garbled text.

---

## 1. attendance_absent (alert)

```
Namaste {{1}} ji 🙏

Aapka beta/beti *{{2}}* aaj ({{3}}) school me absent thay/thi. Agar koi medical reason ho to kripya inform karein.

Dhanyavaad,
{{4}}
```

**Backup variant** (if rejected for "directive language"):

```
Namaste {{1}} ji,

{{2}} ki absence record kar li gayi hai aaj ({{3}}). Aapka feedback chahiye agar koi specific reason hai.

— {{4}}
```

## 2. fee_due (transactional)

```
Namaste {{1}} ji 🙏

{{2}} ki *₹{{3}}* ki fees {{4}} tak due hai. UPI/online pay karein:
{{5}}

Dhanyavaad
```

## 3. fee_paid_confirmation (transactional)

```
Shukriya {{1}} ji 🙏

Apki *₹{{3}}* ki payment receive ho gayi.
Receipt #{{4}}: {{5}}

Dhanyavaad
```

## 4. homework_new (alert)

```
📚 Aapke {{2}} ko *{{3}}* ka homework mila hai:

{{4}}

Due: {{5}}
```

## 5. exam_scheduled (alert)

```
📝 {{3}} schedule ho gaya hai.
{{2}} ke liye start: {{4}}

Timetable school app pe dekh sakte hain.
```

## 6. result_published (transactional)

```
🎉 Results out! {{2}} ne {{3}} me *{{4}}%* ({{5}}) score kiya.

Report card download karein Vidiya Setu app se.
```

## 7. notice_general (alert)

```
📢 *{{1}}*

{{2}}
```

## 8. payment_link (transactional)

```
Namaste {{1}} ji 🙏

{{2}} ki *₹{{3}}* fees pay karne ke liye click:
{{4}}

UPI / card / netbanking — sab options.
```

## 9. welcome_parent (transactional)

```
Namaste {{1}} ji 🙏

Swagat hai {{4}} parivaar me!
Aapka beta/beti {{2}} ka admission successful hai.

Attendance, fees, homework, results — sab WhatsApp pe milega. Vidiya Setu app me login karke aur details dekhein.
```

## 10. low_attendance_warning (alert)

```
⚠️ Dhyaan dein {{1}} ji.

{{2}} ki attendance is mahine *{{3}}%* hai — 75% se kam. Improvement zaroori hai.

Koi medical reason ho to please school se sampark karein.
```

---

## Common rejection reasons + fixes

| Reason given by Meta             | Fix                                                                    |
| -------------------------------- | ---------------------------------------------------------------------- |
| "Promotional language detected"  | Move to Marketing category, or remove emojis at start                  |
| "Variable count mismatch"        | Number of `{{n}}` in body must equal what you submit in the form       |
| "Missing context"                | Add a sender/school name in the message body so recipient knows source |
| "Generic placeholder text"       | Each variable must have a sensible default sample value                |
| "Hindi script + Latin script"    | OK for transactional; for marketing they'll often reject — split into separate templates |

## Fallback to SMS

If a WhatsApp template fails delivery 3 times, the queue processor (lib/whatsapp/index.ts → processQueue) is the right hook to fall back to SMS. Recommended provider for India: **MSG91** (DLT-registered, ₹0.20/SMS).

```ts
// lib/whatsapp/providers/msg91.ts (TODO)
export const Msg91Provider: SmsProvider = { … }
```

Wire by extending `lib/whatsapp/index.ts` to escalate from WhatsApp → SMS after `m.attempts >= 3`.

## Testing in dev

The `MockProvider` simulates AiSensy without a network call. To verify a template:

```bash
curl http://localhost:3000/api/cron/process-whatsapp
# then check the Communications log:
open http://localhost:3000/dashboard/admin/communications
```

Each demo message progresses SENT → DELIVERED → READ over a few seconds via `setTimeout` in the mock.
