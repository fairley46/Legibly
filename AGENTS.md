# AGENTS.md

Agent contract for `Legibly` (agentskills.io).

## Repo

Public Node.js CLI + GitHub Action: merge → audience-specific plain-language release notes, committed back under `release-notes/`. MIT.

## Welcome

Bug fixes with tests. New CI patterns (GitLab / Bitbucket are precedent). Docs in `docs/`. Test additions. New `personas/*.md` audiences only with Brad's approval.

## Hard constraints

- Do not commit secrets. Enforced by pre-commit, `npm run secrets:check`, and `scripts/check-agent-contracts.sh`.
- Do not change the commit-back contract (`release-notes/` write + workflow commit/push) without a deprecation path and Brad's approval. Shape is locked by `action/src/__tests__/commit-back-contract.test.ts` and the contract script.
- Do not push to `main`. PR only. Do not force-push. Do not commit on `main`.
- Do not add persona files beyond the shipped set (`customer`, `internal`, `partner`, `technical-user`, `vp`) without Brad's approval.
- Do not bundle work that belongs in the consumer's CI runner.
- Stop when the goal or taxonomy is unclear.

## Ship

Branch as `<your-id>/<short-feature>`. TDD. PR to `main`. Wait for human approval. Squash-merge.

```bash
cd action && npm run verify
```

> Before opening a PR, run `cd action && npm run verify` and paste the command, the last 20 lines of output and the exit code under a `## Verify` heading in the PR body. Fix the cause of any failure; never skip, weaken or delete a check to get green.
> When a review or a person corrects you, add a check (lint rule, test or type) in the same PR when a tool can decide it, and write prose only when no tool can.
