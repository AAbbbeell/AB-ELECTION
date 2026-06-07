import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

// Spike test: simulate sudden burst of students arriving at once
// (e.g., announcement goes out and everyone tries to vote immediately)

const errorRate = new Rate('error_rate');

const BASE_URL = __ENV.SUPABASE_URL || 'https://vojhacxlhymvlfxouyba.supabase.co';
const ANON_KEY = __ENV.ANON_KEY     || 'sb_publishable_Rm_m-TV3EpZSPI3O4pHADw_5tIAVM_h';
const headers  = { 'apikey': ANON_KEY, 'Content-Type': 'application/json' };

export const options = {
  scenarios: {
    spike: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '10s', target: 5   },  // baseline
        { duration: '10s', target: 200 },  // spike!
        { duration: '1m',  target: 200 },  // hold spike
        { duration: '10s', target: 5   },  // recovery
        { duration: '30s', target: 0   },  // ramp down
      ],
    },
  },
  thresholds: {
    http_req_duration: ['p(99)<5000'],  // 99% under 5s even during spike
    http_req_failed:   ['rate<0.10'],   // allow up to 10% failure during spike
    error_rate:        ['rate<0.10'],
  },
};

export default function () {
  // Unauthenticated hit on the public-facing page (CDN + static assets)
  const pageRes = http.get(__ENV.SITE_URL || 'http://localhost:8080');
  check(pageRes, { 'page loads': (r) => r.status === 200 });
  errorRate.add(pageRes.status !== 200);

  sleep(0.2);

  // Supabase anon read of approved candidates (no auth required if RLS allows)
  const candRes = http.get(
    `${BASE_URL}/rest/v1/candidates?status=eq.approved&select=id,name,position`,
    { headers }
  );
  check(candRes, { 'candidates reachable': (r) => r.status === 200 || r.status === 401 });

  sleep(1);
}
