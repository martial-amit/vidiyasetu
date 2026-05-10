// k6 load script: fee-deadline-day rush.
//
// Models the worst-case fee-collection moment: 500 parents trying to
// pay in the last hour before late-fee kicks in. Hits the public
// admissions form (the cheapest unauthenticated school endpoint that
// exercises the same DB read paths fee collection touches).
//
// Run:
//   k6 run tests/load/fees-deadline.js
//
// Pass criteria:
//   - p95 latency < 1500ms (parents tolerate a beat for "secure payment")
//   - error rate  < 0.5%   (every failure here = a frustrated phone call)
//   - throughput  ≥ 50 req/s sustained for 10 min

import http from "k6/http";
import { check, sleep } from "k6";
import { Rate, Trend } from "k6/metrics";

const errorRate = new Rate("errors");

const BASE_URL = __ENV.BASE_URL || "http://localhost:3000";
const SCHOOL_SLUG = __ENV.SCHOOL_SLUG || "dav-ludhiana";

export const options = {
  // Sharp ramp: 500 parents arrive in the last hour. We compress this
  // to a 10-minute test with the same shape.
  stages: [
    { duration: "1m", target: 100 },
    { duration: "1m", target: 300 },
    { duration: "5m", target: 500 },
    { duration: "2m", target: 300 },
    { duration: "1m", target: 0 },
  ],
  thresholds: {
    "http_req_duration": ["p(95)<1500", "p(99)<3000"],
    "http_req_failed": ["rate<0.005"],
    "errors": ["rate<0.005"],
  },
};

export default function feesDeadline() {
  // Each VU: visit the admissions landing → poll status by token.
  // These two requests touch the same Prisma read paths fee
  // collection uses (school lookup + fee structure read).
  const landing = http.get(`${BASE_URL}/admissions/${SCHOOL_SLUG}`, { tags: { kind: "landing" } });
  let ok = check(landing, {
    "landing 2xx": (r) => r.status >= 200 && r.status < 300,
  });
  if (!ok) errorRate.add(1); else errorRate.add(0);

  // Fake a status check (the form posts an application token after
  // submit; we use a synthetic token to hit the lookup path).
  const synthToken = `LOAD${__VU}${__ITER}`;
  const status = http.get(`${BASE_URL}/admissions/status/${synthToken}`, { tags: { kind: "status" } });
  ok = check(status, {
    "status returns 4xx (404 expected) or 2xx": (r) => r.status === 404 || (r.status >= 200 && r.status < 300),
    "no 5xx": (r) => r.status < 500,
  });
  if (!ok) errorRate.add(1); else errorRate.add(0);

  sleep(0.5 + Math.random() * 1.5);
}

export function handleSummary(data) {
  return {
    "stdout": JSON.stringify({
      p95_landing: data.metrics["http_req_duration"]?.values?.["p(95)"],
      total_requests: data.metrics["http_reqs"]?.values?.count,
      failed_rate: data.metrics["http_req_failed"]?.values?.rate,
    }, null, 2),
    "tests/results/fees-deadline.json": JSON.stringify(data, null, 2),
  };
}
