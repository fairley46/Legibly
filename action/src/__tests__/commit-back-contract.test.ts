import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'fs';
import { basename, join } from 'path';
import { tmpdir } from 'os';
import { spawnSync } from 'child_process';

function gitRoot(): string {
  return spawnSync('git', ['rev-parse', '--show-toplevel'], {
    encoding: 'utf8',
  }).stdout.trim();
}

/**
 * Locks the commit-back contract that agent docs used to narrate:
 * notes land under release-notes/, personas stay in personas/,
 * DRY_RUN writes nothing, and the GitHub workflow still commits release-notes/.
 */
describe('commit-back contract', () => {
  let repoRoot: string;
  let prevRepoRoot: string | undefined;
  let prevDryRun: string | undefined;
  let prevSha: string | undefined;

  beforeEach(() => {
    vi.resetModules();
    repoRoot = mkdtempSync(join(tmpdir(), 'legibly-contract-'));
    mkdirSync(join(repoRoot, 'personas'), { recursive: true });
    mkdirSync(join(repoRoot, 'config'), { recursive: true });
    writeFileSync(join(repoRoot, 'personas', 'customer.md'), '# customer\n', 'utf8');
    writeFileSync(
      join(repoRoot, 'config', 'team-config.yml'),
      [
        'team:',
        '  name: Test',
        'deploy_points:',
        '  - environment: production',
        '    branch_pattern: main',
        '    personas: [customer]',
        'ai_provider:',
        '  type: anthropic',
        '  model: claude-test',
        '',
      ].join('\n'),
      'utf8'
    );

    prevRepoRoot = process.env['LEGIBLY_REPO_ROOT'];
    prevDryRun = process.env['DRY_RUN'];
    prevSha = process.env['GH_SHA'];
    process.env['LEGIBLY_REPO_ROOT'] = repoRoot;
    delete process.env['DRY_RUN'];
    // Test fixture SHA only (not a credential).
    process.env['GH_SHA'] = '1111111122222222'; // pragma: allowlist secret
  });

  afterEach(() => {
    if (prevRepoRoot === undefined) delete process.env['LEGIBLY_REPO_ROOT'];
    else process.env['LEGIBLY_REPO_ROOT'] = prevRepoRoot;
    if (prevDryRun === undefined) delete process.env['DRY_RUN'];
    else process.env['DRY_RUN'] = prevDryRun;
    if (prevSha === undefined) delete process.env['GH_SHA'];
    else process.env['GH_SHA'] = prevSha;
    rmSync(repoRoot, { recursive: true, force: true });
  });

  it('resolves persona files only under personas/', async () => {
    const { loadConfig } = await import('../config-loader.js');
    const config = await loadConfig();
    expect(config.deploy_points[0].personas).toEqual(['customer']);
    expect(existsSync(join(repoRoot, 'personas', 'customer.md'))).toBe(true);
  });

  it('writes notes under release-notes/<env>/YYYY-MM-DD-<sha8>-<persona>.md', async () => {
    const { writeOutput } = await import('../output-writer.js');
    const path = await writeOutput(
      {
        personaName: 'customer',
        content: 'hello notes\n',
        deployEnv: 'production',
      },
      {}
    );

    const name = basename(path);
    expect(name).toMatch(/^\d{4}-\d{2}-\d{2}-11111111-customer\.md$/);
    expect(path).toBe(join(repoRoot, 'release-notes', 'production', name));
    expect(readFileSync(path, 'utf8')).toBe('hello notes\n');
  });

  it('writes technical-user notes as YYYY-MM-DD-<sha8>-technical-user.md under release-notes/production/', async () => {
    const { writeOutput } = await import('../output-writer.js');
    const path = await writeOutput(
      {
        personaName: 'technical-user',
        content: 'lock TTL 3s to 8s\n',
        deployEnv: 'production',
      },
      {}
    );

    const name = basename(path);
    expect(name).toMatch(/^\d{4}-\d{2}-\d{2}-11111111-technical-user\.md$/);
    expect(path).toBe(join(repoRoot, 'release-notes', 'production', name));
    expect(readFileSync(path, 'utf8')).toBe('lock TTL 3s to 8s\n');
  });

  it('DRY_RUN does not create files under release-notes/', async () => {
    process.env['DRY_RUN'] = 'true';
    vi.resetModules();
    const { writeOutput } = await import('../output-writer.js');
    await writeOutput(
      {
        personaName: 'customer',
        content: 'should not land\n',
        deployEnv: 'production',
      },
      {}
    );
    expect(existsSync(join(repoRoot, 'release-notes'))).toBe(false);
  });
});

function hasForcedPush(body: string): boolean {
  return body.split('\n').some(line => {
    if (!/\bgit\s+push\b/.test(line)) return false;
    if (/--force(-with-lease)?(=|\s|$)/.test(line)) return true;
    if (/(^|\s)-f(\s|$)/.test(line)) return true;
    if (/\s\+[A-Za-z0-9_./:@~^-]+/.test(line)) return true;
    return false;
  });
}

describe('workflow commit-back shape', () => {
  it.each([
    ['.github/workflows/release-notes.yml'],
    ['.gitlab-ci.yml'],
    ['bitbucket-pipelines.yml'],
  ])('%s still commits and pushes release-notes/', rel => {
    const body = readFileSync(join(gitRoot(), rel), 'utf8');
    expect(body).toMatch(/git add release-notes\//);
    expect(body).toMatch(/git commit/);
    expect(body).toMatch(/git push/);
    expect(hasForcedPush(body)).toBe(false);
  });

  it('detects force-with-lease, short -f, and +refspec without flagging release-f', () => {
    expect(hasForcedPush('git push --force-with-lease origin main')).toBe(true);
    expect(hasForcedPush('git push -f origin main')).toBe(true);
    expect(hasForcedPush('git push origin +main')).toBe(true);
    expect(hasForcedPush('git push origin release-f')).toBe(false);
  });

  it('GitHub generate workflow still runs node dist/index.js', () => {
    const body = readFileSync(join(gitRoot(), '.github', 'workflows', 'release-notes.yml'), 'utf8');
    expect(body).toMatch(/node dist\/index\.js/);
  });
});

describe('secret path hygiene', () => {
  it('keeps .env and .env.local gitignored at repo root', () => {
    const ignore = readFileSync(join(gitRoot(), '.gitignore'), 'utf8');
    expect(ignore).toMatch(/^\.env$/m);
    expect(ignore).toMatch(/^\.env\.local$/m);
  });

  it('tracks no .env, .pem, or .key files', () => {
    const listed = spawnSync('git', ['ls-files', '-z'], {
      encoding: 'buffer',
      cwd: gitRoot(),
    });
    expect(listed.status).toBe(0);
    const secretLike = listed.stdout
      .toString('utf8')
      .split('\0')
      .filter(Boolean)
      .filter(f => /(^|\/)\.env(\.|$)|(^|\/).+\.env$|\.pem$|\.key$/.test(f))
      .filter(f => !f.endsWith('.example'));
    expect(secretLike).toEqual([]);
  });
});

describe('PR-only development CI', () => {
  it.each([['.github/workflows/ci.yml'], ['.github/workflows/notify.yml']])(
    '%s does not git commit or push (no commits on main via Legibly CI)',
    rel => {
      const body = readFileSync(join(gitRoot(), rel), 'utf8');
      expect(body).not.toMatch(/\bgit\s+commit\b/);
      expect(body).not.toMatch(/\bgit\s+push\b/);
    }
  );
});
