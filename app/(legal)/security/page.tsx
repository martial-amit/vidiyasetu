export const metadata = {
  title: "Security",
  description: "How Vidiya Setu protects school + student data.",
};

export default function SecurityPage() {
  return (
    <>
      <h1>Security</h1>
      <p className="lead">
        Schools trust us with phones, photos, fees and exam scores of minors. This page lists
        what we actually do — concrete controls, not marketing.
      </p>

      <h2>Data residency</h2>
      <p>
        All data lives in Supabase (Postgres + Storage) in the AWS Mumbai (ap-south-1) region.
        No replication outside India. Hosting on Vercel is also pinned to the Mumbai region.
      </p>

      <h2>Encryption</h2>
      <ul>
        <li>TLS 1.3 in transit on every endpoint, HSTS-preloaded for 2 years</li>
        <li>AES-256 at rest (Supabase-managed, AWS KMS)</li>
        <li>Razorpay tokens for cards — we never store PAN, CVV, or expiry</li>
      </ul>

      <h2>Access control</h2>
      <ul>
        <li>Role-based access: SCHOOL_ADMIN, TEACHER, PARENT, STUDENT, SUPER_ADMIN</li>
        <li>Multi-tenant isolation enforced both in app code (<code>withTenant</code>) and at
          query time (Prisma extension auto-injects <code>schoolId</code> on every model)</li>
        <li>2FA via Clerk phone OTP on every sign-in</li>
        <li>Internal team access to production is gated by per-engineer SSO + audit log</li>
      </ul>

      <h2>Application hardening</h2>
      <ul>
        <li>Content-Security-Policy locking script-src + frame-src + connect-src</li>
        <li>X-Frame-Options DENY, X-Content-Type-Options nosniff, Referrer-Policy strict-origin</li>
        <li>Permissions-Policy — camera/mic/geo all disabled</li>
        <li>Rate limiting per policy: 5 sign-ins / 15min / IP, 3 demo bookings / hr / IP, 5 bulk imports / hr / school</li>
        <li>Input sanitization on all rich-text (notices, homework descriptions)</li>
        <li>File uploads — MIME whitelist (png/jpg/webp/svg/pdf), 5MB cap; antivirus scan integration is in our roadmap</li>
        <li>Razorpay webhook signature verification (HMAC-SHA256, timing-safe)</li>
      </ul>

      <h2>Audit log</h2>
      <p>
        Every sensitive action is recorded — fee collection, marks entry, student delete,
        settings changes — with actor, IP, timestamp and metadata. Audit log entries are
        write-once and retained for 1 year before archival.
      </p>

      <h2>Backups</h2>
      <ul>
        <li>Supabase automated daily snapshots, retained 30 days</li>
        <li>Point-in-time recovery to any second within the last 7 days</li>
        <li>Schools can export their full data as a ZIP from Settings → Data export at any time</li>
      </ul>

      <h2>Disclosure</h2>
      <p>
        Found a vulnerability? Email <a href="mailto:security@vidiyasetu.school">security@vidiyasetu.school</a> —
        we acknowledge within 24 hours, fix critical issues within 72 hours, and credit
        researchers in our public hall of fame (with consent).
      </p>

      <h2>Compliance roadmap</h2>
      <ul>
        <li>✅ DPDP Act 2023 compliant (<a href="/privacy">privacy policy</a>)</li>
        <li>✅ Razorpay PCI-DSS scope limited to their tokenization</li>
        <li>🟡 SOC 2 Type II — in progress, target Q3 2026</li>
        <li>🟡 ISO 27001 — under evaluation</li>
      </ul>
    </>
  );
}
