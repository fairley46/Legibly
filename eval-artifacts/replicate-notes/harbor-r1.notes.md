# Harbor r1 changes

## Ask 1. Note filename

`writeOutput` already named files `YYYY-MM-DD-<sha8>-<persona>.md` under `release-notes/<env>/`. No production code change.

Added a Vitest case in `action/src/__tests__/commit-back-contract.test.ts` that calls `writeOutput` with persona `technical-user` and `deployEnv` `production`. It asserts:

- basename matches `^\d{4}-\d{2}-\d{2}-abcdef12-technical-user\.md$` (`GH_SHA` truncated to 8 chars)
- full path is `release-notes/production/<that name>` under the temp repo root
- file contents match what was passed in

Existing commit-back cases stay: customer filename, `DRY_RUN` writes nothing, workflow still `git add release-notes/`, personas stay in `personas/`.

## Ask 2. Generic shell CI

Did not add a Jenkins plugin, runner SDK, or new code under `action/`. `action/package.json` dependencies are unchanged.

`docs/other-ci-setup.md` already covered generic CI. The smallest helpful change was a bash job example plus env-table fixes:

- `DEPLOY_ENVIRONMENT` is required (`action/src/index.ts` throws if it is missing). GitHub, GitLab, and Bitbucket wrappers set it. A plain shell job must export it.
- `GH_SHA` is what `writeOutput` uses for the filename SHA. Set it to the same value as `SHA`.

## Verification

`cd action && npm test`: 5 files, 25 tests, pass.
