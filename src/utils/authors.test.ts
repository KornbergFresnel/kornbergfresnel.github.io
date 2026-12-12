import { describe, expect, it } from 'vitest';

import type { CoauthorMap } from './authors';
import { linkAuthors, visibleAuthorCount } from './authors';

const coauthors: CoauthorMap = {
  Podolsky: { url: 'https://example.com/podolsky', scholar: 'abc123' },
  Rosen: { url: 'https://example.com/rosen' },
  Müller: { url: 'https://example.com/muller' },
};

describe('linkAuthors', () => {
  it('returns empty array for empty input', () => {
    expect(linkAuthors([], coauthors, 'Einstein')).toEqual([]);
  });

  it('marks self by last name match (case-insensitive)', () => {
    const result = linkAuthors(['Albert Einstein'], coauthors, 'Einstein');
    expect(result[0].isSelf).toBe(true);
    expect(result[0].url).toBeUndefined();
  });

  it('marks self with different casing', () => {
    const result = linkAuthors(['Albert EINSTEIN'], coauthors, 'einstein');
    expect(result[0].isSelf).toBe(true);
  });

  it('does not mark self when authorLastName is empty', () => {
    const result = linkAuthors(['Albert Einstein'], coauthors, '');
    expect(result[0].isSelf).toBe(false);
  });

  it('does not mark another author who shares the last name', () => {
    const result = linkAuthors(['Yuxiang Zhou', 'Ming Zhou'], {}, 'Zhou', 'Ming');
    expect(result[0].isSelf).toBe(false);
    expect(result[1].isSelf).toBe(true);
  });

  it('matches an initialised first name', () => {
    const result = linkAuthors(['M. Zhou'], {}, 'Zhou', 'Ming');
    expect(result[0].isSelf).toBe(true);
  });

  it('links coauthor URL by last name', () => {
    const result = linkAuthors(['Boris Podolsky'], coauthors, 'Einstein');
    expect(result[0].url).toBe('https://example.com/podolsky');
    expect(result[0].isSelf).toBe(false);
  });

  it('links coauthor URL with accent-normalized last name', () => {
    const result = linkAuthors(['Hans Muller'], coauthors, 'Einstein');
    expect(result[0].url).toBe('https://example.com/muller');
  });

  it('preserves original name display string', () => {
    const result = linkAuthors(['Nathan Rosen'], coauthors, 'Einstein');
    expect(result[0].name).toBe('Nathan Rosen');
  });

  it('handles multiple authors in one call', () => {
    const result = linkAuthors(
      ['Albert Einstein', 'Boris Podolsky', 'Nathan Rosen'],
      coauthors,
      'Einstein',
    );
    expect(result).toHaveLength(3);
    expect(result[0].isSelf).toBe(true);
    expect(result[1].url).toBe('https://example.com/podolsky');
    expect(result[2].url).toBe('https://example.com/rosen');
  });

  it('returns isSelf=false and url=undefined for unknown authors', () => {
    const result = linkAuthors(['Max Planck'], coauthors, 'Einstein');
    expect(result[0].isSelf).toBe(false);
    expect(result[0].url).toBeUndefined();
  });

  it('handles single-word name (no last name split)', () => {
    const result = linkAuthors(['Einstein'], coauthors, 'Einstein');
    expect(result[0].isSelf).toBe(true);
  });

  it('handles empty coauthors map', () => {
    const result = linkAuthors(['Albert Einstein', 'Boris Podolsky'], {}, 'Einstein');
    expect(result[0].isSelf).toBe(true);
    expect(result[0].url).toBeUndefined();
    expect(result[1].isSelf).toBe(false);
    expect(result[1].url).toBeUndefined();
  });
});

describe('visibleAuthorCount', () => {
  const authors = linkAuthors(
    ['Author One', 'Author Two', 'Albert Einstein', 'Author Four', 'Author Five'],
    {},
    'Einstein',
  );

  it('shows every author when no limit is set', () => {
    expect(visibleAuthorCount(authors, undefined)).toBe(5);
  });

  it('uses the limit when the owner is within it', () => {
    expect(visibleAuthorCount(authors, 3)).toBe(3);
  });

  it('extends the window through the owner position', () => {
    expect(visibleAuthorCount(authors, 2)).toBe(3);
  });

  it('falls back to the limit when the owner is absent', () => {
    const others = linkAuthors(['Author One', 'Author Two', 'Author Three'], {}, 'Einstein');
    expect(visibleAuthorCount(others, 2)).toBe(2);
  });

  it('never exceeds the author list length', () => {
    expect(visibleAuthorCount(authors, 99)).toBe(5);
  });
});
