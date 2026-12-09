#!/usr/bin/env bash
# Fail the build when commit-back / secret hygiene / PR-only contracts drift.
set -euo pipefail

ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"

fail() {
  echo "::error::$1" >&2
  exit 1
}

# True when a git-push line uses --force/--force-with-lease, short -f, or a +refspec.
has_forced_push() {
  local file="$1"
  grep -E 'git[[:space:]]+push' "$file" |
    grep -E -- '--force(-with-lease)?(=|[[:space:]]|$)|(^|[[:space:]])-f([[:space:]]|$)|[[:space:]]\+[A-Za-z0-9_./:@~^-]+' \
      >/dev/null
}

check_commit_back() {
  local file="$1"
  [[ -f "$file" ]] || fail "missing $file"
  grep -q 'git add release-notes/' "$file" || fail "$file must git add release-notes/"
  grep -q 'git commit' "$file" || fail "$file must commit generated notes"
  grep -q 'git push' "$file" || fail "$file must push committed notes"
  if has_forced_push "$file"; then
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
  fail "tracked secret-like files present:"$'\n'"$tracked"
fi

# Legibly development CI is PR-only: those workflows must not commit or push to main.
for f in .github/workflows/ci.yml .github/workflows/notify.yml; do
  [[ -f "$f" ]] || continue
  if grep -E 'git[[:space:]]+(commit|push)' "$f" >/dev/null; then
    fail "$f must not git commit/push (Legibly development is PR-only; do not commit on main)"
  fi
done

# Match `git add|commit|push` even when argumentless (e.g. execSync('git push')).
# grep -n prefixes path:line:, so strip that before testing for // comments.
if grep -R -n -E 'git[[:space:]]+(commit|push|add)([[:space:]"'\''`]|$)' action/src --include='*.ts' |
  grep -v '__tests__' |
  grep -v -E '^[^:]+:[0-9]+:[[:space:]]*//' >/dev/null; then
  fail "action/src must not shell out to git add/commit/push (commit-back stays in CI YAML)"
fi

[[ -d personas ]] || fail "personas/ directory missing (audience templates live here)"
[[ -d release-notes ]] || fail "release-notes/ directory missing (commit-back target)"

echo "agent contracts ok"
