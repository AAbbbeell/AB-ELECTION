# k6 Load Tests

## Install k6

```bash
# Windows (winget)
winget install k6 --source winget

# Or download from https://k6.io/docs/get-started/installation/
```

---

## Tests

| File | Purpose |
|------|---------|
| `student-flow.js` | Full student journey: login → load candidates → check profile → logout |
| `admin-flow.js` | Admin journey: login → load stats → candidates → results |
| `spike-test.js` | Sudden burst of 200 users (simulates announcement rush) |

---

## Running the Tests

Pass your credentials as environment variables — **never hardcode them**.

### Student flow
```bash
k6 run \
  -e SUPABASE_URL=https://your-project.supabase.co \
  -e ANON_KEY=your_anon_key \
  -e SITE_URL=https://your-site.vercel.app \
  -e TEST_EMAIL=teststudent@university.edu \
  -e TEST_PASSWORD=testpassword123 \
  k6/student-flow.js
```

### Admin flow
```bash
k6 run \
  -e SUPABASE_URL=https://your-project.supabase.co \
  -e ANON_KEY=your_anon_key \
  -e ADMIN_EMAIL=admin@university.edu \
  -e ADMIN_PASSWORD=adminpassword123 \
  k6/admin-flow.js
```

### Spike test
```bash
k6 run \
  -e SUPABASE_URL=https://your-project.supabase.co \
  -e ANON_KEY=your_anon_key \
  -e SITE_URL=https://your-site.vercel.app \
  k6/spike-test.js
```

---

## Reading Results

k6 prints a summary after each run. Key metrics to watch:

| Metric | What it means | Target |
|--------|--------------|--------|
| `http_req_duration p(95)` | 95% of requests complete within this time | < 2000ms |
| `http_req_failed` | % of requests that errored | < 5% |
| `login_duration p(95)` | How long logins take | < 3000ms |
| `error_rate` | Custom failure rate | < 5% |

### Output HTML report
```bash
k6 run --out json=results.json k6/student-flow.js
```

---

## Notes

- Use a **dedicated test student account** — don't test with real voter accounts as the vote uniqueness constraint will block re-votes
- Run tests against your **staging/preview** deployment, not production during an active election
- Supabase free tier has rate limits — upgrade to Pro if you see 429 errors during spike tests
