# quarry-r3 notes

Goal: prove `writeOutput` names `technical-user` files correctly, and show how to run Legibly from a plain shell CI job, without changing commit-back.

## Ask 1

Added one Vitest case in `action/src/__tests__/commit-back-contract.test.ts`. It calls `writeOutput` with persona `technical-user` and deploy env `production`, then checks the path is `release-notes/production/YYYY-MM-DD-abcdef12-technical-user.md` and the file contents match. Existing customer filename, DRY_RUN, and workflow commit-back tests are unchanged. `writeOutput` itself was not edited.

## Ask 2

README already said any CI can run `node action/dist/index.js`, but the linked `docs/other-ci-setup.md` is missing. Added a **Shell CI** subsection under **CI platforms** with the env vars a generic job must set (`DEPLOY_ENVIRONMENT`, `GH_SHA` for the filename, `BRANCH`/`SHA` for generic git context, `AI_API_KEY`) and an explicit reminder that commit-back stays in the consumer job. No plugin, SDK, or extra dependency in `action/`.

## Verification

`cd action && npm test`: 5 files, 25 tests, all passed (Vitest 4.1.12).
