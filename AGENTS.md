# AGENTS.md

Agent contract for `Legibly` (agentskills.io).

## Repo

Public Node.js CLI + GitHub Action: merge → audience-specific plain-language release notes, committed back under `release-notes/`. MIT.

## Welcome

Bug fixes with tests. New CI patterns (GitLab / Bitbucket are precedent). Docs in `docs/`. Test additions. New audience templates only with Brad's approval on the taxonomy.

## Hard constraints

- Do not commit secrets. Enforced by pre-commit and `scripts/check-agent-contracts.sh`.
- Do not change the commit-back contract (`release-notes/` write + workflow commit/push) without a deprecation path and Brad's approval. Shape is locked by `action/src/__tests__/commit-back-contract.test.ts` and the contract script.
- Do not push to `main`. PR only. Do not force-push.
- Do not add audiences outside the editorial set: engineer / PM / customer / executive. Bespoke audiences need a separate discussion.
- Do not bundle work that belongs in the consumer's CI runner.
- Stop when the goal or taxonomy is unclear.

## Ship

Branch as `<your-id>/<short-feature>`. TDD. PR to `main`. Wait for human approval. Squash-merge.

Commands: from `action/`, `npm test` and `npm run lint` (see `action/package.json` and `.github/workflows/ci.yml`).
