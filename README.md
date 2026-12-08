# Acrelate

**Ideas into Experiences.** Acrelate is an independent creative technology studio exploring open-source software, AI-powered tools, and interactive experiences for the web. This repository contains the studio's bilingual website.

[Visit Acrelate](https://acrelate.github.io/) · [访问中文站](https://acrelate.github.io/zh/) · [GitHub organization](https://github.com/Acrelate)

## Explore the site

| Page | What you'll find |
| --- | --- |
| [Home](https://acrelate.github.io/) | The studio's focus and selected work |
| [Work](https://acrelate.github.io/work/) | Acrelate projects and open-source tools we follow, with write-ups and source links |
| [Experiments](https://acrelate.github.io/experiments/) | A filterable gallery of playable worlds and creative technology experiments |
| [About](https://acrelate.github.io/about/) | What the studio explores and how we work |

[Christmas Wonderland](https://acrelate.github.io/ChristmasWonderland/) is an interactive winter scene built with Three.js. [SnowLine](https://acrelate.github.io/SnowLine/) is an endless downhill ski game that generates its scenery and sound in the browser.

## Develop locally

Use **Node.js 24**, the version used in CI, and npm. From the repository root:

```sh
npm ci
npm run dev
```

Open [localhost:4321](http://localhost:4321/). English pages live at the root, and Simplified Chinese mirrors them under `/zh/`.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Prepare local fonts and start the Astro development server |
| `npm run build` | Prepare fonts and generate the static website in `dist/` |
| `npm run check` | Run Astro and TypeScript diagnostics |
| `npm run preview` | Serve the latest production build locally |

Before submitting a change, run `npm run build` and `npm run check`. Use `npm run preview` to verify the production output.

## Project structure

The site uses Astro and TypeScript for static generation, Tailwind CSS for styling, and Three.js for the optional home-page animation. The home page has a static treatment for reduced motion and devices that skip the animation.

| Path | What to edit here |
| --- | --- |
| [`src/data/projects.ts`](src/data/projects.ts) | Bilingual project entries, credits, live demos, covers, and experiment filters |
| [`src/data/routes.ts`](src/data/routes.ts) | Shared page and project routes |
| [`src/i18n/ui.ts`](src/i18n/ui.ts) | Shared interface labels and language URLs |
| [`src/components/`](src/components/) | Page sections, project cards, navigation, and footer |
| [`src/styles/global.css`](src/styles/global.css) | Color and typography tokens, layouts, and motion |
| [`public/images/covers/`](public/images/covers/) | Responsive WebP covers and gallery images |
| [`brand/logo-source.png`](brand/logo-source.png) | Original Acrelate logo source |

## Add or update a project

1. Edit [`src/data/projects.ts`](src/data/projects.ts) and follow an existing entry. Give the project a unique `slug` and provide English and Simplified Chinese copy for its tagline, overview, highlights, and image alt text.
2. Set `featured: true` to include the project in the home page selection. Add `traits` such as `3d`, `interactive`, or `ai` to list it in **Experiments**. A public entry gets a detail page under `/work/<slug>/` and its Chinese equivalent.
3. Set `repo` to the canonical repository and add `demo.url` when a public demo is available. For upstream projects, include the author and license in `upstream` and link any Acrelate mirror separately with `fork`.
4. For a screenshot cover, add `<name>-960.webp` and `<name>-1600.webp` to `public/images/covers/`, using the same aspect ratio for both. In the entry, use `/images/covers/<name>` as `cover.src` and give the dimensions of the larger image. For a typographic cover, set `cover: null` and add a 1200 × 630 social preview at `public/og-<slug>.png`.
5. Preview both language routes and check that the repository and demo links open correctly.

This repository is public. Keep private project material outside the repository. The `visibility` setting controls which entries Astro renders.

## Deployment

The [GitHub Pages workflow](.github/workflows/pages.yml) installs locked dependencies, builds the site, and runs type checks on pull requests. A successful run on `main` publishes `dist/` to [acrelate.github.io](https://acrelate.github.io/). The repository's Pages source is **GitHub Actions**. Use the [Actions history](https://github.com/Acrelate/acrelate.github.io/actions) to check a deployment.
