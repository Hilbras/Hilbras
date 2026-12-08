# DNS, TLS, email and HSTS — audit and remediation

**Last verified:** 8 December 2026
**Status:** email routing, CAA, DNSSEC, HSTS `includeSubDomains`, the public status page and the
Vercel rollback drill are live. HSTS preload is the only DNS/TLS item still blocked.

## Current state

| Item                  | Observed                                                                                          | Verdict                                                    |
| --------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Nameservers           | `kim.ns.cloudflare.com`, `thaddeus.ns.cloudflare.com`                                             | Cloudflare DNS is authoritative.                           |
| Apex / `www`          | Apex and `www` point at Vercel; `www` CNAME is `8ad991a2e74b19ff.vercel-dns-017.com`              | Correct.                                                   |
| HTTPS                 | Apex, `www` and every known subdomain answer over HTTPS; HTTP redirects to HTTPS                  | Correct, including `omnistudio` (Render cold start ~50 s). |
| MX                    | `route2.mx.cloudflare.net` (5), `route1.mx.cloudflare.net` (27), `route3.mx.cloudflare.net` (49)  | Cloudflare Email Routing.                                  |
| SPF                   | `v=spf1 include:_spf.mx.cloudflare.net ~all`                                                      | Present.                                                   |
| DKIM                  | `cf2024-1._domainkey.hilbras.com`                                                                 | Cloudflare Email Routing.                                  |
| DMARC                 | `v=DMARC1; p=quarantine; rua=mailto:dmarc@hilbras.com; adkim=s; aspf=s`                           | Present.                                                   |
| CAA                   | `0 issue "letsencrypt.org"`, `0 issue "pki.goog"`, `0 iodef "mailto:security@hilbras.com"` + more | Present; see below.                                        |
| DNSSEC                | Enabled; DS `2371 13 2 84C70EEFF4E77DFBF1A7217F35B39DB4700A928106CDA06928E035BFFBF90F76`          | Zone records validate (`AD` true); see CNAME note below.   |
| HSTS on `www`         | `max-age=63072000; includeSubDomains; preload`                                                    | Live.                                                      |
| HSTS on apex          | 308 redirect sends only `max-age=63072000`                                                        | Preload blocker, see below.                                |
| HSTS preload status   | `hstspreload.org` reports `unknown`                                                               | Not submitted.                                             |
| Certificate           | Let's Encrypt (`CN=YR1`), valid 27 Oct 2026 → 25 Jan 2027                                         | Renewal is host-managed.                                   |
| Email Routing         | Enabled; 5 rules; 1 destination; catch-all `Drop` disabled                                        | Working.                                                   |
| Known subdomains (CT) | `lacrous`, `luminas`, `omnibot`, `omnicloud`, `omnihilbras`, `omnistudio`, `sdk`, `studio`, `www` | All HTTPS.                                                 |

## 1. Email — fixed and tested

Cloudflare Email Routing is enabled for `hilbras.com`. The destination
`hassan0deghedy@gmail.com` is verified, and these rules are active:

- `support@hilbras.com`
- `privacy@hilbras.com`
- `legal@hilbras.com`
- `security@hilbras.com`
- `dmarc@hilbras.com`

All five forward to the destination. The catch-all remains `Drop`, so random addresses are not
forwarded.

End-to-end test on 8 December 2026: Resend delivered a message from `test@hilbras.com` to each of the
four published addresses, and the Cloudflare Email Routing Activity log showed **Forwarded** for
`support@`, `privacy@`, `legal@` and `security@`.

Notes:

- Cloudflare Email Routing is inbound/forwarding only. Outbound mail uses the existing Resend setup
  (`send.hilbras.com` feedback MX/SPF and `resend._domainkey`).
- The destination is a personal Gmail inbox. If the project grows, move it to a dedicated shared
  inbox or a Workspace group.
- If the destination changes, add it under Email Routing → Destination addresses, verify it, and
  update the five rules.

## 2. CAA — fixed

Added:

```dns
hilbras.com.  IN CAA 0 issue "letsencrypt.org"
hilbras.com.  IN CAA 0 issue "pki.goog"
hilbras.com.  IN CAA 0 iodef "mailto:security@hilbras.com"
```

The zone also contains CAA records for `comodoca.com`, `digicert.com`, `ssl.com` and their
`issuewild` variants. They appeared during the Cloudflare changes and are not needed for the current
Let's Encrypt certificate; leave them unless Cloudflare support confirms they are unnecessary —
removing a CA Vercel depends on could break renewal.

## 3. DNSSEC — fixed

DNSSEC is enabled in Cloudflare. Cloudflare Registrar published the DS automatically:

```text
2371 13 2 84C70EEFF4E77DFBF1A7217F35B39DB4700A928106CDA06928E035BFFBF90F76
```

Verified from Google DNS, Cloudflare DNS and DNS-over-HTTPS; the DoH response reports `AD: true`
for the DS. MX, TXT and `_dmarc` records fully validate (`delv @1.1.1.1 hilbras.com MX` prints
"fully validated").

`www` and the apex are CNAMEs to `vercel-dns-017.com`, which is not DNSSEC-signed. Address lookups
therefore return `AD: false` (the CNAME itself is signed, the target is not), and strict `delv`
reports an "insecurity proof failed" for those names. Public validating resolvers (Cloudflare,
Google, Quad9, AdGuard, ControlD) return the records normally. This is a limitation of the Vercel
target, not a broken zone; the zone's own records are signed.

DNSSEC protects the DNS answers that point at Vercel; it does not replace TLS.

## 4. HSTS — `includeSubDomains` live, preload blocked

The apex was switched from a Vercel domain-level 308 to the production environment, and
`vercel.json` now has an app-level apex→www redirect with a `host=hilbras.com` condition. The apex
still redirects correctly, including paths.

`www.hilbras.com` sends:

```text
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
```

The apex `https://hilbras.com/` still sends only `max-age=63072000`, because Vercel does not apply
the project's custom headers to the generated 308 response. hstspreload.org checks the apex, so a
submission would fail today.

Options, in order of preference:

1. Keep `preload` off and accept the current state (HTTPS is still enforced by redirect and
   `max-age`). No user action needed.
2. Ask Vercel support whether custom headers can be attached to an apex redirect response.
3. Serve the site on the apex with a 200 and rely on the canonical tag, then submit at
   hstspreload.org. This gives up the redirect and creates duplicate content; only do it if preload
   is required.
4. Move DNS to Cloudflare-proxied apex with a Redirect Rule that injects HSTS. This changes TLS
   termination and is a larger architecture change.

Do not claim the domain is preloaded until `hstspreload.org` reports `preloaded`.

## 5. Uptime monitoring and status page

The repo probe `.github/workflows/uptime.yml` runs every five minutes and pushes failures to ntfy via
the `NTFY_TOPIC` secret (subscribe in the ntfy app). It was tested with a forced failure and a normal
recovery. This is a stopgap pager, not an SLA monitor.

A public status page is live at **https://status.hilbras.com/**, deployed as the Cloudflare Worker
`hilbras-status` (version `e5b1a91c`, 8 December 2026) from [`ops/status-worker/`](status-worker/).
It checks `www.hilbras.com/`, `/google/` and the OAuth PNG on request. `wrangler.toml` sets
`workers_dev = false` and uses only the `status.hilbras.com` custom domain, which wrangler created
with its certificate. Verification: HTTP 200, page contains “All systems operational”, headers
include CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` and `X-Robots-Tag: noindex`.

The deploy used a short-lived, zone-scoped Cloudflare API token (Workers Scripts/Routes, 7-day
expiry) because Wrangler's interactive OAuth device flow repeatedly expired before approval. The
token was revoked immediately after the deploy; no Cloudflare token is stored locally.

Still recommended:

- an external monitor for `/` and `/google/`, two regions, 60-second interval;
- TLS-expiry alert at 14 days (the repo probe checks 14 days);
- alert routing to email and phone;
- Vercel deployment-failure notifications (Vercel Alerts are Pro-only on this Hobby project).

Do not add client-side analytics; server-side monitors keep the privacy policy accurate.

## 6. Vercel production and rollback — done

Production deploys from `main`; the Vercel overview shows source `main` and "To update your
Production Deployment, push to the main branch."

Rollback drill on 8 December 2026:

1. Current production `53eb8a2` (`hilbras-253jjqyil-lacrous.vercel.app`).
2. Instant Rollback to previous production `f50d9b1` (`hilbras-83uomevug-lacrous.vercel.app`),
   reason recorded as "Scheduled rollback drill (verification only)".
3. Verified `/`, `/google/`, `/oauth/hilbras-oauth-512.png` and the security headers.
4. Promoted `53eb8a2` back; the overview shows it as the production deployment again.

The project is on Vercel Hobby, so Instant Rollback targets the immediately previous production
deployment; retention showed at least 10 deployments.

## Verification commands

```bash
dig +short MX hilbras.com
dig +short TXT hilbras.com
dig +short TXT _dmarc.hilbras.com
dig +short CAA hilbras.com
dig +short DS hilbras.com
delv @1.1.1.1 hilbras.com MX        # prints "fully validated"
dig +dnssec hilbras.com MX @8.8.8.8 | grep -E 'flags:|RRSIG'
curl -sSI https://www.hilbras.com/ | grep -iE 'strict-transport-security|content-security-policy'
curl -sSI https://hilbras.com/ | grep -iE '^HTTP|^location|strict-transport-security'
curl -sS 'https://hstspreload.org/api/v2/status?domain=hilbras.com'
```
