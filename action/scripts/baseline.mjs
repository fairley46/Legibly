const TSC_DIAGNOSTIC = /^(.*)\((\d+),(\d+)\): error (TS\d+): (.*)$/;
const TSC_SUMMARY = /^Found \d+ error/;

export function parseEntries(value, label) {
  if (!Array.isArray(value)) {
    throw new Error(
      `${label} must be an array of { path, reason } entries in quality-baseline.json.`
    );
  }

  const entries = [];
  const seen = new Set();
  for (const entry of value) {
    const file = entry && typeof entry.path === 'string' ? entry.path.trim() : '';
    const reason = entry && typeof entry.reason === 'string' ? entry.reason.trim() : '';
    if (!file) {
      throw new Error(`${label} has an entry without a path. Each baseline entry names one file.`);
    }
    if (reason.length < 10) {
      throw new Error(
        `${file} is listed under ${label} without a reason. Write why this file is ignored (at least 10 characters).`
      );
    }
    if (seen.has(file)) {
      throw new Error(
        `${file} is listed twice under ${label}. Keep one entry and one reason for that file.`
      );
    }
    seen.add(file);
    entries.push({ path: file, reason });
  }
  return entries;
}

export function parseQualityBaseline(json) {
  const data = typeof json === 'string' ? JSON.parse(json) : json;
  return {
    prettier: parseEntries(data.prettier, 'prettier'),
    unused: parseEntries(data.unused, 'unused'),
    secrets: parseEntries(data.secrets, 'secrets'),
  };
}

export function pathsOf(entries) {
  return entries.map(entry => entry.path);
}

/**
 * @param {string[]} currentPaths
 * @param {string[] | null} parentPaths null when the baseline file is absent on the base branch
 */
export function baselineGrowth(currentPaths, parentPaths) {
  if (parentPaths == null) return [];
  const parent = new Set(parentPaths);
  return currentPaths.filter(file => !parent.has(file));
}

export function baselineGrowthMessage(kind, file) {
  return `${file} was added to the ${kind} baseline. The baseline only shrinks. Fix ${file} instead of adding an ignore entry.`;
}

export function secretPairs(baseline) {
  const pairs = [];
  for (const [file, items] of Object.entries(baseline.results ?? {})) {
    for (const item of items) {
      pairs.push({ file, hashed: item.hashed_secret });
    }
  }
  return pairs;
}

export function secretPairGrowth(current, parent) {
  if (parent == null) return [];
  const known = new Set(parent.map(pair => `${pair.file}\0${pair.hashed}`));
  return current.filter(pair => !known.has(`${pair.file}\0${pair.hashed}`));
}

/**
 * Compare the committed baseline with the baseline detect-secrets rewrote.
 * `added` is a hash the scan found that the file baseline did not list.
 * `stale` is a hash the baseline still lists after the scan no longer finds it.
 */
export function classifySecretScanUpdate(committedPairs, scannedPairs) {
  const added = secretPairGrowth(scannedPairs, committedPairs);
  const stale = secretPairGrowth(committedPairs, scannedPairs);
  const lines = [...added.map(secretGrowthMessage), ...stale.map(secretStaleMessage)];
  return { failed: lines.length > 0, text: lines.join('\n') };
}

export function secretGrowthMessage(pair) {
  return `${pair.file} (${pair.hashed}) was added to .secrets.baseline. Remove the secret. The baseline only shrinks, so do not add a hashed_secret to silence the scan.`;
}

export function secretStaleMessage(pair) {
  return `${pair.file} (${pair.hashed}) is still in .secrets.baseline, but the scan no longer finds that secret in the file. Remove that entry from .secrets.baseline. A leftover hash lets the same secret back into the file without failing.`;
}

export function newSecretMessage() {
  return 'detect-secrets found a new secret. Remove it. Do not add it to .secrets.baseline; that baseline only shrinks.';
}

export function prettierUnformattedMessage(file) {
  return `${file} is not formatted. Run \`npx prettier --write ${file}\` from action/ to fix it. Do not add the file to quality-baseline.json; that baseline only shrinks.`;
}

export function prettierStaleMessage(file) {
  return `${file} is already formatted. Remove it from the prettier entries in quality-baseline.json. The baseline only shrinks.`;
}

export function prettierMissingMessage(file) {
  return `${file} is in the prettier baseline but is not a checked file. Remove that entry from quality-baseline.json. The baseline only shrinks.`;
}

export function unusedStaleMessage(file) {
  return `${file} no longer has an unused local or parameter. Remove it from the unused entries in quality-baseline.json. The baseline only shrinks.`;
}

export function secretReasonMissingMessage(file) {
  return `${file} is in .secrets.baseline without a reason. Add a secrets entry with a reason in quality-baseline.json, or remove the finding from .secrets.baseline if the line is gone.`;
}

export function secretReasonStaleMessage(file) {
  return `${file} is documented in quality-baseline.json but is not in .secrets.baseline anymore. Remove that secrets entry. The baseline only shrinks.`;
}

/**
 * Rewrite tsc output so unused-symbol failures name the fix, and so files
 * already in the unused baseline do not fail while they still have that finding.
 */
export function classifyTypecheckOutput(output, unusedPaths, tscStatus) {
  const allowed = new Set(unusedPaths);
  const seen = new Set();
  const lines = [];
  let failed = false;
  let unexplained = false;

  for (const line of String(output).split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || TSC_SUMMARY.test(trimmed)) continue;

    const match = TSC_DIAGNOSTIC.exec(trimmed);
    if (!match) {
      lines.push(line);
      if (tscStatus !== 0) unexplained = true;
      continue;
    }

    const [, file, lineNo, col, code, message] = match;
    if (code === 'TS6133' && allowed.has(file)) {
      seen.add(file);
      continue;
    }
    if (code === 'TS6133') {
      failed = true;
      lines.push(
        `${file}(${lineNo},${col}): error TS6133: ${message} Remove the unused local or parameter.`
      );
      continue;
    }
    failed = true;
    lines.push(trimmed);
  }

  const stale = unusedPaths.filter(file => !seen.has(file));
  for (const file of stale) {
    failed = true;
    lines.push(unusedStaleMessage(file));
  }

  if (unexplained) failed = true;
  return { failed, text: lines.join('\n') };
}
