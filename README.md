# Hilbras

The Hilbras company site: a static, content-led marketing site for five independent products.

- [Hilbras SDK](https://github.com/Hilbras/Hilbras-ai-sdk)
- [OmniCode](https://github.com/Hilbras/OmniCode)
- [OmniHilbras](https://github.com/Hilbras/OmniHilbras)
- [Remembra](https://github.com/Hilbras/Remembra)
- [OmniCloud](https://github.com/Hilbras/OmniCloud)

The design language is carried over from the existing Hilbras/OmniHilbras family: gold on
cream/near-black, Geist, a 72rem shell, hairline cards, light/dark themes, and a restrained
particle field.

## Stack

- **Astro 7** — static output, no framework islands.
- **Tailwind CSS 4** — design tokens in `src/styles/globals.css`.
- **TypeScript** — strict; content is typed and validated with Zod at build time.
- **Vanilla TypeScript** — theme, navigation, reveal and the particle field. No React runtime.
- **Cloudflare Pages / Workers static assets** — any static host works; `_headers` and
  `wrangler.toml` are included for Cloudflare.

## Commands

```bash
pnpm install
pnpm dev              # local dev server
pnpm build            # production build to dist/
pnpm preview          # serve dist/
pnpm check            # astro check (types + Astro diagnostics)
pnpm lint             # ESLint
pnpm format           # Prettier
pnpm format:check     # Prettier check (CI)
pnpm test             # Vitest content tests
pnpm test:e2e         # Playwright smoke, responsive and axe tests
pnpm links            # internal link check over dist/
pnpm lighthouse:ci    # Lighthouse budgets over dist/
```

Node 26 and pnpm 12.5.1 are pinned by `.nvmrc` and `package.json`.

## Structure

```text
src/
  components/            home sections and UI primitives (.astro)
  data/                  site copy, areas, products, stages, marks, logos
  layouts/BaseLayout.astro
  lib/structured-data.ts JSON-LD graph builders
  pages/
    index.astro
    products/index.astro
    products/[slug].astro
    privacy.astro
    terms.astro
    google.astro
    404.astro
  scripts/               theme/nav/reveal (ui.ts) and particles.ts
  styles/globals.css
public/
  _headers               CSP, HSTS, cache policy (Cloudflare)
  robots.txt
  .well-known/security.txt
  site.webmanifest
  fonts/ logos/ og/ icons/
e2e/                     Playwright smoke, responsive, axe and screenshots
scripts/check-links.mjs  internal link checker
PLAN.md                  rebuild plan and acceptance criteria
```

## Content

`src/data/areas.ts` is the single source of truth for products and areas. It validates at module
load and fails the build when:

- an area points at a missing product,
- a product points at a missing area,
- a product is not listed in its primary area,
- a stage has no products (which would render an empty band),
- ids are duplicated.

The five products map to three areas and three connection stages:

| Area                     | Products                           |
| ------------------------ | ---------------------------------- |
| AI Infrastructure        | Hilbras SDK, OmniHilbras, Remembra |
| Developer Infrastructure | Hilbras SDK, OmniCode              |
| Platforms                | OmniCloud                          |

| Stage        | Products              |
| ------------ | --------------------- |
| Foundation   | Hilbras SDK           |
| Intelligence | OmniHilbras, Remembra |
| Application  | OmniCode, OmniCloud   |

Counts, number words and the "areas overlap" sentence are derived from the data. Do not hand-write
them in components.

### Current releases

| Product     | Release | Install                                     |
| ----------- | ------- | ------------------------------------------- |
| Hilbras SDK | 4.0.6   | `npm install @hilbras/sdk`                  |
| OmniHilbras | 4.14.5  | `npm i -g @hilbras/omnihilbras`             |
| Remembra    | 5.7.1   | `npm install -g @hilbras/remembra`          |
| OmniCode    | 1.7.4   | `npm install -g @hilbras/omnicode`          |
| OmniCloud   | 1.0.0   | `docker compose up -d` (self-hosted source) |

Product facts are taken from the published packages and the current repositories as of
2026-12-06. OmniCloud's 1.0 codebase is self-hosted and has no npm release, so its page shows a
Docker install instead of an npm package.

Brand logos come from the projects themselves: OmniCode, OmniHilbras and OmniCloud ship SVG marks,
now used in product cards, navigation and product headers. The SDK and Remembra repositories do not
ship an SVG mark, so those two products use the site's geometric product mark. The old `/products/remembera/` URL 301-redirects to `/products/remembra/`
through `public/_redirects`.

### Add or update a product

1. Add/update the entry in `rawProducts` in `src/data/areas.ts` (published facts as of 2026-12-06).
2. Add the product id to the relevant `areas[].products` list (and its primary `area`).
3. Add the id to a stage, or create a new stage with at least one product.
4. Add a brand logo in `public/logos/` and map it in `src/data/logos.ts` if one exists; otherwise the
   geometric mark is used.
5. Add an OG image at `public/og/<id>.png` (1200×630).
6. Run `pnpm test`, `pnpm check`, `pnpm build`.

## Design tokens

The old site referenced `bg-gold-soft` and `text-2xs` without registering them, so the compiled CSS
silently omitted them. Both are now registered in the `@theme inline` block, and the mono font is
wired to the self-hosted `Geist Mono` family rather than falling back to system monospace. If you
add a new token, register it in `src/styles/globals.css` or it will not exist in the output.

## Performance and delivery

- Static HTML; 5–7 KB of JavaScript for theme/nav/reveal. The particle field is loaded after the
  page is idle on wider screens, skipped on phones, and skipped for reduced motion.
- Fonts: two self-hosted Geist subsets, preloaded. No third-party font or analytics requests.
- Hashed assets are immutable; HTML is edge-cached with stale-while-revalidate.
- Native Speculation Rules prefetch and prerender product links.
- Single Lighthouse 13 runs on the home page have scored 99-100 with LCP near 1.0 s. The CI gate
  takes the median of three runs per page because a shared runner adds noise. Final clean medians:

  | Page        | Perf | A11y | Best practices | SEO | LCP    | TBT    |
  | ----------- | ---- | ---- | -------------- | --- | ------ | ------ |
  | Home        | 95   | 100  | 100            | 100 | 1.45 s | 270 ms |
  | Products    | 100  | 100  | 100            | 100 | 1.33 s | 42 ms  |
  | OmniCloud   | 99   | 100  | 100            | 100 | 1.16 s | 114 ms |
  | OmniCode    | 92   | 100  | 100            | 100 | 1.07 s | 355 ms |
  | OmniHilbras | 99   | 100  | 100            | 100 | 1.45 s | 86 ms  |
  | Remembra    | 93   | 100  | 100            | 100 | 1.17 s | 268 ms |
  | SDK         | 98   | 100  | 100            | 100 | 1.71 s | 94 ms  |

  The gate fails below 90 performance, 1.8 s LCP, 400 ms TBT, or 0.05 CLS, and below 100 for
  accessibility, best practices and SEO. CLS is 0 on every page.

## Security

- TLS 1.3 + HSTS preload (configure DNS and subdomains before enabling preload).
- Strict CSP: `script-src 'self'`, `style-src 'self'`, no inline executable scripts or styles.
- No cookies, no third-party scripts, no client-side secrets.
- `security.txt`, `nosniff`, `DENY` framing, referrer and permissions policy.
- Dependencies are pinned; CI uses a frozen lockfile and least-privilege `contents: read`.

If you add a contact form later, use a Worker + Turnstile + Resend rather than adding a database.
Private pages should go behind Cloudflare Access; the site itself has no backend.

## Deploy

Cloudflare Pages/Workers:

```bash
pnpm build
pnpm exec wrangler pages deploy dist --project-name hilbras-site
```

Or connect the repository and use `dist` as the build output. `public/_headers` is copied into
`dist/` and is applied by Cloudflare automatically.

Vercel is supported too: `vercel.json` selects the Astro preset, `dist` as the output, the same
CSP/security headers, immutable `_astro` caching and the Remembra redirect. The existing Vercel
project was created as a Next.js project; set its Framework Preset to Astro (or redeploy with the
`vercel.json` in place) before the first successful preview.

For the included manual workflow, add these repository secrets and run **Actions → deploy**:

- `CLOUDFLARE_API_TOKEN` — a token with Cloudflare Pages edit permission.
- `CLOUDFLARE_ACCOUNT_ID` — the account that owns the Pages project.

The workflow checks, tests, builds and link-checks before deploying, and only runs when triggered
manually.

## Verification

`pnpm test:e2e` asserts:

- the home page, five product cards, canonical and a single JSON-LD graph,
- the design tokens (`text-2xs` is 10 px, `bg-gold-soft` is not transparent),
- light/dark toggle,
- mobile navigation,
- product metadata, install block and related products,
- the 404 status,
- axe (WCAG 2 A/AA) with no serious or critical violations,
- no horizontal overflow at 320/375/768/1440 px in both themes,
- screenshots under `test-results/`.
