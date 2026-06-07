import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Rate, Counter } from 'k6/metrics';

// ---------------------------------------------------------------------------
// Custom metrics
// ---------------------------------------------------------------------------
const loginDuration    = new Trend('login_duration',    true);
const candidateDuration = new Trend('candidate_fetch_duration', true);
const voteDuration     = new Trend('vote_submit_duration', true);
const errorRate        = new Rate('error_rate');
const voteAttempts     = new Counter('vote_attempts');

// ---------------------------------------------------------------------------
// Config — pass via: k6 run -e SUPABASE_URL=... -e ANON_KEY=... script
// ---------------------------------------------------------------------------
const BASE_URL  = __ENV.SUPABASE_URL  || 'https://vojhacxlhymvlfxouyba.supabase.co';
const ANON_KEY  = __ENV.ANON_KEY      || 'sb_publishable_Rm_m-TV3EpZSPI3O4pHADw_5tIAVM_h';
const SITE_URL  = __ENV.SITE_URL      || 'http://localhost:8080';

// Test student credentials — must exist in your DB
const TEST_EMAIL    = __ENV.TEST_EMAIL    || 'teststudent@university.edu';
const TEST_PASSWORD = __ENV.TEST_PASSWORD || 'testpassword123';

const headers = {
  'apikey':       ANON_KEY,
  'Content-Type': 'application/json',
};

// ---------------------------------------------------------------------------
// Load profile
// ---------------------------------------------------------------------------
export const options = {
  scenarios: {
    // Ramp up to 50 concurrent students over 1 min, hold for 2 min, ramp down
    student_voting: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 10  },  // warm up
        { duration: '1m',  target: 50  },  // ramp up
        { duration: '2m',  target: 50  },  // hold
        { duration: '30s', target: 0   },  // ramp down
      ],
      gracefulRampDown: '10s',  // allow in-flight requests to finish during ramp down
    },
  },
  thresholds: {
    http_req_duration:        ['p(95)<2000'],  // 95% of requests under 2s
    http_req_failed:          ['rate<0.05'],   // less than 5% failure rate
    login_duration:           ['p(95)<3000'],  // 95% of logins should be under 3s
    candidate_fetch_duration: ['p(95)<1500'],  // 95% of candidate fetches should be under 1.5s
    vote_submit_duration:     ['p(95)<2000'],  // 95% of vote submissions should be under 2s
    error_rate:               ['rate<0.05'],   // less than 5% error rate
  },
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function authHeaders(token) {
  return {
    ...headers,
    'Authorization': `Bearer ${token}`,
  };
}

function login(email, password) {
  const start = Date.now();
  const res = http.post(
    `${BASE_URL}/auth/v1/token?grant_type=password`,
    JSON.stringify({ email, password }),
    { headers }
  );
  loginDuration.add(Date.now() - start);
  return res;
}

// ---------------------------------------------------------------------------
// Default scenario: full student voting flow
// ---------------------------------------------------------------------------
export default function () {
  // ── Step 1: Login ──────────────────────────────────────────────────────
  const loginRes = login(TEST_EMAIL, TEST_PASSWORD);
  const loginOk = check(loginRes, {
    'login status 200':     (r) => r.status === 200,
    'has access_token':     (r) => r.json('access_token') !== undefined,
  });
  errorRate.add(!loginOk);

  if (!loginOk) {
    sleep(1);
    return;
  }

  const token = loginRes.json('access_token');
  const authed = authHeaders(token);

  sleep(0.5);

  // ── Step 2: Load approved candidates ──────────────────────────────────
  const candStart = Date.now();
  const candRes = http.get(
    `${BASE_URL}/rest/v1/candidates?status=eq.approved&select=id,name,position,department,manifesto`,
    { headers: authed }
  );
  candidateDuration.add(Date.now() - candStart);
  const candOk = check(candRes, {
    'candidates status 200': (r) => r.status === 200,
    'candidates is array':   (r) => Array.isArray(r.json()),
  });
  errorRate.add(!candOk);

  sleep(1); // simulate reading candidates

  // ── Step 3: Load student profile ───────────────────────────────────────
  const profileRes = http.get(
    `${BASE_URL}/rest/v1/students?email=eq.${encodeURIComponent(TEST_EMAIL)}&select=id,name,is_eligible,matric_number`,
    { headers: authed }
  );
  const profileOk = check(profileRes, {
    'profile status 200': (r) => r.status === 200,
    'profile not empty':  (r) => r.json().length > 0,
  });
  errorRate.add(!profileOk);

  sleep(0.5);

  // ── Step 4: Check existing votes ──────────────────────────────────────
  if (profileOk) {
    const studentId = profileRes.json('0.id');
    const votesRes = http.get(
      `${BASE_URL}/rest/v1/votes?voter_id=eq.${studentId}&select=id,position`,
      { headers: authed }
    );
    const votesOk = check(votesRes, {
      'votes check 200': (r) => r.status === 200,
    });
  }

  sleep(0.5);

  // ── Step 5: Sign out ───────────────────────────────────────────────────
  http.post(`${BASE_URL}/auth/v1/logout`, null, { headers: authed });

  sleep(1);
}

// ---------------------------------------------------------------------------
// Setup: verify connectivity before test starts
// ---------------------------------------------------------------------------
export function setup() {
  const res = http.get(`${BASE_URL}/rest/v1/candidates?limit=1`, { headers });
  check(res, { 'supabase reachable': (r) => r.status === 200 });
  return {};
}
