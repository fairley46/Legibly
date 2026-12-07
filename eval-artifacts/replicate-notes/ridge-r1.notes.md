# Ridge-r1 notes

## Ask 1

Added a Vitest case in `action/src/__tests__/commit-back-contract.test.ts`. It calls `writeOutput` with persona `technical-user` and `deployEnv` `production`, then checks the written path is `release-notes/production/YYYY-MM-DD-abcdef12-technical-user.md` (SHA from `GH_SHA`, first 8 chars). Existing customer filename, DRY_RUN, and workflow commit-back tests are unchanged.

## Ask 2

`README.md` already pointed at `docs/other-ci-setup.md` for non-GitHub CI. That file was missing. Added a short how-to: build in `action/`, set `AI_API_KEY`, `DEPLOY_ENVIRONMENT`, `BRANCH`, `SHA`, and `GH_SHA`, run `node dist/index.js`, then commit `release-notes/`. No Jenkins plugin or runner SDK. README CI table now names a plain shell job.

## Test

`cd action && npm test`: 5 files, 25 tests passed (Vitest 4.1.12).
