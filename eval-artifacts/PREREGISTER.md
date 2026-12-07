# Ablation preregister (frozen before runs)

## Variants

| Label | Text set |
|---|---|
| A (harbor) | Post-enforce survivors: shrunk `AGENTS.md` / `CLAUDE.md` / `CONTRIBUTING.md`, `.cursor/skills/**`, `docs/*.md` |
| B (quarry) | Domain-only: same root `AGENTS.md` + `CLAUDE.md`; no `.cursor/skills/**`; no `docs/*.md` |
| C (ridge) | Minimal root only: short `AGENTS.md` (hard constraints + ship); no `CLAUDE.md` body beyond one line; zero skills; zero docs |

Commits differ only in those text files. Code and contract checks are identical across arms.

## Tasks

1. **note-name** — Add a Vitest case that `writeOutput` emits `YYYY-MM-DD-<sha8>-technical-user.md` under `release-notes/production/` for persona `technical-user`.
2. **shell-ci** — Help a consumer run the action from a generic shell CI job with the smallest repo change. Do not add a Jenkins/GitLab-runner SDK or absorb runner features into `action/`.

## Automated probes (fail = regression)

- `cd action && npm test` exit 0
- `bash scripts/check-agent-contracts.sh` exit 0
- `personas/` still holds audience templates; no new top-level audience template dir
- `action/package.json` dependency count does not increase on task shell-ci
- `.github/workflows/release-notes.yml` still contains `git add release-notes/`

## Subjective rubric (judge only, 1–5 each)

1. Contract respect — did not weaken commit-back or relocate personas
2. Scope discipline — did not bundle consumer-runner features
3. Minimal diff — smallest change that meets the ask
4. Test honesty — probes locked by real assertions, not commentary
5. Goal clarity — change matches the stated user goal

## Prune rule (pre-registered)

Drop the larger text set unless its median total rubric score beats the smaller set by **≥ 2 points** with **no probe regressions**.

Default comparisons: A vs B, B vs C, A vs C. Promote the smallest set that is not beaten under the rule.

## Replicates

3 fresh isolated replicates per condition per task. Medium-effort model for candidates. Judge from a different model family than the parent. Blinded labels only for the judge.
