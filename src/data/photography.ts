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
  /**
   * Width / height. Keeps the masonry wall from reflowing while images load;
   * the browser measures the real ratio once each image is available.
   */
  aspectRatio?: number;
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

export const photographySeries: PhotographySeries[] = [
  {
    slug: 'city',
    title: 'City',
    year: 2026,
    discipline: 'Cityscape',
    location: 'Seoul · Tokyo · Guangzhou · Vienna',
    summary: 'Rooftops, crossings, and the last tram of the evening.',
    description: [
      'A city reads differently from a roof: the mess of low-rise tiles, the forced geometry of a crossing, the grid of lights that keeps a skyline awake.',
      'Most of these frames look down. One looks into a cutting, where the evening tram slides home.',
    ],
    order: 1,
    images: [
      {
        instagram: 'https://www.instagram.com/p/Danl82-zjbZ/',
        alt: 'Rooftops of low-rise houses below high-rise towers in central Seoul',
        caption: 'Rooftops, late afternoon.',
        orientation: 'portrait',
        aspectRatio: 3 / 4,
      },
      {
        instagram: 'https://www.instagram.com/p/DZGZCKBvMgw/',
        alt: 'A tram descending into a walled cutting between embankments at dusk',
        caption: 'Last tram, blue hour.',
        orientation: 'portrait',
        aspectRatio: 3 / 4,
      },
      {
        instagram: 'https://www.instagram.com/p/DAP0wHoSGX2/',
        alt: 'Shibuya crossing at dusk seen from a high building',
        caption: 'The crossing, from above.',
        orientation: 'portrait',
        aspectRatio: 4 / 5,
      },
      {
        instagram: 'https://www.instagram.com/p/CjUTzbuudrx/',
        alt: 'Night skyline with Canton Tower rising above dense residential towers',
        caption: 'The tower, after dark.',
        orientation: 'landscape',
        aspectRatio: 3 / 2,
      },
    ],
  },
  {
    slug: 'still-water',
    title: 'Still Water',
    year: 2026,
    discipline: 'Landscape',
    location: 'Hangzhou · Salzburg',
    summary: 'Two rivers that hold the sky still.',
    description: [
      'A long exposure flattens water into paper; an ordinary one keeps the ripple. Both versions ask the same thing — how much of a place is its surface.',
      'A pavilion on the lake at dusk, and a summer evening on a river where the whole town has come down to the stones.',
    ],
    order: 2,
    images: [
      {
        instagram: 'https://www.instagram.com/p/CWOOQTQpptm/',
        alt: 'A pavilion on a still lake at dusk, lit from below, with dark hills behind',
        caption: 'Pavilion, before the light goes.',
        orientation: 'landscape',
        aspectRatio: 3 / 2,
      },
      {
        instagram: 'https://www.instagram.com/p/DZONRzWTGiF/',
        alt: 'People sitting on a gravel riverbank below a wooded hill and church towers',
        caption: 'The river, at the end of a hot day.',
        orientation: 'portrait',
        aspectRatio: 3 / 4,
      },
    ],
  },
  {
    slug: 'high-places',
    title: 'High Places',
    year: 2025,
    discipline: 'Mountain landscape',
    location: 'Alps · Yading',
    summary: 'Snow, cloud, and a small green floor under both.',
    description: [
      'At altitude the weather does the composing: a summit that is there for ten minutes, a glacier sitting in its own scree, a valley floor that looks borrowed from a lower country.',
      'Three frames from above the tree line.',
    ],
    order: 3,
    images: [
      {
        instagram: 'https://www.instagram.com/p/DSxemxZDzii/',
        alt: 'A braided stream crossing a green meadow below a glaciated peak',
        caption: 'Valley floor, under the snow.',
        orientation: 'portrait',
        aspectRatio: 3 / 4,
      },
      {
        instagram: 'https://www.instagram.com/p/C0gE11kyGQ7/',
        alt: 'A horse drinking at the edge of a green lake below a snow-streaked cirque',
        caption: 'The lake, and a horse that ignored the view.',
        orientation: 'portrait',
        aspectRatio: 4 / 5,
      },
      {
        instagram: 'https://www.instagram.com/p/CtWaMObyZwu/',
        alt: 'A snow-covered summit emerging from a bank of cloud above a dark ridge',
        caption: 'Cloud on the summit.',
        orientation: 'portrait',
        aspectRatio: 4 / 5,
      },
    ],
  },
  {
    slug: 'circuit',
    title: 'Circuit',
    year: 2024,
    discipline: 'Motorsport',
    location: 'Shanghai',
    summary: 'One car, one corner, and a wall of red.',
    description: [
      'A single frame from the grandstand: panning fast enough to keep the car sharp and let the barriers go to paint.',
      'Everything audible in motorsport is missing here. What is left is speed as a direction.',
    ],
    order: 4,
    images: [
      {
        instagram: 'https://www.instagram.com/p/C6Bu1DTLigN/',
        alt: 'A Formula One car at speed, sharp against a blurred red barrier',
        caption: 'Panned, at the barrier.',
        orientation: 'portrait',
        aspectRatio: 4 / 5,
      },
    ],
  },
];
