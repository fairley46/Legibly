# Fresh-clone quickstart

Prove the toolchain with no AI or CI secrets.

```bash
cd action
npm ci
npm run typecheck
npm run lint
npm test
```

Root has no `npm test`. Prefer `npm ci` over bare `npm install`. Save transcripts under `/opt/cursor/artifacts/verify-legibly/quickstart/`.
