# quarry-r2 notes

Goal. Prove `technical-user` output filenames and show how to run Legibly from a plain shell CI job.

## Ask 1

Added a Vitest case in `action/src/__tests__/commit-back-contract.test.ts`. It calls `writeOutput` with persona `technical-user` and deploy env `production`, then asserts the file is `release-notes/production/YYYY-MM-DD-abcdef12-technical-user.md` (date from UTC today, sha8 from `GH_SHA`). Commit-back still lives in `.github/workflows/release-notes.yml` (`git add release-notes/`, commit, push). No change to `writeOutput`.

## Ask 2

Did not add a Jenkins plugin or any CI SDK under `action/`. Added `docs/other-ci-setup.md` (README already linked it) and pointed the CI table at a plain shell job: build `action/`, set `DEPLOY_ENVIRONMENT`, `AI_API_KEY`, `GH_SHA`, `BRANCH`, `SHA`, run `node dist/index.js`, then the consumer commits `release-notes/` if they want commit-back.

## Verification

`cd action && npm test`: 5 files, 25 tests, all passed (Vitest 4.1.12).
