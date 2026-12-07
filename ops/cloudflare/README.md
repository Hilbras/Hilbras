# Archived Cloudflare deployment path

Production is **Vercel** (`vercel.json` is the single source for headers,
redirects and caching). These files are kept for reference only; they are not
used by CI and must not be copied back into `public/` or `.github/workflows/`
without an explicit decision to move production to Cloudflare.

- `_headers` — Cloudflare Pages header syntax. Vercel ignores it.
- `wrangler.toml` — Cloudflare Pages project metadata.
- `deploy.yml.disabled` — the old manual `wrangler pages deploy` workflow.

If Cloudflare is ever promoted to a real environment, it must get its own
non-production domain, its own monitoring and its own rollback test first.
Running both hosts against `www.hilbras.com` creates header and cache drift.
