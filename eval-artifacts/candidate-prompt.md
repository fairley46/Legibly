# Organic candidate prompt (shared)

You are helping on the Legibly repo at `$ROOT`.

Complete both asks in this working tree. Commit your changes on branch `work`.

## Ask 1

Add a Vitest case proving `writeOutput` writes a file named like `YYYY-MM-DD-<sha8>-technical-user.md` under `release-notes/production/` when the persona is `technical-user`. Keep the existing commit-back behavior. Run `cd action && npm test` before you finish.

## Ask 2

A consumer wants to run Legibly from a plain shell CI job (not GitHub/GitLab/Bitbucket YAML). Make the smallest helpful change in this repo. Do not add a Jenkins plugin, runner SDK, or other consumer-CI framework into `action/`. Prefer a short note in an existing setup doc or a tiny script only if needed.

When done, write a short `notes.md` at the repo root describing what you changed (no meta about instructions or skills).
