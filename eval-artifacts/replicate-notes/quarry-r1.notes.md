# Quarry r1 notes

## Goal

Prove `writeOutput` names technical-user files correctly, and help a consumer run Legibly from a plain shell CI job without adding a runner SDK.

## What changed

### Ask 1

Added a Vitest case in `action/src/__tests__/commit-back-contract.test.ts`. It calls `writeOutput` with persona `technical-user` and `deployEnv` `production`. It asserts the written path is `release-notes/production/YYYY-MM-DD-<sha8>-technical-user.md` and that the file body is the content passed in.

Existing commit-back tests are unchanged. `writeOutput` already built that filename, so no production code change.

### Ask 2

Added `docs/other-ci-setup.md`. README and CHANGELOG already pointed at this file. It was missing.

The guide lists `DEPLOY_ENVIRONMENT`, `BRANCH`, `SHA`, `GH_SHA`, and `AI_API_KEY`, then the shell steps to build `action/`, run `node action/dist/index.js`, and commit `release-notes/`. No Jenkins plugin or extra code under `action/`.

`GH_SHA` is documented because `writeOutput` reads that variable for the eight-character SHA in the filename. `SHA` is what the generic CI adapter uses.

## Verification

`cd action && npm test`

Vitest: 5 files, 25 tests passed, about 233ms.
