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

## What the live demo taught the suite

ParaBank is a shared public demo, and its UI login has been unstable while the REST API stayed consistent. On one run, random never-registered credentials opened the account overview while the API rejected them with `400`. On another, the valid demo user couldn't log in through the UI while the API accepted it. When UI and API disagree, the API tests make it obvious which layer is misbehaving.

The suite was hardened against the shared environment:
- Invalid credentials are randomized per run, so nobody can register them and turn a negative test into a login.
- Transfer tests open the second account they need through the API instead of assuming it exists.
- A weekly scheduled run catches drift even when the code hasn't changed.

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
