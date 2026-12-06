# Hilbras site rebuild — plan

## Status (2026-12-06)

Implemented and verified in `Hilbras/`:

- **Astro 7 static site** with 8 pages: home, products index, five product pages, 404.
- **Design system ported** with the missing `gold-soft` and `text-2xs` tokens registered, the
  self-hosted Geist Mono family actually applied, and motion/paint reduced on phones.
- **Typed content** for exactly five products, three areas, and three stages, validated with Zod.
  Broken references, duplicate ids, and empty stages fail the build.
- **SEO layer**: one canonical, one JSON-LD graph, one H1, per-page OG images, sitemap, robots and
  a noindex 404. Product and home descriptions are within SERP length.
- **Security**: strict CSP with no inline executable scripts or styles, HSTS, frame/referrer/
  permissions policy, `security.txt`, no cookies or third-party requests.
- **Delivery**: Cloudflare `_headers`, immutable asset caching, `wrangler.toml`.
- **Quality gates**: `astro check` (0/0/0), ESLint, Prettier, 7 Vitest content tests, internal link
  checker, 15 Playwright/responsive/axe tests, and a median-of-three Lighthouse CI gate.
- **Content refresh**: product pages now use the published packages and current repositories:
  SDK 4.0.6, OmniHilbras 4.14.5, Remembra 5.7.1, OmniCode 1.7.4 and the OmniCloud 1.0 Docker
  release. Remembra is spelled correctly and its old URL redirects.
- **Logos**: the OmniCode, OmniHilbras and OmniCloud SVG marks are used in cards, navigation,
  the connection map and product headers. SDK and Remembra have no SVG in their repositories, so
  they use the geometric product mark.
- **Performance**: 5–7 KB of JavaScript, self-hosted fonts, desktop-only particle motion, deferred
  below-the-fold layout. Lighthouse 13 mobile home: 100 across all four categories, LCP ~1.0 s,
  TBT 0 ms. Median-of-three CI gate passed on all seven canonical pages: 91–100 performance,
  100 accessibility/best-practices/SEO, LCP 1.07–1.71 s, CLS 0.

Remaining external step: deploying needs a Cloudflare account/project. No backend, database, auth,
forms, or CMS is part of this site. A sub-agent bot-colour demo would be a new feature, not a port.

Rebuild `Hilbras.old` as a static, high-performance Astro site with the same visual design and layouts, for five products:

1. Hilbras SDK
2. OmniCode
3. OmniHilbras
4. Remembra
5. OmniCloud

## Definition of done

- A production build in `Hilbras/` that renders the home page and one page per product with the old design and layout language.
- No framework JavaScript on static content; only small vanilla scripts for theme, navigation, reveal, and the particle field.
- Content is typed and cross-reference validated at build time; broken area/stage/product links fail the build.
- SEO: canonical metadata, per-page OG/Twitter data, one JSON-LD graph per page, sitemap, robots, custom 404.
- Security: TLS/HSTS-ready headers, strict CSP with no inline scripts, no cookies, no third-party requests, `security.txt`.
- Quality gates: `astro check`, ESLint, Prettier, Vitest content tests, link check, Lighthouse CI budgets, GitHub Actions.
- Visual parity at 375 / 768 / 1440 px in light and dark themes.

## Stack

| Layer           | Choice                                          |
| --------------- | ----------------------------------------------- |
| Framework       | Astro 7 (static output, no islands)             |
| Styling         | Tailwind CSS 4 via `@tailwindcss/vite`          |
| Language        | TypeScript strict                               |
| Content         | Typed TS data + Zod validation at module load   |
| Fonts           | Self-hosted Geist / Geist Mono (existing woff2) |
| Images          | Existing SVG/PNG assets; build-time OG images   |
| Hosting         | Cloudflare Pages / Workers static assets        |
| Package manager | pnpm 12, Node 26                                |

## Content model

### Areas (3)

- **AI Infrastructure** — Hilbras SDK, OmniHilbras, Remembra
- **Developer Infrastructure** — Hilbras SDK, OmniCode
- **Platforms** — OmniCloud

### Stages (3)

- **Foundation** — Hilbras SDK
- **Intelligence** — OmniHilbras, Remembra
- **Application** — OmniCode, OmniCloud

Every area has at least one product, every stage has at least one product, and every product belongs to at least one area. The counts and copy are derived, never hand-written.

### Product records

Each product carries: id, name, area, stage, summary, description, kind, status, repository, documentation, npm package/version/install/license/verified, mark, page tagline/meta description/docs, and positioning/capabilities.

Versions come from the published packages where available:

- `@hilbras/sdk` 4.0.6
- `@hilbras/omnicode` 1.7.4
- `@hilbras/omnihilbras` 4.14.5
- `@hilbras/omnicloud` 0.6.0 (the current self-hosted 1.0.0 codebase ships via Docker, not npm)
- `@hilbras/remembra` 5.7.1

## Phases

### 0. Plan and scaffold

- `PLAN.md`, `package.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore`, `.nvmrc`.
- Install Astro, Tailwind, Zod, sitemap integration.
- Acceptance: `pnpm install` succeeds and `pnpm astro --version` reports Astro 7.

### 1. Design system

- Port `globals.css`: colour, type, spacing, components.
- Fix the old token gaps: register `gold-soft`, `glow`, `gold-mid`, `gold-border`, and `text-2xs`; use the self-hosted font families directly.
- Acceptance: compiled CSS contains every utility used.

### 2. Content layer

- `src/data/*` for site copy, areas, products, stages, marks, logos.
- Zod schemas and a cross-reference validator that throws on:
  missing area, missing product, empty stage, duplicate id, unknown mark/logo.
- Derive counts, number words, and sentence casing.
- Acceptance: valid data builds; an intentionally broken fixture fails with a useful error.

### 3. Layout and interactions

- `BaseLayout.astro`: head, skip link, header, footer, theme init, particle canvas.
- Vanilla scripts: theme toggle, nav dropdown/mobile menu, reveal observer, lazy particles.
- Acceptance: keyboard and no-JS fallbacks work; no inline scripts (CSP-safe).

### 4. Home sections

- Navbar, Hero, Ecosystem, Products, ConnectionMap, Technology, Audiences, Philosophy, Vision, About, FinalCta, Footer.
- Acceptance: all 10 sections render from data, no empty cards or bands.

### 5. Product pages

- `/products` index, `/products/[slug]`, breadcrumbs, capabilities, install block, links, related products.
- Custom `404.astro`.
- Acceptance: five product pages build; unknown slug returns 404.

### 6. SEO

- Metadata component with title template, description, canonical, OG/Twitter.
- JSON-LD `@graph` once per page: Organization, WebSite, SoftwareApplication, BreadcrumbList.
- `@astrojs/sitemap`, `robots.txt`, per-product OG images.
- Acceptance: one canonical and one JSON-LD graph per page; sitemap lists all routes.

### 7. Security and delivery

- `public/_headers` with HSTS, CSP (`script-src 'self'`), frame, referrer, permissions, COOP/CORP.
- `public/.well-known/security.txt`, `robots.txt`.
- Immutable asset caching, HTML stale-while-revalidate.
- `wrangler.toml` for Cloudflare.
- Acceptance: no inline scripts, no third-party origins, headers validate.

### 8. Quality gates

- `pnpm check`, `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm links`.
- Vitest for the content validator.
- Playwright + axe smoke test for home and one product page.
- Lighthouse CI budgets: performance >= 90, accessibility/best-practices/SEO = 100, LCP < 1.8 s, TBT < 400 ms, CLS < 0.05.
- GitHub Actions workflow.
- Acceptance: all commands pass locally and in CI.

### 9. Visual verification and handoff

- Screenshots at 375/768/1440 in light and dark; compare against the old site.
- Update `README.md` with commands, content editing, and deploy steps.
- Acceptance: visual diff reviewed; production build deployed or ready to deploy.

## Performance budgets

- Home HTML + CSS under 60 KB gzipped.
- JavaScript under 10 KB gzipped (theme/nav/reveal; particles lazy).
- Fonts: two self-hosted woff2 subsets, preloaded.
- LCP under 1.8 s on a throttled 4G profile; CLS under 0.05; INP under 100 ms.

## Connection plan

- Cloudflare anycast CDN, HTTP/3, Brotli, Early Hints.
- Hashed assets immutable; HTML edge-cached with stale-while-revalidate.
- Native Speculation Rules prefetch/prerender for product links.
- No third-party fonts, analytics scripts, or embeds.

## Responsive plan

- Mobile-first; container queries for cards; fluid `clamp()` type.
- Test matrix: 320, 375, 768, 1024, 1280, 1440, 1920.
- `dvh` units, 44 px touch targets, `prefers-reduced-motion`, `prefers-color-scheme`.

## Out of scope

- Backend, database, authentication, forms, CMS runtime.
- A sub-agent bot-colour demo; the old site has no such UI. If it is wanted, it is a separate feature with its own design.
- Product pages for Keystone, OmniNode, Studio, Hilyfy, Spectra.

## Risks

- Astro 7 is new; verify API against the installed package docs before relying on content collections.
- Visual parity depends on fixing the old token gaps, so the rebuilt site will look slightly richer (intended design) than the current degraded render.
- External versions and links can drift; the content file is the single source of truth and is easy to update.
