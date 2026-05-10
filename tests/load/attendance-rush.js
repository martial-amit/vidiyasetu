// k6 load script: morning attendance rush.
//
// Models the real-world peak: ~60 teachers across one school marking
// attendance simultaneously between 9:15 and 9:30 AM. Each VU calls
// the WhatsApp bot endpoint as a stand-in for the attendance save
// (it's the cheapest authenticated endpoint that exercises the
// per-school rate limiter we ship in lib/quotas.ts).
//
// Run:
//   k6 run tests/load/attendance-rush.js
// Override the host:
//   k6 run -e BASE_URL=https://staging.vidyasetu.school tests/load/attendance-rush.js
//
// Pass criteria (the SLOs we hold ourselves to):
//   - p95 latency < 800ms
//   - error rate  < 1%
//   - 0 timeouts
//
// We test against the mock endpoints in dev mode. Once Postgres is
// wired, point BASE_URL at staging and re-run before launch.

import http from "k6/http";
import { check, sleep } from "k6";
import { Rate, Trend } from "k6/metrics";

const errorRate = new Rate("errors");
const requestLatency = new Trend("request_latency_ms");

const BASE_URL = __ENV.BASE_URL || "http://localhost:3000";
const SCHOOL_ID = __ENV.SCHOOL_ID || "sch_001";

export const options = {
  // 60 VUs ramp up over 30s, hold for 2 minutes, ramp down over 30s.
  // Mirrors a 9:15 → 9:30 AM attendance window.
  stages: [
    { duration: "30s", target: 60 },
    { duration: "2m", target: 60 },
    { duration: "30s", target: 0 },
  ],
  thresholds: {
    "http_req_duration{kind:bot}": ["p(95)<800"],
    "errors": ["rate<0.01"],
    "http_req_failed": ["rate<0.01"],
  },
  ext: {
    loadimpact: {
      projectID: 0, // fill in when running on k6 Cloud
      name: "Vidya Setu — attendance rush",
    },
  },
};

const PHONES = ["9876543210", "9876543211", "9876543212", "9876543213", "9876543214"];
const QUERIES = ["haazri", "Attendance", "fees", "homework", "Result"];

export default function attendanceRush() {
  // Simulate the bot endpoint receiving an inbound parent message —
  // hits the same school-scoped rate limiter and dataset reads that
  // attendance marking does.
  const phone = PHONES[Math.floor(Math.random() * PHONES.length)];
  const query = QUERIES[Math.floor(Math.random() * QUERIES.length)];

  const res = http.post(
    `${BASE_URL}/api/whatsapp/bot`,
    JSON.stringify({ phone, text: query }),
    {
      headers: {
        "content-type": "application/json",
        "x-saarthi-school-id": SCHOOL_ID,
      },
      tags: { kind: "bot" },
    }
  );

  const ok = check(res, {
    "status is 200 or 429": (r) => r.status === 200 || r.status === 429,
    "no 5xx": (r) => r.status < 500,
    "responded within 5s": (r) => r.timings.duration < 5_000,
  });
  if (!ok) errorRate.add(1);
  else errorRate.add(0);
  requestLatency.add(res.timings.duration);

  // Real users pause between actions — model 1-3s think time.
  sleep(1 + Math.random() * 2);
}

export function handleSummary(data) {
  return {
    "stdout": textSummary(data),
    "tests/results/attendance-rush.json": JSON.stringify(data, null, 2),
  };
}

function textSummary(data) {
  const m = data.metrics;
  const p95 = m["http_req_duration"]?.values?.["p(95)"]?.toFixed(0) ?? "?";
  const failed = (m["http_req_failed"]?.values?.rate ?? 0) * 100;
  const errs = (m["errors"]?.values?.rate ?? 0) * 100;
  return `
Attendance rush summary
-----------------------
  p95 latency : ${p95}ms       (target < 800)
  http failed : ${failed.toFixed(2)}%   (target < 1)
  custom errs : ${errs.toFixed(2)}%   (target < 1)
  total reqs  : ${m["http_reqs"]?.values?.count ?? 0}
`;
}
