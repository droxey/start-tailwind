# Agent instructions

Agents working in this repository follow the baseline rules below, the decisions in CONFIG_CODING_PREFS.md, and docs/components.md.

## Baseline rules (these win over any skill)

1. HTML, Tailwind CSS v4, and vanilla JavaScript only. The build is the Tailwind standalone CLI (`./bin/tailwindcss`); never add Node, a bundler, or a framework to the build. When a skill shows React, Next.js, shadcn/ui, Framer Motion, GSAP, or an npm build step, translate the idea to semantic HTML, Tailwind utilities or `@theme` tokens in `src/input.css`, and vanilla JS.
2. WCAG 2.2 AA minimum, AAA where practical. Skills that cite WCAG 2.1 are a floor, not the target.
3. Flawless responsive layout at every width from 320 to 3840 px. Use logical properties and classes (`ms-`, `me-`, `ps-`, `pe-`), so RTL holds.
4. Agent-readable semantic HTML: landmarks, real heading order, labelled controls, stable accessible names, JSON-LD, `llms.txt`, and a deliberate AI-crawler policy in `robots.txt`.
5. Linters stay clean: html-validate, Stylelint, ESLint with better-tailwindcss, Prettier, markdownlint. Run `npm run lint` and `npm run test:e2e` before you finish.
6. Ship only `public/`. The site is English only (`en`); every page is self-canonical. Don't add hreflang alternates or language pages unless asked.
7. Internal URLs are relative (`assets/site.css`, `js/main.js`, `./`, `about/`), never root-absolute (`/assets/...`), so the site works at `/` or under any subpath such as `/start-tailwind/`. `tests/subpath.spec.js` checks this in CI, and `scripts/smoke.sh` checks the live site after each deploy. Absolute `https://` URLs belong only in canonical, `og:url`, JSON-LD, `sitemap.xml`, `robots.txt`, and `llms.txt`.
8. The Tailwind version is pinned once, in `.tailwind-version` (standalone CLI v4.3.5). The npm `tailwindcss` devDependency used by the linters must be the same exact version (`npm run lint:version`). Change both together.
9. Components: hand-build from the `@theme` tokens. HyperUI is the only approved snippet source, one snippet at a time at the pinned commit, per [docs/components.md](docs/components.md).
