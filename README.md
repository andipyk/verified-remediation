# Verified Remediation

A small React and TypeScript demo about one question: the ticket is closed, but
is the problem really fixed?

Each finding shows what the ticket says next to what the evidence says. A check
ends in one of three results: resolved, still open, or could not verify. When a
check cannot run, the page never presents the finding as safe.

All data is mocked in the browser. Nothing connects to Microsoft 365. Reload the
page to reset the demo. Built with AI assistance.

## Run it

```bash
npm install
npm run dev
npm run check      # lint, types, unit and component tests
npm run test:e2e   # browser tests, needs Google Chrome
```

## Where things are

```text
src/app/                          providers
src/features/findings/api         queries and mutations
src/features/findings/model       schemas and rules, no React
src/features/findings/components  the page
src/components/ui                 shadcn/ui components
src/mocks                         the pretend API (MSW)
```

## Decisions

- **Types come from Zod schemas.** A response that breaks the contract is shown
  as an error.
- **A failed check has no counts.** It is a different type from a completed
  check, so it cannot be read as "0 problems left".
- **The verdict is computed, not stored.** It always matches the newest check.
- **One idempotency key per submit.** Automatic retries reuse it.

## Not included

Login, a real backend, and a manual accessibility audit. In production, sign-in
would go through an identity provider and the server would check permissions.
