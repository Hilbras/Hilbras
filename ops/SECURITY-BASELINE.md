# Security baseline — ZAP passive scan

**Target:** `https://www.hilbras.com/`
**Scan:** OWASP ZAP baseline (passive), weekly via `.github/workflows/security.yml`
**Last run:** 8 December 2026, GitHub Actions run
[47947294391](https://github.com/Hilbras/Hilbras/actions/runs/47947294391) (post-COEP re-run)
**Artifact:** `zap-baseline-report` (HTML, JSON, Markdown)

## Summary

| Risk          | Count | Status                    |
| ------------- | ----- | ------------------------- |
| High          | 0     | —                         |
| Medium        | 1     | Accepted, rationale below |
| Low           | 0     | Fixed and re-scanned      |
| Informational | 4     | No action                 |

The COEP re-run cleared the Low finding. The Medium is accepted and the four informational findings
remain; no High findings were observed in either run.

## Findings

### Medium — Cross-Domain Misconfiguration (`Access-Control-Allow-Origin: *`)

The Vercel static deployment adds `Access-Control-Allow-Origin: *` to every response. ZAP reports
this generically as a CORS misconfiguration.

**Accepted for now.** The site is fully public: no credentials, no cookies, no authenticated
endpoints, no user data, no client-side API. Any origin may read the same HTML, CSS, JS and images
that an anonymous visitor can already fetch. Restricting the header would fight the host default
without reducing risk.

**Revisit** the moment a private path, authenticated API, or user-specific response is added to
this host. At that point set an explicit `Access-Control-Allow-Origin` and do not rely on the host
default.

### Low — Cross-Origin-Embedder-Policy missing

Fixed: `Cross-Origin-Embedder-Policy: require-corp` added to `vercel.json`. Every subresource is
same-origin and already sends `Cross-Origin-Resource-Policy: same-origin`, so the site remains
cross-origin isolated without third-party embeds.

### Informational

- **Suspicious comment** in `favicon.svg` — false positive on SVG metadata.
- **Re-examine Cache-control** / **Retrieved from Cache** / **Storable but Non-Cacheable Content** —
  expected for immutable `_astro` assets and host-revalidated HTML.

## Re-running

```bash
gh workflow run security.yml --ref main
```

The ZAP job runs only on `workflow_dispatch` and the weekly schedule, not on pull requests. The
baseline scan is passive; active scanning requires explicit authorization and a staging target.
