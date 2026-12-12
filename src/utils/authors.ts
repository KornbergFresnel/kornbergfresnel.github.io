/**
 * Author name processing utilities for publication lists.
 *
 * Supports co-author URL linking via coauthors.yml and self-identification
 * by last name match.
 */

export interface AuthorLink {
  /** Display name exactly as it appears in the author list. */
  name: string;
  /** Profile URL from coauthors.yml, if matched. */
  url?: string;
  /** True when the last name matches the site owner's configured last name. */
  isSelf: boolean;
}

/** One entry in coauthors.yml (keyed by last name). */
export interface CoauthorEntry {
  /** Author's personal or lab website URL. */
  url?: string;
  /** Google Scholar user ID. */
  scholar?: string;
  /** ORCID iD. */
  orcid?: string;
}

/** Parsed structure of src/data/coauthors.yml. */
export type CoauthorMap = Record<string, CoauthorEntry>;

/** Strip Unicode combining diacritics and lowercase a string for comparison. */
function normalizeForMatch(str: string): string {
  return str
    .normalize('NFD')
    .replace(/\p{Mn}/gu, '')
    .toLowerCase()
    .trim();
}

/** Compare first names, accepting a single initial ("M." / "M") on either side. */
function firstNamesMatch(authorFirst: string, ownerFirst: string): boolean {
  const a = normalizeForMatch(authorFirst).replace(/\./g, '');
  const o = normalizeForMatch(ownerFirst).replace(/\./g, '');
  if (!a || !o) return false;
  if (a === o) return true;
  if (a.length === 1 || o.length === 1) return a[0] === o[0];
  return false;
}

/**
 * Annotate a list of author name strings with profile URLs and self-identification.
 *
 * Looks up each author's last name in coauthors.yml for a profile URL.
 * Matching is case- and accent-insensitive.
 *
 * @param authorList       Names in "First Last" format (output of getAuthors()).
 * @param coauthors        Parsed coauthors.yml data.
 * @param authorLastName   Site owner's last name for self-identification.
 * @param authorFirstName  Owner's first name; when given, disambiguates authors
 *                         who share the same last name (e.g. Yuxiang Zhou vs Ming Zhou).
 */
export function linkAuthors(
  authorList: string[],
  coauthors: CoauthorMap,
  authorLastName: string,
  authorFirstName = '',
): AuthorLink[] {
  const normOwner = normalizeForMatch(authorLastName);
  const ownerFirst = authorFirstName.trim().split(/\s+/)[0] ?? '';
  return authorList.map((author) => {
    const parts = author.trim().split(/\s+/);
    if (parts.length === 0) return { name: author, isSelf: false };

    const last = parts[parts.length - 1];
    const normLast = normalizeForMatch(last);

    const isSelf =
      normOwner !== '' &&
      normLast === normOwner &&
      (ownerFirst === '' || firstNamesMatch(parts[0], ownerFirst));

    // Find coauthor entry: exact key first, then accent-normalized fallback
    const entry: CoauthorEntry | undefined =
      coauthors[last] ??
      Object.entries(coauthors).find(([k]) => normalizeForMatch(k) === normLast)?.[1];

    return { name: author, url: entry?.url, isSelf };
  });
}

/**
 * Number of leading authors to display in a truncated author list.
 *
 * Never truncates before the site owner: if `maxAuthors` would hide the owner,
 * the visible window extends through the owner's position. Without a limit,
 * every author is shown.
 */
export function visibleAuthorCount(authorLinks: AuthorLink[], maxAuthors?: number): number {
  if (!maxAuthors) return authorLinks.length;
  const selfIndex = authorLinks.findIndex((author) => author.isSelf);
  return Math.min(authorLinks.length, Math.max(maxAuthors, selfIndex + 1));
}
