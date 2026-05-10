export const metadata = {
  title: "Terms of service",
  description: "Vidiya Setu Technologies Pvt Ltd — terms governing use of vidiyasetu.school.",
};

export default function TermsPage() {
  return (
    <>
      <h1>Terms of service</h1>
      <p className="lead">
        These terms govern your school&apos;s use of Vidiya Setu (vidiyasetu.school). They&apos;re written
        in plain English — no clever lawyering. By creating an account you agree to them.
      </p>
      <p className="text-xs text-muted-foreground">Last updated: 1 January 2026 · Version 1.2</p>

      <h2>1. Who we are</h2>
      <p>
        Vidiya Setu is operated by Vidiya Setu Technologies Private Limited (&quot;Vidiya Setu&quot;,
        &quot;we&quot;), a company incorporated in India with CIN U72900XX2025PTCXXXXXX,
        registered at Pune, Maharashtra. Reach us at{" "}
        <a href="mailto:hello@vidiyasetu.school">hello@vidiyasetu.school</a> or our WhatsApp support
        number listed on the <a href="/help">Help page</a>.
      </p>

      <h2>2. Your account</h2>
      <ul>
        <li>You must be authorised by the school to create and operate the account.</li>
        <li>
          You&apos;re responsible for keeping your phone, OTP and password safe. We&apos;ll never
          ask for them.
        </li>
        <li>
          If we detect unauthorised use, we may temporarily suspend the account and contact
          the registered school admin.
        </li>
      </ul>

      <h2>3. Acceptable use</h2>
      <p>Don&apos;t use Vidiya Setu to:</p>
      <ul>
        <li>send spam, phishing or any unsolicited bulk messages</li>
        <li>upload illegal, infringing, or sexually explicit content</li>
        <li>scrape, reverse engineer, or attempt to circumvent rate limits</li>
        <li>impersonate another person or school</li>
      </ul>
      <p>We may suspend accounts that breach these. We&apos;ll tell you why before we do.</p>

      <h2>4. Subscription &amp; payments</h2>
      <p>
        Vidiya Setu pricing is per-student per-month (₹15 Starter, ₹25 Pro, custom Enterprise).
        Each new school gets the first 3 months free, no card required. After the trial ends
        you&apos;ll be billed monthly via Razorpay; you can cancel any time. See{" "}
        <a href="/refund">refund policy</a> for refund mechanics.
      </p>

      <h2>5. Your data &amp; ownership</h2>
      <p>
        <strong>Your school owns its data.</strong> We process it on your behalf to provide
        the service. You can export everything as a ZIP via Settings → Data export at any
        time. We don&apos;t sell, rent or use your data to train third-party AI models.
      </p>
      <p>
        Privacy details are in our <a href="/privacy">privacy policy</a> (DPDP Act 2023
        compliant).
      </p>

      <h2>6. Service availability</h2>
      <p>
        We aim for the uptime targets set out in our <a href="/sla">SLA</a>. We schedule
        maintenance windows during low-usage Indian school hours and notify admins 48 hours
        in advance.
      </p>

      <h2>7. Liability</h2>
      <p>
        To the extent permitted by law, our total liability is capped at the fees you paid
        in the preceding 12 months. We&apos;re not liable for indirect or consequential losses,
        loss of goodwill, or third-party WhatsApp / Razorpay outages.
      </p>

      <h2>8. Termination</h2>
      <p>
        Either party can terminate with 30 days&apos; notice. On termination you have 60 days
        to export your data; after that we hard-delete unless retention is required by law.
      </p>

      <h2>9. Changes</h2>
      <p>
        We&apos;ll email school admins 30 days before any material change to these terms.
        Minor edits (typos, clarifications) we ship without notice.
      </p>

      <h2>10. Governing law</h2>
      <p>
        These terms are governed by Indian law. Disputes go to the courts of Pune,
        Maharashtra.
      </p>

      <p className="mt-12 text-sm text-muted-foreground">
        Questions? <a href="mailto:legal@vidiyasetu.school">legal@vidiyasetu.school</a> — actual
        humans, not a bot.
      </p>
    </>
  );
}
