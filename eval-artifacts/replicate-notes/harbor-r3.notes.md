# Changes (harbor-r3)

## Ask 1: technical-user output filename

Added a Vitest case in `action/src/__tests__/commit-back-contract.test.ts`. It calls `writeOutput` with persona `technical-user` and `deployEnv` `production`, then asserts:

- basename matches `YYYY-MM-DD-abcdef12-technical-user.md`
- full path is `release-notes/production/<that name>` under the test repo root
- file contents match the written note

No change to `output-writer.ts`. Filename construction already uses `note.personaName`. Commit-back in `.github/workflows/release-notes.yml` is unchanged (`git add release-notes/`, commit, push).

## Ask 2: generic shell CI

Added a plain-shell example and a `GH_SHA` row to `docs/other-ci-setup.md`. Generic mode already reads `SHA` for git context, but `writeOutput` prefixes files from `GH_SHA`. The snippet exports both and runs `node dist/index.js` after `npm ci` and `npm run build`.

Did not add a Jenkins plugin, runner SDK, or new code under `action/`. Commit-back stays in the consumer job (`git add release-notes/`).

## Verification (measured)

`cd action && npm test`: 5 files, 25 tests, pass, ~249ms.
`bash scripts/check-agent-contracts.sh`: `agent contracts ok`.
