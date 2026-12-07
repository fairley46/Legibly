---
name: verify-legibly
description: Drive Legibly's CLI surface (install, typecheck, lint, unit tests, optional dry-run). Use when proving release-note generation or CI/local quickstart still works after a change.
---

# Verify Legibly

No web UI. Drive from `action/` with the scripts in `package.json`. Dry-run needs `AI_API_KEY` and is optional.

## Launch

```bash
cd action
npm ci
npm run build
```

Ready when `test -f dist/index.js`. Teardown only scratch dirs you created. Do not delete shared `node_modules/`.

## Doctor

```bash
cd action
node -v   # require Node 20+
npm run typecheck
npm run lint
```

## Drive

| Intent | Command | Success |
|---|---|---|
| Unit tests | `npm test` | exit 0 |
| Typecheck | `npm run typecheck` | exit 0 |
| Lint | `npm run lint` | exit 0 |
| Dry-run | `DRY_RUN=true AI_API_KEY=… DEPLOY_ENVIRONMENT=production npm run dev` | notes on stdout; no new files under `release-notes/` |

Root has no `npm test`. Always `cd action` first. Do not share another agent's `.env.local` for dry-run.

## Evidence

Under `/opt/cursor/artifacts/verify-legibly/`: `doctor.txt`, `test.txt`, and for dry-run `dry-run.txt` plus a before/after listing of `release-notes/`.
