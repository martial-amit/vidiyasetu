export const metadata = {
  title: "Privacy policy",
  description: "How Vidiya Setu handles personal data — DPDP Act 2023 compliant.",
};

export default function PrivacyPage() {
  return (
    <>
      <h1>Privacy policy</h1>
      <p className="lead">
        Indian schools handle some of the most sensitive data in the country — names, phones,
        photos, attendance, exam scores of minors. Vidiya Setu is built with that responsibility
        in mind. This policy is compliant with the Digital Personal Data Protection Act, 2023.
      </p>
      <p className="text-xs text-muted-foreground">Last updated: 1 January 2026 · Version 1.3</p>

      <h2>1. Roles</h2>
      <ul>
        <li>
          <strong>The school is the Data Fiduciary</strong> — they decide what data to collect
          from students, parents and staff.
        </li>
        <li>
          <strong>Vidiya Setu is a Data Processor</strong> — we host and process data on the
          school&apos;s behalf, under a contract.
        </li>
      </ul>

      <h2>2. What we collect</h2>
      <table>
        <thead>
          <tr><th>Category</th><th>Examples</th></tr>
        </thead>
        <tbody>
          <tr><td>Identity</td><td>Name, gender, date of birth, photo, blood group</td></tr>
          <tr><td>Contact</td><td>Parent phone, email, address (for school records + WhatsApp)</td></tr>
          <tr><td>Academic</td><td>Class, attendance, marks, homework submissions</td></tr>
          <tr><td>Financial</td><td>Fee status, payment method, Razorpay transaction ids</td></tr>
          <tr><td>Technical</td><td>IP, browser, log timestamps (for security &amp; debugging)</td></tr>
        </tbody>
      </table>

      <h2>3. What we DON&apos;T collect</h2>
      <ul>
        <li>Health records beyond blood group (provided voluntarily)</li>
        <li>Biometrics, location tracking, or browsing behaviour outside Vidiya Setu</li>
        <li>Card details — Razorpay holds those, we never see them</li>
      </ul>

      <h2>4. Why we collect it</h2>
      <p>
        Solely to operate the school management software the school has subscribed to —
        attendance, fees, homework, results, communications. Period. No advertising, no
        profiling, no third-party data sharing.
      </p>

      <h2>5. Where it lives</h2>
      <p>
        Production data is stored in Supabase (Postgres) running in their Mumbai (ap-south-1)
        region. Photos and receipts are in Supabase Storage in the same region. We don&apos;t
        replicate to non-Indian regions.
      </p>

      <h2>6. Who we share with</h2>
      <ul>
        <li>
          <strong>WhatsApp delivery</strong> — AiSensy (BSP) processes parent phone numbers to
          deliver templated messages on the school&apos;s behalf.
        </li>
        <li>
          <strong>Payments</strong> — Razorpay processes card / UPI / netbanking transactions
          when parents pay.
        </li>
        <li>
          <strong>Hosting</strong> — Vercel runs the application; Supabase runs the database.
        </li>
      </ul>
      <p>
        We have data processing agreements with each. We never share student data with
        marketers, advertisers, or AI model trainers.
      </p>

      <h2>7. Your rights (DPDP)</h2>
      <p>Parents and adult students can:</p>
      <ul>
        <li>Ask the school to show what data we hold about them</li>
        <li>Ask the school to correct it</li>
        <li>Withdraw consent for non-essential processing (e.g. WhatsApp opt-out)</li>
        <li>Ask for it to be erased after the student leaves the school</li>
      </ul>
      <p>
        Submit requests to the school admin. If the school doesn&apos;t respond within 30 days,
        write to our DPO at <a href="mailto:dpo@vidiyasetu.school">dpo@vidiyasetu.school</a>.
      </p>

      <h2>8. Retention</h2>
      <p>
        While the school is on Vidiya Setu: as long as you say. After cancellation: 60 days for
        export, then hard-delete unless we&apos;re required by law (e.g. financial records under
        the IT Act for 7 years).
      </p>

      <h2>9. Security</h2>
      <p>
        Encryption in transit (TLS 1.3) and at rest, principle-of-least-privilege access,
        audit logs on all sensitive actions. See <a href="/security">/security</a> for the
        full posture.
      </p>

      <h2>10. Children</h2>
      <p>
        Vidiya Setu processes minors&apos; data only on the lawful basis that the school provides
        education to them. Parental consent is collected by the school, not by us directly.
      </p>

      <h2>11. Breach notification</h2>
      <p>
        If we ever experience a security breach affecting your school, we&apos;ll notify the
        admin within 72 hours per DPDP timelines, with a detailed report and remediation
        steps.
      </p>

      <h2>12. Contact</h2>
      <p>
        Data Protection Officer: <a href="mailto:dpo@vidiyasetu.school">dpo@vidiyasetu.school</a><br />
        Grievance Officer (per DPDP): listed on{" "}
        <a href="https://vidiyasetu.school/help">/help</a>.
      </p>
    </>
  );
}
