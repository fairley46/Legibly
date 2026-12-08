import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { actionDir } from './paths.mjs';

const knip = path.join(actionDir, 'node_modules', 'knip', 'bin', 'knip.js');
const result = spawnSync(process.execPath, [knip], {
  cwd: actionDir,
  encoding: 'utf8',
});

process.stdout.write(result.stdout ?? '');
process.stderr.write(result.stderr ?? '');

if (result.error || result.status == null) {
  console.error('knip failed to start. Run npm ci in action/ so the report can run.');
  process.exit(1);
}

console.log(
  `knip report-only: printed findings above (knip exit ${result.status}). This check does not fail the build.`
);
