/**
 * Photography series shown at /photography/.
 *
 * Each image can come from either:
 *   1. An Instagram post link — `instagram: 'https://www.instagram.com/p/<code>/'`
 *   2. A local file — `src: '/images/photography/<series>/01.jpg'`
 *
 * Instagram images are loaded from Instagram's public media endpoint at runtime,
 * or from a local cache after running `yarn instagram:sync`. Captions, titles,
 * summaries, and other metadata are always edited by hand in this file.
 *
 * To add a series, add an entry below. The first image is used as the cover.
 */

import { existsSync } from 'node:fs';
import { join } from 'node:path';

export type PhotoOrientation = 'landscape' | 'portrait' | 'square';

export interface PhotographyImage {
  /** Instagram post URL. Takes precedence over `src` when set. */
  instagram?: string;
  /** Optional local image path or fallback, e.g. /images/photography/tidal-memory/01.jpg */
  src?: string;
  alt: string;
  /** Short caption shown under the image on the series page. */
  caption?: string;
  /** Used by the gallery layout to choose a frame shape. */
  orientation: PhotoOrientation;
}

export interface PhotographySeries {
  slug: string;
  title: string;
  year: number;
  /** e.g. "Landscape study", "Street & architecture" */
  discipline: string;
  location: string;
  summary: string;
  description: string[];
  images: PhotographyImage[];
  /** Lower numbers appear first. */
  order: number;
  /** Optional photographer credit for sample / guest work. */
  creditName?: string;
  creditUrl?: string;
}

/** Local cache folder for images downloaded by `yarn instagram:sync`. */
export const INSTAGRAM_CACHE_DIR = '/images/photography/instagram';

/** Extract the shortcode from an Instagram post/reel URL. */
export function instagramShortcode(url: string): string | null {
  const match = url.match(/instagram\.com\/(?:p|reel|tv)\/([A-Za-z0-9_-]+)/i);
  return match?.[1] ?? null;
}

/** Public media URL for an Instagram post (redirects to the image file). */
export function instagramMediaUrl(url: string): string | null {
  const code = instagramShortcode(url);
  return code ? `https://www.instagram.com/p/${code}/media/?size=l` : null;
}

/** Local cache path for an Instagram post image, if it has been synced. */
export function instagramCachePath(url: string): string | null {
  const code = instagramShortcode(url);
  return code ? `${INSTAGRAM_CACHE_DIR}/${code}.jpg` : null;
}

/**
 * Resolve the image source for a photograph.
 * Preference: synced Instagram cache → Instagram media URL → local `src` fallback.
 */
export function imageSource(image: PhotographyImage): string {
  if (image.instagram) {
    const cached = instagramCachePath(image.instagram);
    if (cached && existsSync(join(process.cwd(), 'public', cached))) {
      return cached;
    }
    const remote = instagramMediaUrl(image.instagram);
    if (remote) return remote;
  }

  return image.src ?? '';
}

const SAM_ALIVE = {
  creditName: 'Sam Alive',
  creditUrl: 'https://www.instagram.com/samalive/',
};

export const photographySeries: PhotographySeries[] = [
  {
    slug: 'winter-line',
    title: 'Winter Line',
    year: 2020,
    discipline: 'Landscape / travel',
    location: 'Switzerland / Japan',
    summary: 'Snow, steel, and a horizon that keeps its distance.',
    description: [
      'Winter reduces a landscape to its essential lines: a railway viaduct, a lake, a mountain holding still under the sky.',
      'This series follows those lines across two countries — the hard geometry of the Alps and the quiet symmetry of Mount Fuji.',
    ],
    order: 1,
    ...SAM_ALIVE,
    images: [
      {
        instagram: 'https://www.instagram.com/p/BrRrECuHdAm/',
        alt: 'A small boat on a still lake beneath Mount Fuji',
        caption: 'Fuji, before the wind.',
        orientation: 'square',
      },
      {
        instagram: 'https://www.instagram.com/p/CBROMzGnzjJ/',
        alt: 'A red train crossing a stone viaduct in a snowy mountain valley',
        caption: 'Viaduct, winter.',
        orientation: 'portrait',
      },
    ],
  },
  {
    slug: 'city-weather',
    title: 'City Weather',
    year: 2020,
    discipline: 'Street & architecture',
    location: 'New York',
    summary: 'Fog, crosswalks, and the soft edges of a hard city.',
    description: [
      'New York in bad weather is still New York: the grid holds, the light diffuses, and people keep moving.',
      'These frames look for the moments when the city softens without slowing down.',
    ],
    order: 2,
    ...SAM_ALIVE,
    images: [
      {
        instagram: 'https://www.instagram.com/p/B9mJw5kHyuS/',
        alt: 'A long New York avenue lined with tall buildings under a pale sky',
        caption: 'Avenue, low cloud.',
        orientation: 'portrait',
      },
      {
        instagram: 'https://www.instagram.com/p/CHF5kMonHYd/',
        alt: 'A bridge disappearing into fog above a lit highway at dusk',
        caption: 'Bridge in fog.',
        orientation: 'portrait',
      },
      {
        instagram: 'https://www.instagram.com/p/CHDWlSynBwh/',
        alt: 'A brownstone building with autumn leaves and a person walking past',
        caption: 'Autumn, brownstone.',
        orientation: 'portrait',
      },
      {
        instagram: 'https://www.instagram.com/p/BrMeb6znzxA/',
        alt: 'An aerial view of a crowded crosswalk',
        caption: 'Crosswalk, from above.',
        orientation: 'square',
      },
    ],
  },
  {
    slug: 'faces-in-transit',
    title: 'Faces in Transit',
    year: 2018,
    discipline: 'Street portrait',
    location: 'Japan / New York',
    summary: 'Brief portraits made in transit — a tram window, a turning season.',
    description: [
      'Most of these faces last only a few seconds: a passenger framed by a tram window, a passer-by caught in autumn light.',
      'The camera is less a portrait studio than a way of paying attention.',
    ],
    order: 3,
    ...SAM_ALIVE,
    images: [
      {
        instagram: 'https://www.instagram.com/p/BrPGlInHdDo/',
        alt: 'A woman looking out of a yellow tram window',
        caption: 'Window seat, yellow tram.',
        orientation: 'square',
      },
      {
        instagram: 'https://www.instagram.com/p/BrJ8AEXH27Z/',
        alt: 'A portrait of a woman surrounded by autumn leaves',
        caption: 'Autumn portrait.',
        orientation: 'square',
      },
    ],
  },
];
