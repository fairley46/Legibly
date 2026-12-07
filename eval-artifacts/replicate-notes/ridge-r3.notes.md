# Ridge r3 notes

Goal: prove `writeOutput` filenames for persona `technical-user`, and document a generic shell CI run without adding a consumer-CI framework.

## What changed

`action/src/__tests__/commit-back-contract.test.ts` now calls `writeOutput` with `personaName: 'technical-user'` and `deployEnv: 'production'`. It asserts the file is `release-notes/production/YYYY-MM-DD-abcdef12-technical-user.md` and that the file body is the note content. The existing `customer` filename case, `DRY_RUN` no-write case, and workflow `git add release-notes/` check are unchanged.

`README.md` CI platforms table now points at a **Generic shell CI** section on the same page. That section lists the env vars the Node entrypoint reads (`DEPLOY_ENVIRONMENT`, `AI_API_KEY`, `GH_SHA`, plus `BRANCH` / `SHA` / `REPO_URL` for generic detection) and the `cd action && npm ci && npm run build && node dist/index.js` sequence. Commit-back of `release-notes/` stays the consumer's job.

No new package in `action/`. No Jenkins plugin, runner SDK, or extra CI YAML.

## Verification

`cd action && npm test` (measured): 5 files, 25 tests, all passed, Vitest 4.1.12, 235ms.
