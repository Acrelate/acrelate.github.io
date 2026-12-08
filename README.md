# Acrelate

The English and Simplified Chinese website for Acrelate, an independent creative technology studio.

```sh
npm ci
npm run dev
npm run build
npm run check
npm run preview
```

Use Node.js 24. The build self-hosts fonts and writes the static website to `dist/`.

Project copy, links, artwork and experiment tags are maintained in `src/data/projects.ts`. Cover and gallery images live in `public/images/covers/`. The existing brand source is in `brand/logo-source.png`.

Publish to `Acrelate/acrelate.github.io` and set the GitHub Pages source to GitHub Actions. The workflow builds pull requests and deploys successful builds from `main`.
