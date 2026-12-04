# www.mingzak.com

Personal academic website of **Ming Zhou**, built with
[as-folio](https://github.com/dadangnh/as-folio) — a clean, responsive
[Astro](https://astro.build/) template for academic portfolios.

## Local development

Requires Node 24+ and Corepack (Yarn 4 is pinned by the project).

```bash
corepack enable
yarn install
yarn dev        # http://localhost:4321
yarn build      # production build in dist/
yarn preview    # preview the production build
```

Deployment URLs come from `.env` (copy `.env.example` if needed):

```dotenv
ASTRO_SITE=https://www.mingzak.com
ASTRO_BASE=
```

## Where the content lives

| Content                            | File                                                     |
| ---------------------------------- | -------------------------------------------------------- |
| Site identity, navigation, socials | `src/config/site.ts`                                     |
| About / biography                  | `src/data/about.mdx`                                     |
| Publications (BibTeX)              | `src/data/papers.bib`                                    |
| News and announcements             | `src/content/announcements/`                             |
| Blog posts                         | `src/content/posts/`                                     |
| CV                                 | `src/data/cv.yml`                                        |
| Services                           | `src/pages/services.astro`                               |
| Photography series                 | `src/data/photography.ts` + `public/images/photography/` |
| Images and PDFs                    | `public/assets/`                                         |

## Photography

The photography section lives at `/photography/`. Images can come from an
Instagram post link or a local file, while titles, summaries, and captions are
always edited by hand.

1. Edit `src/data/photography.ts`. For each photograph add either an Instagram
   post URL or a local image path:

   ```ts
   {
     instagram: 'https://www.instagram.com/p/<shortcode>/',
     alt: 'Describe the photograph',
     caption: 'Optional caption',
     orientation: 'landscape',
     aspectRatio: 3 / 2, // optional width/height; keeps the wall steady while loading
   }
   ```

2. Edit the series `title`, `year`, `discipline`, `location`, `summary`, and
   `description` in the same file.
3. Set the Instagram profile and intro in `src/config/site.ts` under
   `photography`.
4. Optional but recommended: run `yarn instagram:sync` to download Instagram
   images into `public/images/photography/instagram/`. The site then serves
   local copies (faster, and works even where Instagram is unreachable).
   Re-run after adding posts; use `yarn instagram:sync --force` to refresh.
   Commit the downloaded files if you deploy through GitHub Actions.
5. If a post is a carousel or the media endpoint fails, set `src` to a local
   image path. When both `instagram` and `src` are set, the Instagram image wins
   and `src` acts as a fallback for your own reference.

`/photography/` lays every photograph out as a masonry wall: hover (or tap, on
touch screens) shows its caption, clicking opens a fullscreen viewer with
keyboard navigation, and the floating control at the bottom-left switches
between masonry and a square grid. The choice is remembered in `localStorage`.
Each series page reuses the same wall in a fixed masonry layout.

The photographs in the repo are Ming Zhou's own work, linked from his Instagram
(@ming_zak) and cached under `public/images/photography/instagram/`. If you
reuse this site as a template, replace them with your own before publishing.

## Deployment

Pushing to `master` runs `.github/workflows/deploy.yml`, which builds the site
and publishes it with GitHub Pages. The custom domain is configured through
`public/CNAME` (`www.mingzak.com`). In the repository settings, the Pages source
must be set to **GitHub Actions**.

## About the migration

This site was migrated from the previous Jekyll/academicpages build. The old
Jekyll content remains available in git history, and old publication URLs
(`/publication/<slug>/`) redirect to the new publication pages under
`/publications/<key>/`.
