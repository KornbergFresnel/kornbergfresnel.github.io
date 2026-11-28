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

| Content | File |
| --- | --- |
| Site identity, navigation, socials | `src/config/site.ts` |
| About / biography | `src/data/about.mdx` |
| Publications (BibTeX) | `src/data/papers.bib` |
| News and announcements | `src/content/announcements/` |
| Blog posts | `src/content/posts/` |
| CV | `src/data/cv.yml` |
| Services | `src/pages/services.astro` |
| Images and PDFs | `public/assets/` |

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
