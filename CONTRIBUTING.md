# Contributing to Legibly

## Adding a persona

Shipped personas are `customer`, `internal`, `partner`, `technical-user`, and `vp`. New audiences need maintainer approval before merging.

1. Copy `personas/TEMPLATE.md` to `personas/your-persona-name.md`.
2. Fill role, what they care about, what to omit, and example tone.
3. Open a pull request.

## Adding or editing a voice

1. Copy a file under `voices/` and rename it.
2. Update name, description, rules, and banned phrases.
3. Open a pull request.

Keep voices opinionated. Vague style guides produce vague output.

## Code changes

Work in `action/`. Use the scripts in `action/package.json` (`typecheck`, `lint`, `test`). Open a pull request that says what changed and why.

Wanted: bug fixes with a reproduction, extra AI providers, prompt-pipeline improvements, clear config options.

Avoid: large refactors without an issue first; drive-by edits to existing personas or voices.
