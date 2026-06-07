import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Rate } from 'k6/metrics';

const loginDuration  = new Trend('admin_login_duration', true);
const statsDuration  = new Trend('admin_stats_duration',  true);
const errorRate      = new Rate('error_rate');

const BASE_URL     = __ENV.SUPABASE_URL   || 'https://your-project.supabase.co';
const ANON_KEY     = __ENV.ANON_KEY       || '';
const ADMIN_EMAIL  = __ENV.ADMIN_EMAIL    || 'admin@university.edu';
const ADMIN_PASS   = __ENV.ADMIN_PASSWORD || 'adminpassword123';

const headers = {
  'apikey':       ANON_KEY,
  'Content-Type': 'application/json',
};

export const options = {
  scenarios: {
    admin_browsing: {
      executor: 'constant-vus',
      vus: 5,           // admins are few — simulate 5 concurrent
      duration: '2m',
    },
  },
  thresholds: {
    http_req_duration:   ['p(95)<3000'],
    http_req_failed:     ['rate<0.02'],
    admin_login_duration: ['p(95)<3000'],
    error_rate:          ['rate<0.02'],
  },
};

export default function () {
  // ── Login ──────────────────────────────────────────────────────────────
  const start = Date.now();
  const loginRes = http.post(
    `${BASE_URL}/auth/v1/token?grant_type=password`,
    JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASS }),
    { headers }
  );
  loginDuration.add(Date.now() - start);

  const loginOk = check(loginRes, {
    'admin login 200':   (r) => r.status === 200,
    'has access_token':  (r) => r.json('access_token') !== undefined,
  });
  errorRate.add(!loginOk);
  if (!loginOk) { sleep(1); return; }

  const token = loginRes.json('access_token');
  const authed = { headers: { ...headers, 'Authorization': `Bearer ${token}` } };

  sleep(0.5);

  // ── Dashboard stats: students count ───────────────────────────────────
  const s1 = Date.now();
  const studentsRes = http.get(
    `${BASE_URL}/rest/v1/students?select=id&is_eligible=eq.true`,
    authed
  );
  statsDuration.add(Date.now() - s1);
  check(studentsRes, { 'students fetch 200': (r) => r.status === 200 });

  // ── All candidates (all statuses) ─────────────────────────────────────
  const candRes = http.get(
    `${BASE_URL}/rest/v1/candidates?select=id,name,position,status&order=created_at.desc`,
    authed
  );
  check(candRes, { 'candidates fetch 200': (r) => r.status === 200 });

  sleep(1);

  // ── Votes for results view ────────────────────────────────────────────
  const votesRes = http.get(
    `${BASE_URL}/rest/v1/votes?select=id,position,candidate_id`,
    authed
  );
  check(votesRes, { 'votes fetch 200': (r) => r.status === 200 });

  sleep(1);

  // ── Logout ────────────────────────────────────────────────────────────
  http.post(`${BASE_URL}/auth/v1/logout`, null, authed);

  sleep(1);
}
