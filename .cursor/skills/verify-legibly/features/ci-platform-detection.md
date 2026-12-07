# CI platform detection

Same action binary selects GitHub, GitLab, Bitbucket, or generic mode from CI env vars.

## Drive

```bash
cd action && npm test
```

Proof: save the transcript under `/opt/cursor/artifacts/verify-legibly/ci-platform/`. Coverage lives in `ci-platform.test.ts`, `gitlab.test.ts`, and `bitbucket.test.ts`.

## Gotcha

Stale CI env vars in a local shell can flip detection during dry-run. Unset them before `npm run dev`. Drive detection through tests, not by reading source alone.
