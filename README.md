# ParaBank QA Automation

[![Playwright Tests](https://github.com/mikaelopes/parabank-automation/actions/workflows/playwright.yml/badge.svg)](https://github.com/mikaelopes/parabank-automation/actions/workflows/playwright.yml)
[![Report](https://img.shields.io/badge/report-latest-blue)](https://mikaelopes.github.io/parabank-automation/)

UI and API test suite for [ParaBank](https://parabank.parasoft.com/parabank/), a realistic demo banking app. Built with Playwright + TypeScript to show the patterns I use on real products: page objects, API-driven test setup, contract checks, CI and AI-assisted test authoring.

**[Latest HTML report →](https://mikaelopes.github.io/parabank-automation/)**

## What's covered

| Layer | Feature | Tests | What it checks |
|-------|---------|-------|----------------|
| API | Auth, accounts, transfers | 6 | Status codes, response contract, debit/credit consistency, error handling |
| UI | Login | 5 | Happy path, negative, empty fields, visibility |
| UI | Fund transfer | 4 | Happy path, confirmation details, server-side error |
| UI | Bill payment | 4 | Happy path, client-side validation |
| Hybrid | Transfer → activity | 1 | State created via API, verified in the UI |

## Defect found

**The UI login accepts credentials that don't exist.** Random, never-registered credentials open the account overview, while the REST endpoint rejects the same credentials with `400`. The negative UI test is marked `test.fail()` with the details, so CI stays honest: it passes while the bug exists and goes red as soon as it's fixed.

While tracking it down, I also hardened the suite against the shared demo: invalid credentials are randomized per run, and transfer tests open the second account they need through the API instead of assuming it exists.

## Stack

| Tool | Purpose |
|------|---------|
| [Playwright](https://playwright.dev) | Browser + API automation, test runner |
| TypeScript | Typed page objects, API client and fixtures |
| [Biome](https://biomejs.dev) | Linting and formatting (runs in CI) |
| GitHub Actions | CI on every push/PR, weekly scheduled run, report published to Pages |

## Project structure

```
├── api/                 Typed ParaBank REST client
├── pages/               Page Object Model, one class per page
├── tests/               UI specs (chromium project)
│   └── api/             API specs (api project, no browser)
├── specs/               Human-written test cases used to generate specs with AI
├── fixtures/            Shared test data
└── playwright.config.ts
```

## Design decisions

- **Page objects keep actions and assertions apart.** Action methods never assert; assertion methods start with `expect`. Specs read like test cases.
- **Set up through the API, verify through the UI.** The hybrid test creates a transfer over REST and only uses the browser for what users actually see. That's faster and less flaky than clicking through setup.
- **Contract checks on API responses.** Every account is checked for shape and ownership, not just a 200.
- **Strict locator order:** `name` → `id` → submit `value` → role + accessible name → stable CSS class. No XPath, no positional selectors.
- **Scheduled run.** ParaBank is a shared public demo, so a weekly run catches drift even without code changes.

## AI-assisted test authoring

Test cases start as plain Markdown in [`specs/`](specs/README.md): page elements by logical name, steps and expected results. A Claude Code skill (`/automate specs/<feature>.md`) opens the live page with Playwright MCP, maps the logical names to real locators following the rules above, and generates the page object and spec. Every generated test is then reviewed against the conventions in [`CLAUDE.md`](CLAUDE.md) and the linter before it's merged.

The AI does the boring part (locator discovery, boilerplate), and a person still owns what gets tested and why.

## Run it

```bash
npm install
npx playwright install chromium

npm test            # everything
npm run test:api    # API only (no browser)
npm run test:ui     # UI + hybrid
npm run test:report # open the HTML report
npm run lint
```

Test credentials: `john` / `demo` (public ParaBank demo user).
