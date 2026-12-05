import { describe, it, expect } from 'vitest';
import { pickLatestNoteFile } from '../note-files.js';

describe('pickLatestNoteFile', () => {
  it('returns the newest date-prefixed file for the persona', () => {
    const files = [
      '2026-03-15-aaaa1111-vp.md',
      '2026-03-16-bbbb2222-vp.md',
      '2026-03-16-bbbb2222-customer.md',
    ];
    expect(pickLatestNoteFile(files, 'vp')).toBe('2026-03-16-bbbb2222-vp.md');
  });

  it('ignores planted non-conforming names that would win reverse sort', () => {
    const files = [
      '2026-03-16-a3f7b2c1-vp.md',
      'zzz-planted-vp.md',
      'zzzzzz-vp.md',
      'vp.md',
    ];
    expect(pickLatestNoteFile(files, 'vp')).toBe('2026-03-16-a3f7b2c1-vp.md');
  });

  it('supports hyphenated persona names', () => {
    const files = [
      '2026-03-14-deadbeef-technical-user.md',
      '2026-03-16-cafebabe-technical-user.md',
      'zzz-technical-user.md',
    ];
    expect(pickLatestNoteFile(files, 'technical-user')).toBe(
      '2026-03-16-cafebabe-technical-user.md'
    );
  });

  it('returns undefined when no conforming file exists', () => {
    expect(pickLatestNoteFile(['zzz-vp.md', 'readme.md'], 'vp')).toBeUndefined();
  });
});
