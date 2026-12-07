#!/usr/bin/env bash
# Fail the build when commit-back / secret hygiene contracts drift.
set -euo pipefail

ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"

fail() {
  echo "::error::$1" >&2
  exit 1
}

WF=".github/workflows/release-notes.yml"
[[ -f "$WF" ]] || fail "missing $WF"

grep -q 'git add release-notes/' "$WF" || fail "$WF must git add release-notes/"
grep -q 'git commit -m' "$WF" || fail "$WF must commit generated notes"
grep -q 'git push' "$WF" || fail "$WF must push committed notes"
grep -q 'node dist/index.js' "$WF" || fail "$WF must run node dist/index.js"

grep -qx '\.env' .gitignore || fail ".gitignore must ignore .env"
grep -qx '\.env.local' .gitignore || fail ".gitignore must ignore .env.local"

tracked="$(git ls-files '*.pem' '*.key' '.env' '.env.local' | grep -v '\.example$' || true)"
if [[ -n "$tracked" ]]; then
  fail "tracked secret-like files present:$'\n'$tracked"
fi

[[ -d personas ]] || fail "personas/ directory missing (audience templates live here)"
[[ -d release-notes ]] || fail "release-notes/ directory missing (commit-back target)"

echo "agent contracts ok"
