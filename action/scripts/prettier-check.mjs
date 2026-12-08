import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import * as prettier from 'prettier';
import {
  baselineGrowth,
  baselineGrowthMessage,
  parseQualityBaseline,
  pathsOf,
  prettierMissingMessage,
  prettierStaleMessage,
  prettierUnformattedMessage,
} from './baseline.mjs';
import { actionDir, repoRoot } from './paths.mjs';
import { readBaseText } from './read-base.mjs';

function listFiles(relDir) {
  const files = [];
  const root = path.join(actionDir, relDir);
  const walk = dir => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name === 'dist') continue;
      const abs = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(abs);
        continue;
      }
      if (
        entry.name.endsWith('.ts') ||
        entry.name.endsWith('.mjs') ||
        entry.name.endsWith('.mts')
      ) {
        files.push(path.relative(actionDir, abs).split(path.sep).join('/'));
      }
    }
  };
  walk(root);
  return files;
}

async function isFormatted(relPath) {
  const abs = path.join(actionDir, relPath);
  const source = readFileSync(abs, 'utf8');
  const config = await prettier.resolveConfig(abs, { editorconfig: false });
  return prettier.check(source, { ...config, filepath: abs });
}

const baseline = parseQualityBaseline(
  readFileSync(path.join(actionDir, 'quality-baseline.json'), 'utf8')
);
const ignored = new Set(pathsOf(baseline.prettier));
const files = [...listFiles('src'), ...listFiles('scripts'), 'eslint.config.js'].sort();
const known = new Set(files);

const parent = readBaseText(repoRoot, 'action/quality-baseline.json');
if (parent.error) {
  console.error(parent.error);
  process.exit(1);
}
const parentPaths = parent.missing ? null : pathsOf(parseQualityBaseline(parent.text).prettier);

let failed = false;
for (const file of baselineGrowth([...ignored], parentPaths)) {
  console.error(baselineGrowthMessage('prettier', file));
  failed = true;
}

for (const file of ignored) {
  if (!known.has(file)) {
    console.error(prettierMissingMessage(file));
    failed = true;
    continue;
  }
  if (await isFormatted(file)) {
    console.error(prettierStaleMessage(file));
    failed = true;
  }
}

for (const file of files) {
  if (ignored.has(file)) continue;
  if (!(await isFormatted(file))) {
    console.error(prettierUnformattedMessage(file));
    failed = true;
  }
}

if (failed) process.exit(1);
