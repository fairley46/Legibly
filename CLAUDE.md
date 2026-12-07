# CLAUDE.md

`Legibly` reads merges and writes audience-specific plain-language release notes. Node.js, MIT, runs on GitHub Actions, GitLab CI, Bitbucket Pipelines, or any CI that can run the action.

## Before coding

- Read the existing release-notes generation path before changing output shape. Consistent voice across audiences is the product.
- State the goal in one sentence. Ask when a new or renamed persona is unclear; shipped personas are `customer`, `internal`, `partner`, `technical-user`, and `vp`.

## Constraints

- Prefer boring solutions. One concern per change.
- Keep the action a single npm dependency consumers can install on CI. Do not absorb consumer-runner features.
- Leave audience templates in `personas/`. Do not relocate them.
- Do not break the commit-back contract (`release-notes/` + `.github/workflows/release-notes.yml`). Major workflow contract changes need a deprecation path.
- Name each commit for the feature or fix. Tests first for new behavior. Prefer small commits.

## Not this repo

Not a general changelog generator. Not an LLM-wrapper utility. Editorial discipline is the value.
