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
- **Vercel** — static output; `vercel.json` is the single source for headers, redirects and caching.
  The archived Cloudflare path lives in `ops/cloudflare/` and is not production.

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
pnpm headers          # security-header contract
pnpm lighthouse:ci    # Lighthouse budgets over dist/
pnpm seo              # HTML/SEO contract over dist/
```

Node 26 and pnpm 12.5.1 are pinned by `.nvmrc` and `package.json`.

## Structure

```text
src/
  components/            home sections and UI primitives (.astro)
  content/legal/*.md     privacy, terms and Google sign-in copy
  content.config.ts      Content Collection schemas (Zod)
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
  robots.txt
  .well-known/security.txt
  site.webmanifest
  fonts/ logos/ og/ icons/ oauth/
e2e/                     Playwright smoke, responsive, axe and design snapshots
ops/cloudflare/          archived Cloudflare path, not production
scripts/check-links.mjs  internal link checker
scripts/check-headers.mjs security-header contract
PLAN.md                  original rebuild plan and acceptance criteria
REBUILD-PLAN.md          advanced rebuild, security and operations plan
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

Legal copy lives in `src/content/legal/*.md` and is validated by `src/content.config.ts` with Zod.
Edit the Markdown, not the page shell; the pages render `<Content />` inside the existing layout.
Product metadata and marketing copy stay in `src/data/areas.ts` because they are structured,
cross-referenced data already validated with Zod — not long-form prose.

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
ship an SVG mark, so those two products use the site's geometric product mark. The old
`/products/remembera/` URL permanently redirects to `/products/remembra/` through `vercel.json`.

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
- Hashed assets are immutable; HTML is served with host revalidation. If edge HTML caching is
  wanted, set `Cache-Control` for HTML in `vercel.json` and keep `/_astro/(.*)` immutable.
- Native Speculation Rules prefetch and prerender product links.
- Lighthouse 13 medians of three runs per page on 8 December 2026. The CI gate takes the median
  because a shared runner adds noise. Current clean medians:

  | Page        | Perf | A11y | Best practices | SEO | LCP     | TBT    |
  | ----------- | ---- | ---- | -------------- | --- | ------- | ------ |
  | Home        | 99   | 100  | 100            | 100 | 1.016 s | 112 ms |
  | Products    | 100  | 100  | 100            | 100 | 0.996 s | 4 ms   |
  | OmniCloud   | 100  | 100  | 100            | 100 | 1.010 s | 0 ms   |
  | OmniCode    | 100  | 100  | 100            | 100 | 0.996 s | 2 ms   |
  | OmniHilbras | 100  | 100  | 100            | 100 | 0.989 s | 2 ms   |
  | Remembra    | 99   | 100  | 100            | 100 | 1.069 s | 125 ms |
  | SDK         | 99   | 100  | 100            | 100 | 1.036 s | 109 ms |
  | Google      | 100  | 100  | 100            | 100 | 0.995 s | 0 ms   |
  | Privacy     | 100  | 100  | 100            | 100 | 1.018 s | 0 ms   |
  | Terms       | 100  | 100  | 100            | 100 | 0.983 s | 0 ms   |

  The gate fails below 90 performance, 1.8 s LCP, 400 ms TBT, or 0.05 CLS, and below 100 for
  accessibility, best practices and SEO. CLS is 0 on every page. If Lighthouse cannot find Chrome
  locally, set `CHROME_PATH` to a Chromium binary.

## Security

- TLS 1.3; HSTS `max-age=63072000; includeSubDomains; preload` on `www`. The apex 308 still sends
  only `max-age`, so the domain is not submitted to hstspreload.org; details in [`ops/DNS.md`](ops/DNS.md).
- DNSSEC is enabled; zone records validate (the Vercel CNAME target is unsigned). CAA allows Let's
  Encrypt and Google Trust Services. Cloudflare Email Routing forwards `support@`, `privacy@`,
  `legal@`, `security@` and `dmarc@` to a verified destination, with SPF, DKIM and DMARC in place.
- Strict CSP: `script-src 'self' 'sha256-…'`, `style-src 'self'`, `object-src 'none'`,
  `base-uri 'none'`, `form-action 'none'`, `frame-ancestors 'none'` — no inline executable scripts
  or styles. The single hash allows only the inline Speculation Rules; `pnpm seo` recomputes it.
- No cookies, no third-party scripts, no client analytics, no client-side secrets.
- `security.txt`, `nosniff`, `DENY` framing, referrer and permissions policy, COOP/CORP/COEP.
- Latest passive ZAP baseline and accepted findings: [`ops/SECURITY-BASELINE.md`](ops/SECURITY-BASELINE.md).
- Dependencies are pinned; CI uses a frozen lockfile, least-privilege `contents: read`, and runs
  `pnpm headers` so the security-header contract cannot silently regress.
- `security.yml` runs gitleaks over the full history, CodeQL, `pnpm audit`, a CycloneDX SBOM and a
  weekly ZAP passive baseline. Dependabot opens monthly dependency and action updates.
- Report a vulnerability privately as described in [SECURITY.md](SECURITY.md); never open a public
  issue for a suspected vulnerability.

If you add a contact form later, use a Worker + Turnstile + Resend rather than adding a database.
Private pages belong behind the host's access control (Vercel Authentication) or a separate app;
the site itself has no backend.

## Deploy

Production is **Vercel**, linked to `main`. `vercel.json` is the single source for the Astro preset,
`dist` output, security headers, immutable `_astro` caching and the Remembra redirects. Pull
requests get preview deployments; production deploys only from `main`.

The old Cloudflare Pages path is archived under `ops/cloudflare/` and is not production. Do not run
two hosts against `www.hilbras.com`; it creates header, cache and rollback drift.

### Rollback

1. Vercel → Project → Deployments → select the last known-good production deployment.
2. **Promote to Production** (or `vercel rollback <deployment-url>`).
3. Verify:
   - `curl -fsS https://www.hilbras.com/ | grep -q "Build. Connect. Create."`
   - `curl -fsS https://www.hilbras.com/google/ | grep -q "Google sign-in"`
4. Record the deployment URL and time in the incident notes.

There are no database migrations, so a static rollback is immediate. Test this path once before
launch and quarterly afterwards. Drill performed on 8 December 2026: production `53eb8a2` was rolled
back to `f50d9b1`, `/` and `/google/` were verified, and `53eb8a2` was promoted back.

### Monitoring and SLO

- External uptime monitor for `/` and `/google/`, two regions, 60-second interval, alerting to
  email **and** phone. `.github/workflows/uptime.yml` runs every five minutes and pushes failures to
  ntfy via the `NTFY_TOPIC` secret; that is a stopgap pager, not an SLA monitor.
- Public status page: **https://status.hilbras.com/** — the Cloudflare Worker in
  [`ops/status-worker/`](ops/status-worker) checks the site on request and renders live status.
  A failing check is visible there; the ntfy push still comes from the GitHub uptime workflow.
- Vercel deployment notifications for failed builds and failed promotions.
- TLS expiry alert at 14 days; certificate renewal is host-managed.
- SLO: 99.9% availability for `/` and `/google/` over 30 days (about 43 minutes of error budget).
- Optional log drain with 30-day retention for incident review. No client analytics.
- DNS, email, CAA, DNSSEC and HSTS-preload audit with exact remediation: [`ops/DNS.md`](ops/DNS.md).

### Incident runbook

Acknowledge → check the status page and host → roll back if the incident started with a deploy →
verify `/` and `/google/` → write a short post-mortem within 48 hours. Escalate platform incidents
to Vercel support; keep the last 10 production deployments available.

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

`e2e/design.spec.ts` adds design regression: full-page snapshots of the home page at 320/375/768/1440
px in both themes, every product page, the products index, 404, privacy, terms and Google sign-in at
mobile and desktop, with a 1% pixel tolerance. The decorative particle canvas is excluded because
its positions are random.

`pnpm headers` asserts the security-header contract in `vercel.json`: HSTS, CSP directives, framing,
referrer and permissions policy, COOP/CORP, immutable `_astro` caching, the Remembra redirects and
that the archived Cloudflare path has not leaked back into production.
