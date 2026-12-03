import { request } from '@playwright/test';
import { USERS } from './fixtures/users';

const BASE_URL = 'https://parabank.parasoft.com/parabank/';

/**
 * Environment health check (Playwright globalSetup).
 *
 * ParaBank is a shared public demo, and its UI login sometimes goes down while
 * the REST API keeps working. When the demo user can't log in through the web
 * form, every UI test fails on login with the same timeout, and that hides
 * real regressions. This posts the login form once (with retries). If it's
 * down, it sets PARABANK_UI_DOWN so specs that need a session skip with the
 * reason, and it prints a CI warning. API tests and login-page tests still run.
 */
export default async function healthCheck() {
  const ctx = await request.newContext({ baseURL: BASE_URL });
  let reason = '';
  try {
    for (let attempt = 1; attempt <= 3; attempt++) {
      await ctx.get('index.htm'); // establishes the session cookie
      const res = await ctx.post('login.htm', {
        form: {
          username: USERS.valid.username,
          password: USERS.valid.password,
        },
        maxRedirects: 0,
      });
      const location = res.headers().location ?? '';
      if (res.status() === 302 && location.includes('overview')) return;

      const body = await res.text();
      if (body.includes('Accounts Overview')) return;
      const error = body.match(/<p class="error">([^<]*)<\/p>/)?.[1]?.trim();
      reason = `HTTP ${res.status()}${error ? `: ${error}` : ''}`;
      await new Promise((r) => setTimeout(r, 5_000));
    }
    process.env.PARABANK_UI_DOWN = reason;
    console.log(
      `::warning title=ParaBank UI login unavailable::Demo user can't log in through the web form (${reason}). Session-dependent UI tests will be skipped.`,
    );
  } finally {
    await ctx.dispose();
  }
}

/** Skip reason for specs that need a logged-in session; undefined when healthy. */
export const uiLoginDown = () => process.env.PARABANK_UI_DOWN;
