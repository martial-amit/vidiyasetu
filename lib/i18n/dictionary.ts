/**
 * Vidiya Setu i18n dictionary. Lightweight registry approach: add a key
 * here, get it via the useT() hook anywhere in the tree.
 *
 * Why not next-intl yet:
 *   - next-intl is great but a full integration touches every page
 *     plus the app layout. We ship a working subset (~50 high-traffic
 *     strings) for English + Hindi + Punjabi today, and migrate to
 *     next-intl when we add Marathi / Tamil / Telugu / Bengali /
 *     Gujarati at a full launch.
 *   - The hook + dictionary shape here is intentionally close to the
 *     useTranslations() API so the migration is mechanical.
 *
 * Translation rules (per CLAUDE.md, refined with team):
 *   - Educational terms in English are OK in Hindi/Punjabi too —
 *     "Attendance" reads more naturally than "उपस्थिति" in chat.
 *   - Numbers, currency, dates: format with india-format helpers, not
 *     translated.
 *   - Punjabi uses Gurmukhi script (ਪੰਜਾਬੀ).
 *   - Future: Devanagari Marathi, Tamil, Telugu, Bengali, Gujarati,
 *     RTL Urdu — placeholder slots reserved.
 */

export type Locale = "en" | "hi" | "pa" | "mr" | "ta" | "te" | "bn" | "gu" | "ur";

export const SUPPORTED_LOCALES: { code: Locale; label: string; nativeLabel: string; flag: string; rtl?: boolean; ready: boolean }[] = [
  { code: "en", label: "English", nativeLabel: "English", flag: "🇬🇧", ready: true },
  { code: "hi", label: "Hindi", nativeLabel: "हिंदी", flag: "🇮🇳", ready: true },
  { code: "pa", label: "Punjabi", nativeLabel: "ਪੰਜਾਬੀ", flag: "🇮🇳", ready: true },
  { code: "mr", label: "Marathi", nativeLabel: "मराठी", flag: "🇮🇳", ready: false },
  { code: "ta", label: "Tamil", nativeLabel: "தமிழ்", flag: "🇮🇳", ready: false },
  { code: "te", label: "Telugu", nativeLabel: "తెలుగు", flag: "🇮🇳", ready: false },
  { code: "bn", label: "Bengali", nativeLabel: "বাংলা", flag: "🇮🇳", ready: false },
  { code: "gu", label: "Gujarati", nativeLabel: "ગુજરાતી", flag: "🇮🇳", ready: false },
  { code: "ur", label: "Urdu", nativeLabel: "اردو", flag: "🇮🇳", rtl: true, ready: false },
];

export const DEFAULT_LOCALE: Locale = "en";

/**
 * The translation table. Add a key with English first, then Hindi,
 * then Punjabi. Other locales fall back to English.
 *
 * Naming: "namespace.subkey" — keep namespaces flat (auth, common,
 * attendance, fees, etc.). Avoid deep nesting.
 */
export const MESSAGES = {
  // ------------- common ----------------
  "common.save": { en: "Save", hi: "Save karein", pa: "ਸੇਵ ਕਰੋ" },
  "common.cancel": { en: "Cancel", hi: "Rehne dijiye", pa: "ਰਹਿਣ ਦਿਓ" },
  "common.confirm": { en: "Confirm", hi: "Pakka", pa: "ਪੱਕਾ" },
  "common.delete": { en: "Delete", hi: "Mitayen", pa: "ਮਿਟਾਓ" },
  "common.edit": { en: "Edit", hi: "Edit karein", pa: "ਐਡਿਟ ਕਰੋ" },
  "common.search": { en: "Search", hi: "Khojiye", pa: "ਖੋਜੋ" },
  "common.loading": { en: "Loading...", hi: "Load ho raha hai...", pa: "ਲੋਡ ਹੋ ਰਿਹਾ..." },
  "common.retry": { en: "Try again", hi: "Dobara try karein", pa: "ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ" },
  "common.success": { en: "Done!", hi: "Ho gaya!", pa: "ਹੋ ਗਿਆ!" },
  "common.something_wrong": { en: "Something went wrong", hi: "Kuch galat ho gaya", pa: "ਕੁਝ ਗਲਤ ਹੋ ਗਿਆ" },
  "common.required": { en: "Required", hi: "Zaroori", pa: "ਜ਼ਰੂਰੀ" },
  "common.optional": { en: "Optional", hi: "Optional", pa: "ਚਾਹੇ ਤਾਂ" },
  "common.today": { en: "Today", hi: "Aaj", pa: "ਅੱਜ" },
  "common.yesterday": { en: "Yesterday", hi: "Kal", pa: "ਕੱਲ੍ਹ" },
  "common.tomorrow": { en: "Tomorrow", hi: "Aane wala kal", pa: "ਆਉਣ ਵਾਲਾ ਕੱਲ੍ਹ" },
  "common.print": { en: "Print", hi: "Print karein", pa: "ਪ੍ਰਿੰਟ ਕਰੋ" },
  "common.download": { en: "Download", hi: "Download karein", pa: "ਡਾਊਨਲੋਡ ਕਰੋ" },
  "common.share": { en: "Share", hi: "Share karein", pa: "ਸ਼ੇਅਰ ਕਰੋ" },
  "common.close": { en: "Close", hi: "Band karein", pa: "ਬੰਦ ਕਰੋ" },
  "common.back": { en: "Back", hi: "Vapas", pa: "ਵਾਪਸ" },
  "common.continue": { en: "Continue", hi: "Aage badhein", pa: "ਅੱਗੇ ਵਧੋ" },

  // ------------- nav -------------------
  "nav.dashboard": { en: "Dashboard", hi: "Dashboard", pa: "ਡੈਸ਼ਬੋਰਡ" },
  "nav.students": { en: "Students", hi: "Vidyarthi", pa: "ਵਿਦਿਆਰਥੀ" },
  "nav.teachers": { en: "Teachers", hi: "Shikshak", pa: "ਅਧਿਆਪਕ" },
  "nav.classes": { en: "Classes", hi: "Classes", pa: "ਕਲਾਸਾਂ" },
  "nav.attendance": { en: "Attendance", hi: "Haazri", pa: "ਹਾਜ਼ਰੀ" },
  "nav.fees": { en: "Fees", hi: "Fees", pa: "ਫੀਸ" },
  "nav.homework": { en: "Homework", hi: "Grih kary", pa: "ਘਰ ਦਾ ਕੰਮ" },
  "nav.exams": { en: "Exams & Results", hi: "Exam aur Results", pa: "ਪ੍ਰੀਖਿਆ ਅਤੇ ਨਤੀਜੇ" },
  "nav.notices": { en: "Notices", hi: "Soochna", pa: "ਸੂਚਨਾ" },
  "nav.events": { en: "Events", hi: "Events", pa: "ਸਮਾਗਮ" },
  "nav.timetable": { en: "Timetable", hi: "Time-table", pa: "ਸਮਾਂ-ਸਾਰਣੀ" },
  "nav.transport": { en: "Transport", hi: "Bus / Transport", pa: "ਬੱਸ / ਟਰਾਂਸਪੋਰਟ" },
  "nav.library": { en: "Library", hi: "Pustakalaya", pa: "ਲਾਇਬ੍ਰੇਰੀ" },
  "nav.settings": { en: "Settings", hi: "Settings", pa: "ਸੈਟਿੰਗ" },
  "nav.signout": { en: "Sign out", hi: "Sign out", pa: "ਸਾਈਨ ਆਊਟ" },

  // ------------- auth ------------------
  "auth.signin_title": { en: "Welcome back", hi: "Wapas swagat hai", pa: "ਵਾਪਸ ਜੀ ਆਇਆਂ ਨੂੰ" },
  "auth.signin_subtitle": {
    en: "Sign in to continue managing your school.",
    hi: "School manage karne ke liye sign in karein.",
    pa: "ਸਕੂਲ ਚਲਾਉਣ ਲਈ ਸਾਈਨ ਇਨ ਕਰੋ।",
  },
  "auth.email": { en: "Email", hi: "Email", pa: "ਈਮੇਲ" },
  "auth.password": { en: "Password", hi: "Password", pa: "ਪਾਸਵਰਡ" },
  "auth.forgot_password": { en: "Forgot password?", hi: "Password bhool gaye?", pa: "ਪਾਸਵਰਡ ਭੁੱਲ ਗਏ?" },
  "auth.signin_cta": { en: "Sign in", hi: "Sign in karein", pa: "ਸਾਈਨ ਇਨ ਕਰੋ" },
  "auth.signup_link": { en: "New school? Get started", hi: "Naya school? Yahan se shuru karein", pa: "ਨਵਾਂ ਸਕੂਲ? ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ" },

  // ------------- onboarding ------------
  "onboarding.welcome": {
    en: "Welcome to Vidiya Setu 👋",
    hi: "Vidiya Setu me swagat hai 👋",
    pa: "ਸਾਰਥੀ ਵਿੱਚ ਜੀ ਆਇਆਂ ਨੂੰ 👋",
  },
  "onboarding.school_name_label": {
    en: "School name",
    hi: "School ka naam",
    pa: "ਸਕੂਲ ਦਾ ਨਾਮ",
  },
  "onboarding.school_name_help": {
    en: "How parents and students will see your school.",
    hi: "Parents aur students ko aapka school is naam se dikhega.",
    pa: "ਮਾਪਿਆਂ ਅਤੇ ਵਿਦਿਆਰਥੀਆਂ ਨੂੰ ਇਹ ਨਾਮ ਦਿਖੇਗਾ।",
  },

  // ------------- attendance ------------
  "attendance.title": { en: "Attendance", hi: "Haazri", pa: "ਹਾਜ਼ਰੀ" },
  "attendance.mark_present": { en: "Present", hi: "Haazir", pa: "ਹਾਜ਼ਰ" },
  "attendance.mark_absent": { en: "Absent", hi: "Gair-haazir", pa: "ਗੈਰ-ਹਾਜ਼ਰ" },
  "attendance.mark_late": { en: "Late", hi: "Late", pa: "ਲੇਟ" },
  "attendance.save": { en: "Save attendance", hi: "Haazri save karein", pa: "ਹਾਜ਼ਰੀ ਸੇਵ ਕਰੋ" },
  "attendance.saved_count": {
    en: "{{count}} students marked",
    hi: "{{count}} students ki haazri lag gayi",
    pa: "{{count}} ਵਿਦਿਆਰਥੀਆਂ ਦੀ ਹਾਜ਼ਰੀ ਲੱਗੀ",
  },
  "attendance.future_date_blocked": {
    en: "Cannot mark attendance for a future date.",
    hi: "Future date ke liye haazri nahi le sakte.",
    pa: "ਆਉਣ ਵਾਲੀ ਤਾਰੀਖ ਲਈ ਹਾਜ਼ਰੀ ਨਹੀਂ ਲਾ ਸਕਦੇ।",
  },
  "attendance.no_students": {
    en: "No students in this class yet",
    hi: "Is class me abhi koi student nahi hai",
    pa: "ਇਸ ਕਲਾਸ ਵਿੱਚ ਹਾਲੇ ਕੋਈ ਵਿਦਿਆਰਥੀ ਨਹੀਂ ਹੈ",
  },
  "attendance.no_students_desc": {
    en: "Add students first, then mark attendance.",
    hi: "Pehle students add karein, fir haazri lein.",
    pa: "ਪਹਿਲਾਂ ਵਿਦਿਆਰਥੀ ਜੋੜੋ, ਫਿਰ ਹਾਜ਼ਰੀ ਲਾਓ।",
  },

  // ------------- fees ------------------
  "fees.title": { en: "Fees", hi: "Fees", pa: "ਫੀਸ" },
  "fees.collect": { en: "Collect fee", hi: "Fee collect karein", pa: "ਫੀਸ ਇਕੱਠੀ ਕਰੋ" },
  "fees.amount_due": { en: "Amount due", hi: "Bakaaya", pa: "ਬਾਕੀ" },
  "fees.amount_received": { en: "Amount received", hi: "Mile paise", pa: "ਮਿਲੇ ਪੈਸੇ" },
  "fees.payment_method": { en: "Payment method", hi: "Kaise pay kiya", pa: "ਕਿਵੇਂ ਪੇਅ ਕੀਤਾ" },
  "fees.cash": { en: "Cash", hi: "Cash", pa: "ਨਕਦ" },
  "fees.upi": { en: "UPI", hi: "UPI", pa: "UPI" },
  "fees.cheque": { en: "Cheque", hi: "Cheque", pa: "ਚੈੱਕ" },
  "fees.card": { en: "Card", hi: "Card", pa: "ਕਾਰਡ" },
  "fees.online": { en: "Online (Razorpay)", hi: "Online (Razorpay)", pa: "ਆਨਲਾਈਨ (Razorpay)" },
  "fees.receipt": { en: "Receipt", hi: "Rasid", pa: "ਰਸੀਦ" },
  "fees.send_whatsapp": {
    en: "Send receipt on WhatsApp",
    hi: "Rasid WhatsApp pe bhejein",
    pa: "ਰਸੀਦ WhatsApp ਤੇ ਭੇਜੋ",
  },
  "fees.no_dues": {
    en: "All fees are cleared 🎉",
    hi: "Saari fees clear hai 🎉",
    pa: "ਸਾਰੀਆਂ ਫੀਸਾਂ ਕਲੀਅਰ ਹਨ 🎉",
  },

  // ------------- toasts (errors / network) -----
  "toast.network_offline": {
    en: "No internet — your changes are saved locally.",
    hi: "Internet nahi hai — aapke changes phone me save ho gaye.",
    pa: "ਇੰਟਰਨੈੱਟ ਨਹੀਂ ਹੈ — ਤੁਹਾਡੇ ਬਦਲਾਅ ਫੋਨ ਵਿੱਚ ਸੇਵ ਹੋ ਗਏ।",
  },
  "toast.network_back": {
    en: "Back online — syncing your changes...",
    hi: "Internet aa gaya — sync ho raha hai...",
    pa: "ਇੰਟਰਨੈੱਟ ਆ ਗਿਆ — ਸਿੰਕ ਹੋ ਰਿਹਾ ਹੈ...",
  },
  "toast.sync_complete": {
    en: "All changes synced",
    hi: "Sab changes sync ho gaye",
    pa: "ਸਾਰੇ ਬਦਲਾਅ ਸਿੰਕ ਹੋ ਗਏ",
  },
} as const;

export type MessageKey = keyof typeof MESSAGES;

/**
 * Resolve a message for a locale, falling back to English if the
 * locale is unsupported or the translation is missing. Variable
 * interpolation: "{{name}}" placeholders are replaced from the
 * `vars` object.
 */
export function translate(key: MessageKey, locale: Locale, vars?: Record<string, string | number>): string {
  const entry = MESSAGES[key] as Record<string, string> | undefined;
  if (!entry) return key; // surface the missing key in dev
  let raw = entry[locale] ?? entry.en ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      raw = raw.replaceAll(`{{${k}}}`, String(v));
    }
  }
  return raw;
}
