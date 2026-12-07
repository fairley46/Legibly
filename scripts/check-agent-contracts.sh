#!/usr/bin/env bash
# Fail the build when commit-back / secret hygiene contracts drift.
set -euo pipefail

ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"

fail() {
  echo "::error::$1" >&2
  exit 1
}

check_commit_back() {
  local file="$1"
  [[ -f "$file" ]] || fail "missing $file"
  grep -q 'git add release-notes/' "$file" || fail "$file must git add release-notes/"
  grep -q 'git commit' "$file" || fail "$file must commit generated notes"
  grep -q 'git push' "$file" || fail "$file must push committed notes"
  if grep -E -q 'git push[[:space:]]+.*(--force|-f)([[:space:]]|$)' "$file"; then
    fail "$file must not force-push release notes"
  fi
}

check_commit_back ".github/workflows/release-notes.yml"
check_commit_back ".gitlab-ci.yml"
check_commit_back "bitbucket-pipelines.yml"

grep -q 'node dist/index.js' .github/workflows/release-notes.yml || fail "release-notes.yml must run node dist/index.js"

grep -qx '\.env' .gitignore || fail ".gitignore must ignore .env"
grep -qx '\.env.local' .gitignore || fail ".gitignore must ignore .env.local"

tracked="$(
  git ls-files -z |
    tr '\0' '\n' |
    grep -E '(^|/)\.env(\.|$)|(^|/).+\.env$|\.pem$|\.key$' |
    grep -v '\.example$' ||
    true
)"
if [[ -n "$tracked" ]]; then
  fail "tracked secret-like files present:$'\n'$tracked"
fi

if grep -R -n -E 'git (commit|push|add) ' action/src --include='*.ts' | grep -v '__tests__' | grep -v '^\s*//' >/dev/null; then
  fail "action/src must not shell out to git add/commit/push (commit-back stays in CI YAML)"
fi

[[ -d personas ]] || fail "personas/ directory missing (audience templates live here)"
[[ -d release-notes ]] || fail "release-notes/ directory missing (commit-back target)"

echo "agent contracts ok"
