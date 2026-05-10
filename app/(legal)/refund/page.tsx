export const metadata = {
  title: "Refund & cancellation policy",
  description: "Refund mechanics for Vidiya Setu school subscriptions and parent fee payments.",
};

export default function RefundPage() {
  return (
    <>
      <h1>Refund &amp; cancellation policy</h1>
      <p className="lead">
        We have two distinct flows: schools paying for Vidiya Setu, and parents paying school fees
        through Vidiya Setu. Refund mechanics are different — read the right section.
      </p>
      <p className="text-xs text-muted-foreground">Last updated: 1 January 2026 · Version 1.1</p>

      <h2>For schools subscribing to Vidiya Setu</h2>

      <h3>Trial</h3>
      <p>
        First 3 months are free. No card collected. The trial doesn&apos;t auto-convert — we
        ask before charging.
      </p>

      <h3>Cancellation</h3>
      <p>
        Cancel any time from Settings → Subscription, or by emailing{" "}
        <a href="mailto:billing@vidiyasetu.school">billing@vidiyasetu.school</a>. We won&apos;t bill
        you again from the next cycle.
      </p>

      <h3>Refund window</h3>
      <ul>
        <li>
          Pro rata refunds for the unused portion of a paid month if you cancel and request
          a refund within 7 days of payment.
        </li>
        <li>
          No refunds beyond 7 days from the payment date — we hold to that strictly.
        </li>
        <li>
          For Enterprise contracts, refund mechanics are governed by the signed MSA.
        </li>
      </ul>

      <h2>For parents paying school fees</h2>
      <p>
        Vidiya Setu facilitates collection on the school&apos;s behalf — we don&apos;t hold the
        money. Refund decisions belong to the school. Reach out to your school&apos;s admin
        first.
      </p>
      <ul>
        <li>
          If a payment failed but money was deducted, Razorpay typically auto-reverses within
          5-7 working days. Email <a href="mailto:support@vidiyasetu.school">support@vidiyasetu.school</a>{" "}
          if it doesn&apos;t.
        </li>
        <li>
          For approved refunds, the school initiates from Vidiya Setu → the funds return to the
          parent&apos;s original payment method via Razorpay within 5-7 working days.
        </li>
        <li>
          Card / UPI processor charges levied by Razorpay are non-refundable.
        </li>
      </ul>

      <h2>Chargebacks</h2>
      <p>
        Don&apos;t initiate a chargeback before contacting your school + us — we resolve almost
        every dispute within 48 hours and a chargeback can permanently disable the school&apos;s
        Razorpay account.
      </p>

      <h2>Contact</h2>
      <ul>
        <li>School billing: <a href="mailto:billing@vidiyasetu.school">billing@vidiyasetu.school</a></li>
        <li>Payment disputes: <a href="mailto:support@vidiyasetu.school">support@vidiyasetu.school</a></li>
        <li>Razorpay merchant ID is printed on every receipt for direct dispute resolution.</li>
      </ul>
    </>
  );
}
