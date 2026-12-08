# Hilbras Site — Advanced Rebuild Plan

**Status:** in progress, 8 December 2026
**Scope:** rebuild the marketing site for speed, security, privacy and long-term maintainability
**Hard constraint:** the rendered frontend must keep the **same design, layouts, colours, typography and motion**. This is an internal re-platforming and hardening, not a redesign.

---

## 1. Verdict first

Do **not** replace Astro with Next.js, Nuxt, SvelteKit, WordPress or a SPA framework. The current site is already a near-ideal static marketing site: 11 pre-built pages, 5–7 KB of JavaScript, no hydration, no cookies, no third-party requests, Lighthouse 92–100, and a strict CSP that the build verifies. A framework swap would add a runtime, hydration, server attack surface and maintenance cost while making the site slower.

What the site actually needs is a **full re-platforming pass**, not a UI rewrite:

1. One canonical host and one deploy path (production is currently Vercel while the docs/workflow point at Cloudflare).
2. Production monitoring, alerts and a tested rollback.
3. Content modelled with Astro Content Collections instead of hand-maintained TS data.
4. A complete security baseline: HSTS preload, DNSSEC/CAA, email authentication, secret scanning, dependency and SBOM gates, DAST.
5. A measurable performance budget and visual-regression gate so the design cannot drift.
6. A documented operating model: SLO, on-call, incidents, quarterly drills.

Estimated effort: **10–15 working days** for one senior frontend/infra engineer. Hosting cost stays roughly **$0–20/month**; uptime monitoring and status page can start free.

### Implementation progress (merged to `main`)

- [x] Phase 0 — design baseline at 320/375/768/1440 in both themes, plus product and legal page snapshots.
- [x] Phase 2 — `vercel.json` is the single header source; Cloudflare path archived under `ops/cloudflare/`.
- [x] Phase 2 — HSTS, tighter CSP (`base-uri 'none'`, `form-action 'none'`), expanded permissions policy.
- [x] Phase 2 — CSP sha256 hash for the inline Speculation Rules; `pnpm seo` recomputes it so it cannot drift.
      This fixed a live production CSP violation that blocked prefetch/prerender on every page.
- [x] Phase 2 — `pnpm headers` contract in CI.
- [x] Phase 2 — gitleaks (full history), CodeQL, `pnpm audit`, CycloneDX SBOM, weekly ZAP baseline workflows.
- [x] Phase 2 — Dependabot, `SECURITY.md`, and GitHub Actions pinned by commit SHA.
- [x] Phase 2 — uptime workflow, rollback runbook, monitoring/SLO/incident runbook in `README.md`.
- [x] Phase 2 — COEP `require-corp`; ZAP baseline re-run tracked in `ops/SECURITY-BASELINE.md` (0 High).
- [x] OAuth branding assets tracked under `public/oauth/`.
- [x] Phase 1 — legal pages migrated to `src/content/legal/*.md` with a Zod schema; design snapshots verified.
- [x] Phase 1 — product metadata intentionally stays in `src/data/areas.ts`: it is structured, cross-referenced and already Zod-validated, not long-form prose.
- [x] Merge to `main` and production deploy verified: `/`, `/google/`, `/oauth/*.png` 200, CSP hash live, 404 and redirects correct.
- [x] Vercel Production Branch confirmed by behaviour: main-only changes appeared on `www.hilbras.com` after merge.
- [x] Uptime workflow fixed, runs every five minutes, and pushes failures to ntfy (`NTFY_TOPIC` secret).
- [x] First ZAP baseline run and post-COEP re-run: 0 High, 1 Medium accepted, 0 Low.
- [x] Rollback drill completed 8 Dec 2026: `53eb8a2` → `f50d9b1` → verified `/` and `/google/` → promoted `53eb8a2` back.
- [x] Cloudflare Email Routing live: MX/SPF/DKIM/DMARC, 5 rules, destination verified; all four published addresses tested and Forwarded.
- [x] CAA and DNSSEC live: DS published, public resolvers report `AD: true`.
- [x] Public status page Worker source in `ops/status-worker/`; local test against the live site returns operational.
- [x] Deployed `status.hilbras.com` on 8 December 2026 (Worker `hilbras-status`, version `e5b1a91c`); HTTP 200 and “All systems operational”, custom-domain certificate active, API token used for the deploy revoked afterwards.
- [x] HSTS `includeSubDomains` added; `omnistudio.hilbras.com` now answers over HTTPS (Render cold start ~50 s).
- [ ] HSTS preload — blocked: Vercel's apex 308 sends only `max-age`; not submitted (see `ops/DNS.md`).

PRs: [#4](https://github.com/Hilbras/Hilbras/pull/4), [#11](https://github.com/Hilbras/Hilbras/pull/11), [#12](https://github.com/Hilbras/Hilbras/pull/12), [#13](https://github.com/Hilbras/Hilbras/pull/13), [#14](https://github.com/Hilbras/Hilbras/pull/14), [#15](https://github.com/Hilbras/Hilbras/pull/15), [#16](https://github.com/Hilbras/Hilbras/pull/16), [#17](https://github.com/Hilbras/Hilbras/pull/17).

---

## 2. Design contract (must not change)

The rebuild must preserve the following exactly. Treat this as an acceptance contract, not a suggestion.

### 2.1 Colour tokens (from `src/styles/globals.css`)

| Token           | Light                  | Dark                   | Usage                   |
| --------------- | ---------------------- | ---------------------- | ----------------------- |
| `--bg`          | `#faf9f5`              | `#0c0b09`              | page background         |
| `--bg-soft`     | `#f3f0e7`              | `#12100c`              | alternate bands         |
| `--surface`     | `#ffffff`              | `#15130e`              | cards                   |
| `--surface-2`   | `#f7f4ec`              | `#1b1812`              | nested surfaces         |
| `--text`        | `#17150f`              | `#f2efe6`              | body text               |
| `--muted`       | `#6f6857`              | `#9c9584`              | secondary text          |
| `--line`        | `#e7e1d1`              | `#262117`              | hairlines               |
| `--line-strong` | `#d8d0bb`              | `#353021`              | stronger borders        |
| `--gold`        | `#d4af37`              | `#e2bd52`              | primary accent          |
| `--gold-bright` | `#e9c963`              | `#f3d789`              | hover/highlight         |
| `--gold-text`   | `#7d620f`              | `#e6c768`              | gold text on background |
| `--gold-mid`    | `#a8820f`              | `#f3d789`              | mid accent              |
| `--gold-ink`    | `#1c1704`              | `#1a1503`              | text on gold            |
| `--gold-soft`   | `rgba(212,175,55,.14)` | `rgba(226,189,82,.12)` | tinted fills            |
| `--glow`        | `rgba(212,175,55,.35)` | `rgba(226,189,82,.25)` | glow/selection          |
| `--success`     | `#0f5c38`              | `#6fdb9b`              | status                  |
| `--danger`      | `#c23b31`              | `#ff8a80`              | status                  |

### 2.2 Type and layout

- **Geist** (sans, 300–800) and **Geist Mono** (400–500), self-hosted WOFF2 with the existing `unicode-range` subsets. No Google Fonts, no third-party CSS.
- Named type steps: `--text-2xs` 10px, `--text-9` 9px, `--text-11` 11px, `--text-13` 13px, `--text-15` 15px.
- Tracking tokens: `--tracking-card` −0.02em, `--tracking-feature` −0.03em, `--tracking-label` 0.08em, `--tracking-claim` 0.12em.
- 72rem shell (`.shell`), hairline cards, restrained particle field, gold-on-cream / gold-on-near-black themes.
- Light/dark persisted in `localStorage` under `hilbras-theme`; default follows `prefers-color-scheme`.
- Existing page structure: hero, ecosystem, technology, philosophy, vision, audiences, products, connection map, final CTA, footer; product index and product detail pages; privacy, terms, Google sign-in, 404.

### 2.3 How to prove it did not change

- Capture the current build at 320/375/768/1440 px in both themes as the baseline **before** any refactor.
- Add Playwright visual regression with `maxDiffPixelRatio: 0.01` (run in the same Linux container as CI to avoid font/AA drift).
- Keep the existing axe (WCAG 2 A/AA) and no-horizontal-overflow tests.
- Any intentional visual change requires a separate, reviewed design ticket — not a side effect of the rebuild.

---

## 3. Recommended full stack

| Layer            | Choice                                                                                                                      | Why                                                                                                                 | Rejected alternatives                                                                                            |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Language         | TypeScript (strict)                                                                                                         | Safety across content, components and scripts.                                                                      | Plain JS.                                                                                                        |
| Framework        | **Astro, static output**                                                                                                    | Zero JS by default, file-based routing, first-class content collections, best LCP for a content site.               | Next.js/Nuxt/SvelteKit (runtime + hydration for no benefit), SPA (empty HTML), WordPress (plugins, PHP runtime). |
| UI               | `.astro` components + **Tailwind CSS 4** + CSS custom properties                                                            | Keeps the existing design tokens and utility velocity; CSS variables enable theming and runtime theming without JS. | CSS-in-JS (runtime cost), plain Bootstrap (design mismatch).                                                     |
| Interactivity    | Small **vanilla TypeScript** modules; Astro islands only if a widget genuinely needs state                                  | Current 5–7 KB JS is the performance advantage. No React/Vue runtime.                                               | Hydrated islands for nav/theme, React SPA.                                                                       |
| Content          | **Astro Content Collections + Zod + MDX**                                                                                   | Typed, build-time validated, versioned in Git; editors get schema errors at build, not production.                  | Runtime headless CMS (API + JS + privacy surface), hand-written TS data.                                         |
| Images           | `astro:assets` / `<Picture>` + Sharp                                                                                        | AVIF/WebP, responsive `srcset`, explicit dimensions, LCP `fetchpriority`.                                           | Unoptimised PNG/JPEG, third-party image CDN.                                                                     |
| Fonts            | Self-hosted Geist WOFF2 subsets, preload only critical                                                                      | No third-party connection; existing CLS is already 0.                                                               | Google Fonts, icon fonts.                                                                                        |
| Styling features | Container queries, `clamp()`, `:has()`, `color-mix()`, `text-wrap`, `content-visibility`, `prefers-reduced-motion/contrast` | Modern CSS without adding JS.                                                                                       | Polyfill-heavy stacks.                                                                                           |
| Build            | Vite via Astro, **pnpm**, frozen lockfile                                                                                   | Fast, deterministic, already in use.                                                                                | npm/yarn churn.                                                                                                  |
| Hosting/CDN      | **Vercel (canonical)** — edge CDN, HTTP/3, Brotli, immutable deploys, previews, instant rollback                            | Production already runs on Vercel; privacy policy names Vercel. One host, one rollback path.                        | Cloudflare Pages (fine alternative, but running both is the current bug), Netlify.                               |
| DNS              | Cloudflare DNS or Vercel DNS + **DNSSEC + CAA**                                                                             | DNSSEC integrity, CAA restricts certificate issuance.                                                               | Registrar defaults without DNSSEC/CAA.                                                                           |
| TLS              | TLS 1.3, HSTS `includeSubDomains; preload` (after readiness), OCSP stapling                                                 | Encryption in transit and downgrade protection.                                                                     | HTTP, mixed content, HSTS without subdomains.                                                                    |
| Email auth       | SPF + DKIM + DMARC (`p=quarantine`/`reject`), MTA-STS/TLS-RPT when ready                                                    | Protects `security@`, `privacy@`, `support@` from spoofing.                                                         | No SPF/DKIM/DMARC.                                                                                               |
| CI/CD            | GitHub Actions + Vercel Git integration                                                                                     | Required checks, previews, production only from `main`.                                                             | Manual `wrangler` deploys, local publishing.                                                                     |
| Testing          | Vitest, Playwright, axe, Lighthouse CI, Playwright visual snapshots                                                         | Unit + E2E + a11y + performance + design regression.                                                                | Manual QA only.                                                                                                  |
| Security gates   | gitleaks, CodeQL, `pnpm audit`, CycloneDX SBOM, OWASP ZAP baseline (weekly), security headers test                          | Defense in depth across secrets, code, dependencies and runtime.                                                    | No scanning.                                                                                                     |
| Monitoring       | External uptime + synthetic Playwright checks + Vercel deployment notifications + optional log drain + status page          | Server-side only; keeps the “no analytics/cookies” promise.                                                         | Google Analytics/GTM, client Sentry SDK.                                                                         |
| Analytics        | **None** (or server-side aggregate only)                                                                                    | Privacy policy says no analytics; also removes JS and CSP surface.                                                  | GA4, Plausible/Umami client script.                                                                              |
| CMS (optional)   | Git-based (TinaCMS/Decap) committing to the repo                                                                            | Keeps static output and review workflow; no runtime API.                                                            | Runtime CMS, database.                                                                                           |
| Future app       | Separate `app.hilbras.com` (Next.js/SvelteKit + Postgres/Supabase + Auth.js/Clerk)                                          | Marketing site stays static; product auth/data get their own audited stack.                                         | Adding auth/DB to the marketing site.                                                                            |

### 3.1 Why this is “modern” without being fashionable

- **Astro + zero hydration** is the modern answer to content sites: ship HTML, load JS only for theme/nav/reveal. The current 5–7 KB JS is already better than most “modern” stacks.
- **Content Collections + Zod** gives typed content, build-time failure and Git-based review without a CMS runtime.
- **CSS platform features** (container queries, `:has()`, `color-mix()`, `clamp()`, `content-visibility`, `prefers-*`) replace JavaScript and polyfills.
- **Speculation Rules** (already used) give instant navigation without a client router.
- **Immutable static deploys** give one-click rollback and no migration risk.

---

## 4. Target architecture

```text
GitHub (main, protected)
   │  PR: typecheck · lint · format · unit · build · SEO · links · Lighthouse
   │      · Playwright/axe · visual diff · gitleaks · CodeQL · audit · SBOM
   ▼
Vercel (preview per PR, production from main only)
   │  Edge CDN · HTTP/3 · Brotli · immutable /_astro assets
   │  Security headers from vercel.json (single source of truth)
   ▼
www.hilbras.com (static HTML/CSS/JS, no backend, no cookies)
   ├─ external uptime + synthetic checks (server-side)
   ├─ status page + alerting (email + phone)
   └─ optional log drain → retention
```

No database, no server runtime, no auth, no client analytics on the marketing site. Any future product surface lives on a separate subdomain with its own stack and audit.

---

## 5. Workstreams

### 5.1 Foundation and content model

1. Freeze the design baseline (screenshots + token snapshot).
2. Upgrade to the latest stable Astro/Tailwind/TypeScript within the same major, or stay on the pinned versions if the upgrade risks visual drift. Prefer a dedicated upgrade PR with visual diff.
3. Move product copy into `src/content/products/*.mdx` with a Zod schema (name, area, stage, release, install, licence, links, body). Keep `areas.ts`/`stages.ts` as the taxonomy and reference products by id.
4. Move privacy/terms/google into `src/content/legal/*.mdx` with `updated`, `contactEmail`, `path` and `noindex` fields.
5. Keep `src/data` derived counts and helpers; delete duplicated copy.
6. Add `astro check` coverage for content schemas; `pnpm build` must fail on missing/invalid content.
7. Remove `public/_headers` and `wrangler.toml` once Vercel is the only host, or keep them in an `ops/cloudflare/` folder clearly marked non-production.

**Exit:** identical rendered pages, content validated at build, one deploy target.

### 5.2 Performance

Budgets (mobile lab, per page):

| Metric                               | Budget                                          |
| ------------------------------------ | ----------------------------------------------- |
| Lighthouse Performance               | ≥ 98                                            |
| Accessibility / Best Practices / SEO | 100                                             |
| LCP                                  | ≤ 1.2 s                                         |
| CLS                                  | ≤ 0.02                                          |
| TBT                                  | ≤ 200 ms                                        |
| INP (field, when available)          | ≤ 200 ms                                        |
| Initial JS                           | ≤ 10 KB gzip                                    |
| CSS                                  | ≤ 25 KB gzip                                    |
| Fonts                                | ≤ 2 files per family, preload only used subsets |

Techniques:

- Keep static output; no hydration, no client router.
- Keep external hashed CSS; do not inline styles (CSP `style-src 'self'` would need hashes).
- Keep `content-visibility: auto` with `contain-intrinsic-size` for below-fold sections.
- Keep Speculation Rules prefetch/prerender; measure the trade-off on low-end mobile.
- Use `astro:assets` for any raster image; AVIF first, WebP fallback, `width`/`height`, `loading="lazy"` below fold, `fetchpriority="high"` only for the LCP image.
- Keep font `font-display: swap`; add `size-adjust` fallback metrics if CLS regresses.
- Verify Brotli/HTTP3 and immutable caching on the host; set HTML `s-maxage` + `stale-while-revalidate` in `vercel.json` (not `_headers`).
- Avoid third-party scripts entirely; they are the biggest performance and privacy risk.

Measurement:

- Lighthouse CI median of 3 runs per page (already in CI).
- Weekly PageSpeed Insights/CrUX job for field p75; alert if LCP > 2.5 s or INP > 200 ms.
- WebPageTest spot check on a throttled mobile profile before launch.

### 5.3 Security and encryption

**Baseline headers (single source: `vercel.json`):**

```json
{
  "source": "/(.*)",
  "headers": [
    { "key": "Strict-Transport-Security", "value": "max-age=63072000; includeSubDomains; preload" },
    {
      "key": "Content-Security-Policy",
      "value": "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; upgrade-insecure-requests"
    },
    { "key": "X-Content-Type-Options", "value": "nosniff" },
    { "key": "X-Frame-Options", "value": "DENY" },
    { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
    {
      "key": "Permissions-Policy",
      "value": "accelerometer=(), autoplay=(), camera=(), display-capture=(), encrypted-media=(), fullscreen=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), midi=(), payment=(), picture-in-picture=(), publickey-credentials-get=(), screen-wake-lock=(), serial=(), usb=(), xr-spatial-tracking=()"
    },
    { "key": "Cross-Origin-Opener-Policy", "value": "same-origin" },
    { "key": "Cross-Origin-Resource-Policy", "value": "same-origin" }
  ]
}
```

Notes:

- `form-action 'none'` is safe while the site has no forms; switch to `'self'` when a form is added.
- `base-uri 'none'` is valid and stricter than `'self'`.
- HSTS preload is **irreversible-ish**: enable `includeSubDomains` only after every subdomain is HTTPS; submit to hstspreload.org after that. Until then use `max-age=63072000; includeSubDomains`.
- Optional hardening after testing: `require-trusted-types-for 'script'` and a Report-To/CSP reporting endpoint. Do not add blindly; test with a preview.
- Do not add `unsafe-inline`/`unsafe-eval` to make a third-party script work. Remove the script instead.

**Encryption checklist:**

- TLS 1.3, modern ciphers, OCSP stapling, automatic certificate renewal (host-managed).
- DNSSEC enabled; CAA record restricts issuance (e.g. letsencrypt.org, digicert.com as applicable).
- HSTS as above; `upgrade-insecure-requests` in CSP.
- Secrets only in host/GitHub encrypted stores; never in the repo; rotate on exposure.
- Email: SPF, DKIM, DMARC, MTA-STS/TLS-RPT for `hilbras.com`.
- At rest: GitHub and Vercel encrypt storage; no PII is stored by the site. If a form is added, use a provider with encryption at rest and do not log message bodies.
- Backups: Git history + Vercel deployment history; test restore/rollback quarterly.
- Clarification: public marketing HTML cannot be “encrypted for visitors” beyond TLS — that is the correct layer. Encryption matters for transport, secrets, email and any future form/account data.

**Supply chain:**

- Exact version pins + frozen lockfile (already).
- `pnpm audit --prod --audit-level=high` in CI; Dependabot/Renovate for updates.
- gitleaks on every push/PR and on a schedule for full history.
- CodeQL for JavaScript/TypeScript.
- CycloneDX SBOM artifact per release.
- Pin GitHub Actions by commit SHA; least-privilege `permissions: contents: read`.
- OWASP ZAP baseline (passive) weekly against production or a preview; active scans only with authorization.

**Application security:**

- No runtime input, no database, no auth on this site — keep it that way.
- External links: `rel="noreferrer noopener"` (already).
- 404 returns 404; no stack traces (already).
- JSON-LD is escaped (`<` → `\u003c`) — keep.
- Content is trusted/versioned; if a Git-based CMS is added, review PRs and keep MDX components allow-listed.

### 5.4 Privacy and observability

- Keep **zero cookies, zero third-party requests, zero client analytics**.
- Update the privacy policy only if the hosting/processing facts change; verify it matches the deployed host (currently Vercel).
- External uptime monitor (Better Stack, UptimeRobot, Cloudflare Health Checks) with:
  - `GET /` → 200 + `Build. Connect. Create.`
  - `GET /google/` → 200 + `Google sign-in`
  - TLS expiry > 14 days
  - two regions, 60 s interval
  - alert to email **and** phone/pager
- Status page (Better Stack/Instatus) linked from the footer only if it adds value; do not add a client script.
- Vercel deployment notifications (failed build, failed promotion) to email/Slack.
- Optional log drain with 30-day retention for incident review.
- SLO: 99.9% availability for `/` and `/google/` over 30 days (≈43 min error budget). Alert on fast burn (2 consecutive failures) and slow burn (daily error budget).
- Incident runbook: acknowledge → check status page/host → roll back if deploy-related → verify URLs → post-mortem.

### 5.5 CI/CD and deployment

- **One host: Vercel.** Set the Production Branch to `main`; merge the Google sign-in commit to `main` before launch.
- Remove or archive `.github/workflows/deploy.yml` (Cloudflare). If Cloudflare must remain as DR, put it behind a manual environment with a different domain and document that it is not production.
- Required PR checks:
  - `pnpm check`, `pnpm lint`, `pnpm format:check`, `pnpm test`
  - `pnpm build`, `pnpm seo`, `pnpm links`
  - Lighthouse CI
  - Playwright + axe + visual regression
  - gitleaks, CodeQL, `pnpm audit`
- Preview deployment per PR; production deploy only from `main` after checks.
- Branch protection: no direct pushes, required review, required status checks, signed/verified commits optional.
- Rollback: Vercel → Deployments → previous known-good → **Promote to Production** (or `vercel rollback <url>`). Verify `/` and `/google/`. Test once before launch and quarterly.
- No database migrations; static rollback is immediate. Keep the last 10 production deployments.

### 5.6 Content, SEO and accessibility

- Content Collections with Zod; `lastModified` derived from Git where possible.
- Sitemap excludes 404; canonical per page; one `h1`; title ≤ 65 chars; description 50–160 chars (already enforced by `scripts/check-html.mjs`).
- JSON-LD: Organization, WebSite, Product, BreadcrumbList, LegalService/WebPage as appropriate; one graph per page; validate JSON.
- OG images 1200×630 per product; generate at build if content grows.
- RSS only if a blog/news section is added.
- Accessibility: axe WCAG 2 A/AA with no serious/critical; keyboard nav; focus visible; reduced motion; contrast in both themes; 320 px minimum.
- If i18n is added later: Astro i18n routing + `hreflang`; do not machine-translate legal pages without review.

### 5.7 Modern responsive frontend

- Keep the current responsive behavior and breakpoints; add container queries only where a component is reused in different widths.
- Fluid type/spacing with `clamp()` where it does not change the rendered design at the tested widths.
- Prefer `:has()`, `color-mix()`, `light-dark()` and `text-wrap: balance` for state/styling that currently needs JS or extra classes.
- Keep the particle field: lazy, skipped on mobile/reduced motion, one static frame otherwise.
- Do not introduce a client router or view transitions unless a measured UX win justifies the JS; if added, use the native View Transitions API with reduced-motion fallback.
- Test matrix: Chrome, Firefox, Safari (macOS/iOS), Edge; 320/375/768/1024/1440/1920; both themes; keyboard-only; reduced motion; high contrast.

---

## 6. Phased roadmap

| Phase                        | Duration | Work                                                                                                  | Exit criteria                                                           |
| ---------------------------- | -------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| 0 — Baseline & freeze        | 1 day    | Screenshot baseline, token snapshot, route inventory, branch protection, confirm Vercel is production | Baseline committed; visual diff harness ready; no direct pushes to main |
| 1 — Foundation               | 3–4 days | Content Collections, component cleanup, remove dual-host configs, merge Google page to main           | All pages identical; build validates content; one host                  |
| 2 — Security & encryption    | 3–4 days | `vercel.json` headers, HSTS/CAA/DNSSEC/email auth, secret scanning, CodeQL, audit, SBOM, ZAP baseline | A+ headers/SSL, clean scans, no leaked keys, HSTS preload submitted     |
| 3 — Performance & modern CSS | 2–3 days | Image/font/CSS/JS budgets, caching, CrUX tracking, container queries/clamp where safe                 | Budgets met on all pages; visual diff ≤1%                               |
| 4 — QA & launch              | 2–3 days | Full matrix, visual regression, axe, SEO, OAuth page verification, monitoring, rollback drill         | All gates green; alerts fire to phone; rollback tested                  |
| 5 — Operate                  | ongoing  | Weekly ZAP/audit, monthly dependency updates, quarterly rollback + DR drill, SLO review               | SLO met; incidents reviewed                                             |

Total: **10–15 working days**.

---

## 7. Migration map (current → target)

| Current                                                  | Target                             | Action                                      |
| -------------------------------------------------------- | ---------------------------------- | ------------------------------------------- |
| `src/data/areas.ts` product copy                         | `src/content/products/*.mdx` + Zod | Move long copy; keep ids/taxonomy in TS     |
| `src/pages/privacy.astro`, `terms.astro`, `google.astro` | `src/content/legal/*.mdx`          | Move body copy; keep layouts                |
| `src/components/*.astro`                                 | Same paths, refactored internals   | No visual changes; add visual tests         |
| `src/scripts/ui.ts`, `particles.ts`                      | Same, split modules                | Keep vanilla; add unit tests where possible |
| `public/_headers`, `wrangler.toml`                       | `ops/cloudflare/` or deleted       | Vercel `vercel.json` is the only source     |
| `.github/workflows/deploy.yml`                           | Deleted or manual DR               | Vercel Git integration is the deploy path   |
| `public/oauth/*.png`                                     | Committed or ignored               | Commit if URLs are used; otherwise ignore   |
| `README.md`                                              | Updated runbook                    | Host, deploy, rollback, monitoring, SLO     |
| `PLAN.md`                                                | Keep as history                    | Link to this plan; do not rewrite history   |

---

## 8. Performance, security and quality gates

A PR may merge only when all of these pass:

- `astro check` 0 errors, ESLint 0 errors, Prettier clean.
- Vitest green; Playwright/axe green; visual diff ≤1%.
- Lighthouse budgets met (median of 3).
- `scripts/check-html.mjs` and `check-links.mjs` green.
- No new inline scripts/styles (CSP contract).
- gitleaks clean; CodeQL clean; `pnpm audit --prod --audit-level=high` clean (or documented exception with expiry).
- Security headers test against the preview: CSP, HSTS, nosniff, XFO, referrer, permissions, COOP/CORP.
- No third-party requests, cookies or client analytics in the preview network log.
- Bundle budget: initial JS ≤10 KB gzip; CSS ≤25 KB gzip.
- Rollback path still valid (no stateful migration).

---

## 9. Operating model

- **SLO:** 99.9% availability for `/` and `/google/` per 30 days.
- **Alerts:** uptime (2 consecutive failures), TLS <14 days, deploy failure, error budget burn.
- **On-call:** repo maintainer; escalate to host support for platform incidents.
- **Incident runbook:** acknowledge → status page → check host/deploy → rollback → verify → post-mortem within 48 h.
- **Maintenance:** monthly dependency updates, quarterly access review, quarterly rollback drill, annual HSTS/DNSSEC/email-auth review.
- **Change management:** all content/code via PR; production only from `main`; emergency changes still via PR with post-merge review.

---

## 10. Risks and mitigations

| Risk                                 | Mitigation                                                                                           |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| Visual drift during refactor         | Baseline screenshots + Playwright visual diff ≤1%; design changes require separate ticket            |
| CSP breaks a script/style            | `check-html.mjs` fails on inline styles/executable scripts; test preview headers; no `unsafe-inline` |
| HSTS preload locks out a subdomain   | Enable `includeSubDomains` only after every subdomain is HTTPS; submit last                          |
| Dual-host drift returns              | Delete/gate the Cloudflare workflow; one `vercel.json`; README says Vercel only                      |
| Production serves an unmerged branch | Merge to `main`, set Production Branch=main, verify `/google/` after deploy                          |
| Uptime monitor becomes noise         | Two-region checks, 2-failure threshold, owned alerts, runbook links                                  |
| Third-party CMS/analytics creeps in  | Architecture decision record: no runtime CMS, no client analytics; Git-based CMS only                |
| Dependency compromise                | Exact pins, frozen lockfile, audit, CodeQL, SBOM, gitleaks, minimal deps                             |
| Node/toolchain churn                 | Pin Node LTS + pnpm; upgrade in dedicated PRs with full CI + visual diff                             |

---

## 11. What not to do

- Do not rewrite the UI in React/Next.js “to be modern”. It will be slower, larger and harder to secure.
- Do not add a database, auth, Supabase, Clerk or a CMS runtime to the marketing site.
- Do not add Google Analytics, GTM, Plausible/Umami client scripts or social embeds.
- Do not inline critical CSS unless you also add CSP hashes; external immutable CSS is simpler and already fast.
- Do not add a service worker/PWA offline cache for a marketing site; cache bugs outweigh the benefit.
- Do not run two production hosts “for redundancy”; it creates drift and ambiguous rollback.
- Do not enable HSTS preload before every subdomain is HTTPS.
- Do not loosen CSP to make a third-party script work.

---

## 12. Definition of done

- Same design: visual diff ≤1% at 320/375/768/1440 in both themes; axe clean; no horizontal overflow.
- One host: Vercel production from `main`; Cloudflare path removed or explicitly non-production.
- Performance: Lighthouse ≥98/100/100/100 on every page; LCP ≤1.2 s lab; JS ≤10 KB; CSS ≤25 KB.
- Security: A+ security headers, SSL Labs A+, HSTS preload submitted, DNSSEC/CAA/SPF/DKIM/DMARC live, gitleaks/CodeQL/audit clean, SBOM produced.
- Privacy: no cookies, no third-party requests, privacy policy matches the deployed host.
- Reliability: uptime monitor + phone alert + status page; rollback tested in <5 minutes.
- Documentation: README covers architecture, deploy, rollback, monitoring, SLO and incident steps.

---

## 13. First 7 days (concrete)

1. **Day 1:** capture visual baseline; merge `google-signin-page` to `main`; set Vercel Production Branch=main; confirm `/google/` 200.
2. **Day 2:** delete/archive Cloudflare deploy workflow; make `vercel.json` the single header source; add HSTS.
3. **Day 3:** add uptime monitor + alert; add rollback runbook; test rollback on a preview.
4. **Day 4:** add gitleaks, CodeQL, `pnpm audit`, SBOM to CI; branch protection.
5. **Day 5:** migrate products/legal to Content Collections; visual diff.
6. **Day 6:** tighten CSP (`base-uri 'none'`, `form-action 'none'`), add security-header test; run ZAP baseline.
7. **Day 7:** full matrix (browsers, widths, themes, axe, Lighthouse), fix regressions, update README, publish status page.

After day 7: performance pass (images/fonts/caching/CrUX), then quarterly operations.
