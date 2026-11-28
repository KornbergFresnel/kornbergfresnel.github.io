/**
 * sync-instagram.ts
 *
 * Downloads the images for every Instagram post referenced in
 * `src/data/photography.ts` into `public/images/photography/instagram/`.
 *
 * Once cached, the photography pages use the local files instead of fetching
 * from Instagram at runtime — faster, and no dependency on Instagram's CDN
 * being reachable for visitors.
 *
 * Usage:
 *   yarn instagram:sync
 *   yarn instagram:sync --force   # re-download files that already exist
 */

import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  INSTAGRAM_CACHE_DIR,
  instagramShortcode,
  photographySeries,
} from '../src/data/photography.ts';

const force = process.argv.includes('--force');
const outDir = join(process.cwd(), 'public', INSTAGRAM_CACHE_DIR.replace(/^\//, ''));
mkdirSync(outDir, { recursive: true });

const unique = new Map<string, { instagram: string; series: string }>();

for (const series of photographySeries) {
  for (const image of series.images) {
    if (!image.instagram) continue;
    const code = instagramShortcode(image.instagram);
    if (!code) {
      console.warn(`⚠ Could not parse Instagram URL in ${series.slug}: ${image.instagram}`);
      continue;
    }
    if (!unique.has(code)) {
      unique.set(code, { instagram: image.instagram, series: series.slug });
    }
  }
}

if (unique.size === 0) {
  console.log('No Instagram post URLs found in src/data/photography.ts — nothing to sync.');
  process.exit(0);
}

let downloaded = 0;
let skipped = 0;
let failed = 0;

console.log(`\nSyncing ${unique.size} Instagram image(s) → public${INSTAGRAM_CACHE_DIR}\n`);

for (const [code, entry] of unique) {
  const destination = join(outDir, `${code}.jpg`);

  if (!force && existsSync(destination)) {
    skipped++;
    console.log(`· ${code} — already cached`);
    continue;
  }

  const url = `https://www.instagram.com/p/${code}/media/?size=l`;

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36',
      },
      redirect: 'follow',
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.startsWith('image/')) {
      throw new Error(`unexpected content type: ${contentType || 'unknown'}`);
    }

    const buffer = Buffer.from(await response.arrayBuffer());
    writeFileSync(destination, buffer);
    downloaded++;
    console.log(`✓ ${code} — ${Math.round(buffer.length / 1024)} KB`);
  } catch (error) {
    failed++;
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`✗ ${code} — ${message} (${entry.instagram})`);
  }
}

console.log(`\nDone: ${downloaded} downloaded, ${skipped} skipped, ${failed} failed.`);
if (failed > 0) process.exitCode = 1;
