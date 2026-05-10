export const metadata = {
  title: "Service level agreement",
  description: "Vidiya Setu uptime commitments + service credits.",
};

export default function SlaPage() {
  return (
    <>
      <h1>Service level agreement</h1>
      <p className="lead">
        Vidiya Setu&apos;s availability commitments for paid schools, and the credits we issue
        when we miss them. Free trials and Starter plan are best-effort; this SLA applies to
        Pro and Enterprise.
      </p>
      <p className="text-xs text-muted-foreground">Last updated: 1 January 2026 · Version 1.0</p>

      <h2>Availability target</h2>
      <p>
        We commit to <strong>99.5% monthly uptime</strong> for the application{" "}
        (<code>app.vidiyasetu.school</code>) during Indian school hours (Mon-Sat, 7am-7pm IST).
        Outside school hours we still target 99% but service credits don&apos;t apply.
      </p>

      <h2>What counts as &quot;down&quot;</h2>
      <p>
        Vidiya Setu is &quot;down&quot; when admin, teacher, or parent users can&apos;t complete
        their core tasks (sign in, mark attendance, collect fees, view results) for more than
        5 consecutive minutes. Brief UI degradations or third-party outages (Razorpay,
        AiSensy) that don&apos;t prevent core tasks aren&apos;t counted.
      </p>

      <h2>Service credits</h2>
      <table>
        <thead>
          <tr><th>Monthly uptime</th><th>Credit (% of monthly fee)</th></tr>
        </thead>
        <tbody>
          <tr><td>&lt; 99.5%</td><td>10%</td></tr>
          <tr><td>&lt; 99.0%</td><td>25%</td></tr>
          <tr><td>&lt; 95.0%</td><td>50%</td></tr>
          <tr><td>&lt; 90.0%</td><td>100%</td></tr>
        </tbody>
      </table>
      <p>
        Credits apply to the next billing cycle and are not paid out as cash. Schools must
        request credits within 30 days of the incident.
      </p>

      <h2>Exclusions</h2>
      <ul>
        <li>Scheduled maintenance (notified 48 hours in advance, off-hours)</li>
        <li>Force majeure (e.g. AWS Mumbai region outage, Indian internet shutdown)</li>
        <li>Customer-caused issues (DNS misconfig, exhausting rate limits)</li>
      </ul>

      <h2>Status &amp; incidents</h2>
      <p>
        Live status at <a href="https://status.vidiyasetu.school">status.vidiyasetu.school</a>{" "}
        (subscribe for incident alerts). All major incidents get a public post-mortem within
        7 days.
      </p>

      <h2>Support response times</h2>
      <table>
        <thead>
          <tr><th>Severity</th><th>First response</th><th>Resolution target</th></tr>
        </thead>
        <tbody>
          <tr><td>P0 (down for everyone)</td><td>15 min</td><td>2 hours</td></tr>
          <tr><td>P1 (major feature broken)</td><td>1 hour</td><td>1 business day</td></tr>
          <tr><td>P2 (degraded but workaround)</td><td>4 hours</td><td>3 business days</td></tr>
          <tr><td>P3 (cosmetic / question)</td><td>1 business day</td><td>best effort</td></tr>
        </tbody>
      </table>
      <p>
        WhatsApp +91 12345 67890 for P0 / P1 — always answered by an actual engineer, not a
        chatbot.
      </p>
    </>
  );
}
