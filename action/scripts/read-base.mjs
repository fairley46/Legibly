import { spawnSync } from 'node:child_process';

const SAFE_REF = /^[A-Za-z0-9._/-]+$/;

export function baseBranch() {
  return process.env.GITHUB_BASE_REF || 'main';
}

/**
 * Read a file from the PR base branch (or origin/main locally).
 * `missing` means the path is not on that branch yet.
 */
export function readBaseText(repoRoot, relPath) {
  const branch = baseBranch();
  if (!SAFE_REF.test(branch)) {
    return {
      error: `Refusing to fetch baseline from unexpected base ref "${branch}". Use a normal branch name.`,
    };
  }

  const fetch = spawnSync('git', ['fetch', '--depth=1', 'origin', branch], {
    cwd: repoRoot,
    encoding: 'utf8',
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
  });
  if (fetch.status !== 0) {
    const detail = (fetch.stderr || fetch.stdout || '').trim();
    return {
      error: `Could not fetch origin/${branch} to prove the baseline only shrinks. Fetch that branch and rerun. ${detail}`,
    };
  }

  const show = spawnSync('git', ['show', `FETCH_HEAD:${relPath}`], {
    cwd: repoRoot,
    encoding: 'utf8',
  });
  if (show.status !== 0) return { missing: true };
  return { text: show.stdout };
}
