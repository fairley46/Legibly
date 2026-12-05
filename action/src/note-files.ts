/** Filenames Legibly writes: YYYY-MM-DD-{sha}-{persona}.md */
const NOTE_FILE_RE = /^(\d{4}-\d{2}-\d{2})-([^-]+)-(.+)\.md$/;

/**
 * Pick the newest release-note file for a persona.
 * Only accepts the date-prefixed naming convention so a planted
 * `zzz-*-{persona}.md` cannot win a lexicographic sort.
 */
export function pickLatestNoteFile(
  files: string[],
  personaName: string
): string | undefined {
  const matches = files
    .filter(f => {
      const m = f.match(NOTE_FILE_RE);
      return m !== null && m[3] === personaName;
    })
    .sort();

  return matches.length > 0 ? matches[matches.length - 1] : undefined;
}
