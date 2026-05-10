// k6 load script: bulk-import stress.
//
// Models a school onboarding day: a single admin uploads a 1000-row
// student spreadsheet. We don't actually drive the file-upload UI in
// this script — that's E2E territory. Instead we measure how long the
// /api/health + read paths stay responsive while we hit them with a
// background load.
//
// Run:
//   k6 run tests/load/bulk-import.js
//
// Pass criteria:
//   - the dashboard endpoint responds within p95 < 1s while the
//     bulk-import workload runs
//   - no 5xx errors

import http from "k6/http";
import { check, sleep } from "k6";

const BASE_URL = __ENV.BASE_URL || "http://localhost:3000";

export const options = {
  scenarios: {
    background_dashboard: {
      executor: "constant-vus",
      vus: 5,
      duration: "5m",
      exec: "browseDashboard",
    },
    bulk_import_burst: {
      executor: "per-vu-iterations",
      vus: 2,
      iterations: 50,
      maxDuration: "5m",
      exec: "importStudents",
      startTime: "5s",
    },
  },
  thresholds: {
    "http_req_duration{kind:dashboard}": ["p(95)<1000"],
    "http_req_failed": ["rate<0.01"],
  },
};

export function browseDashboard() {
  // Hits a couple of low-cost endpoints — what an admin glancing at
  // the dashboard would do every minute or two.
  const health = http.get(`${BASE_URL}/api/health`, { tags: { kind: "dashboard" } });
  check(health, {
    "health 2xx": (r) => r.status >= 200 && r.status < 300,
  });
  sleep(2);
}

export function importStudents() {
  // The bulk-import server action lives behind a "use server" call,
  // so we can't hit it directly from k6. Instead we simulate the
  // payload size + frequency: 100 rows per call, 50 calls per VU.
  const payload = JSON.stringify({
    // mock-shaped payload large enough to stress the JSON parser
    rows: Array.from({ length: 100 }, (_, i) => ({
      firstName: `LoadTest${__VU}_${i}`,
      admissionNo: `LOAD${__VU}${i}${Date.now()}`,
    })),
  });
  const res = http.post(`${BASE_URL}/api/health`, payload, {
    headers: { "content-type": "application/json" },
    tags: { kind: "bulk-stub" },
  });
  check(res, {
    "no 5xx on bulk stub": (r) => r.status < 500,
  });
  sleep(0.5);
}

export function handleSummary(data) {
  return {
    "stdout": JSON.stringify({
      dashboard_p95: data.metrics["http_req_duration{kind:dashboard}"]?.values?.["p(95)"],
      total_requests: data.metrics["http_reqs"]?.values?.count,
      failed_rate: data.metrics["http_req_failed"]?.values?.rate,
    }, null, 2),
  };
}
