export interface BaselineEntry {
  path: string;
  reason: string;
}

export interface QualityBaseline {
  prettier: BaselineEntry[];
  unused: BaselineEntry[];
  secrets: BaselineEntry[];
}

export interface SecretPair {
  file: string;
  hashed: string;
}

export interface TypecheckClassification {
  failed: boolean;
  text: string;
}

export function parseQualityBaseline(json: string): QualityBaseline;
export function baselineGrowth(currentPaths: string[], parentPaths: string[] | null): string[];
export function baselineGrowthMessage(kind: string, file: string): string;
export function classifyTypecheckOutput(
  output: string,
  unusedPaths: string[],
  tscStatus: number
): TypecheckClassification;
export function prettierUnformattedMessage(file: string): string;
export function secretPairGrowth(current: SecretPair[], parent: SecretPair[] | null): SecretPair[];
export function classifySecretScanUpdate(
  committedPairs: SecretPair[],
  scannedPairs: SecretPair[]
): { failed: boolean; text: string };
export function secretStaleMessage(pair: SecretPair): string;
export function secretPairs(baseline: {
  results?: Record<string, { hashed_secret: string }[]>;
}): SecretPair[];
export function newSecretMessage(): string;
export function unusedStaleMessage(file: string): string;
