import http from "k6/http";
import { check, sleep } from "k6";

// k6 load test for SEPHÉLIA Orthodox Events public pages & invitation endpoints.
// Run against a running production server:
//   k6 run scripts/load-test.js
// Or with custom base URL:
//   k6 run -e BASE_URL=https://staging.sephelia.com scripts/load-test.js

export const options = {
  stages: [
    { duration: "15s", target: 10 },
    { duration: "30s", target: 25 },
    { duration: "15s", target: 0 },
  ],
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<800"],
  },
};

const BASE_URL = __ENV.BASE_URL || "http://localhost:3000";

export default function runLoadTest() {
  const routes = [
    "/en",
    "/am",
    "/en/services",
    "/en/weddings",
    "/en/invitations",
    "/en/invite/demo-teklil-2027-7f3a9c12e4b8",
    "/api/invite/demo-teklil-2027-7f3a9c12e4b8/ics",
  ];

  for (const r of routes) {
    const res = http.get(`${BASE_URL}${r}`);
    check(res, {
      [`${r} status is 200`]: (resp) => resp.status === 200,
    });
  }

  sleep(1);
}
