import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptsDir = path.dirname(fileURLToPath(import.meta.url));

export const actionDir = path.resolve(scriptsDir, '..');
export const repoRoot = path.resolve(actionDir, '..');
