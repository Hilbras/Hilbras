# DNS, TLS, email and HSTS audit

**Audited:** 8 December 2026, from DNS-over-HTTPS, certificate transparency and live HTTP responses.
**Status:** findings below are external to the repository. The repo-side parts are complete; the
records and accounts need the domain owner.

## Current state

| Item                  | Observed                                                                                          | Verdict                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Nameservers           | `kim.ns.cloudflare.com`, `thaddeus.ns.cloudflare.com`                                             | Cloudflare DNS is authoritative.                                   |
| Apex / `www`          | Apex and `www` point at Vercel; `www` CNAME is `8ad991a2e74b19ff.vercel-dns-017.com`              | Correct.                                                           |
| HTTPS                 | `www`, apex, all known subdomains except `omnistudio` respond over HTTPS; HTTP redirects to HTTPS | One exception.                                                     |
| MX                    | **No MX records**                                                                                 | `support@`, `privacy@`, `legal@`, `security@` cannot receive mail. |
| TXT                   | **No TXT records**                                                                                | No SPF, no DMARC, no domain-verification records.                  |
| CAA                   | **No CAA records**                                                                                | Any CA may issue for the domain.                                   |
| DNSSEC                | **No DS record**                                                                                  | DNSSEC is not enabled.                                             |
| HSTS preload          | `hstspreload.org` reports `unknown`                                                               | Not submitted.                                                     |
| Certificate           | Let's Encrypt (`CN=YR1`), valid 27 Oct 2026 → 25 Jan 2027                                         | Renewal is host-managed.                                           |
| Known subdomains (CT) | `lacrous`, `luminas`, `omnibot`, `omnicloud`, `omnihilbras`, `omnistudio`, `sdk`, `studio`, `www` | See `omnistudio` below.                                            |

## Findings and fixes

### 1. Published email addresses bounce (High)

`privacy.astro` / `terms.astro` / `google.astro` and `.well-known/security.txt` publish
`support@`, `privacy@`, `legal@` and `security@hilbras.com`, but the zone has no MX records, so
mail cannot be delivered.

Fix, in order:

1. Choose a mailbox provider. For a small team, **Cloudflare Email Routing** (free) or Google
   Workspace both work.
2. Create the four mailboxes (or aliases to one inbox) and verify them.
3. Add the provider's MX records at Cloudflare DNS.
4. Add SPF, DKIM and DMARC:
   - SPF: `v=spf1 include:<provider-spf> ~all` (use `-all` only when no other sender exists).
   - DKIM: the selector record supplied by the provider.
   - DMARC: `v=DMARC1; p=quarantine; rua=mailto:dmarc@hilbras.com; adkim=s; aspf=s`.
5. Send a test message to each published address and confirm delivery.
6. Until this is done, do not claim the addresses work; either set them up or remove them from the
   site and `security.txt`.

### 2. No CAA records (Medium)

The current certificate is issued by Let's Encrypt. Add at minimum:

```dns
hilbras.com.  IN CAA 0 issue "letsencrypt.org"
hilbras.com.  IN CAA 0 iodef "mailto:security@hilbras.com"
```

If Vercel may use another CA, add that CA as a second `issue` record after confirming with Vercel.
Do not add `issuewild` until wildcard issuance is understood.

### 3. DNSSEC is off (Medium)

Enable DNSSEC in Cloudflare DNS, then publish the resulting DS record at the registrar. Confirm with:

```bash
dig +short DS hilbras.com
dig +dnssec hilbras.com | grep -E 'flags:.* ad'
```

DNSSEC does not replace TLS; it protects the DNS answers that point at Vercel.

### 4. HSTS includeSubDomains / preload

`omnistudio.hilbras.com` was a sleeping Render free-tier service. A 90-second request woke it; it now
returns 200 (cold start is about 50 seconds). Every known subdomain answers over HTTPS.

`includeSubDomains` is now in the HSTS header in `vercel.json` and verified on `www`. Preload is
still blocked for two reasons:

1. The apex `https://hilbras.com/` is a **Vercel domain redirect** that sends only
   `max-age=63072000`, not the project's `includeSubDomains` header. hstspreload.org checks the apex,
   so submission will fail until the apex header is controlled.
2. Submission sends a verification email; the published mailboxes currently bounce.

Do not add `; preload` until the apex header works, mail works, and the submission is accepted:

```bash
curl -sSI https://www.hilbras.com/ | grep -i strict-transport-security
curl -sSI https://hilbras.com/ | grep -i strict-transport-security
curl -sS 'https://hstspreload.org/api/v2/status?domain=hilbras.com'
```

### 5. Uptime monitoring and status page (High)

The repo-side probe is `.github/workflows/uptime.yml`; it runs every five minutes and pushes
failures to ntfy via the `NTFY_TOPIC` secret (subscribe to the topic in the ntfy app). GitHub
schedules are best-effort, so this is a stopgap pager. Add:

- an external monitor for `https://www.hilbras.com/` and `https://www.hilbras.com/google/`,
  two regions, 60-second interval;
- TLS-expiry alert at 14 days;
- alert routing to email **and** phone;
- a public status page (Better Stack, Instatus, or the monitor's built-in page);
- Vercel deployment-failure notifications.

Do not add client-side analytics; server-side monitors keep the privacy policy accurate.

### 6. Vercel production and rollback (done)

Observed: main-only changes (OAuth assets, CSP hash) appeared on `www.hilbras.com` after merging to
`main`; the Vercel project overview shows source `main` and "To update your Production Deployment,
push to the main branch." Production Branch is `main`.

Rollback drill completed on 8 December 2026 via the owner's Vercel session:

1. Current production `53eb8a2` (`hilbras-253jjqyil-lacrous.vercel.app`).
2. Instant Rollback to previous production `f50d9b1` (`hilbras-83uomevug-lacrous.vercel.app`),
   reason recorded as "Scheduled rollback drill (verification only)".
3. Verified `/`, `/google/`, `/oauth/hilbras-oauth-512.png` and the security headers.
4. Promoted `53eb8a2` back; the overview shows it as the production deployment again.

The project is on Vercel Hobby, so Instant Rollback can only target the immediately previous
production deployment; retention showed at least 10 deployments.

## Verification commands

```bash
dig +short NS hilbras.com
dig +short MX hilbras.com
dig +short TXT hilbras.com
dig +short TXT _dmarc.hilbras.com
dig +short CAA hilbras.com
dig +short DS hilbras.com
curl -sSI https://www.hilbras.com/ | grep -iE 'strict-transport-security|content-security-policy'
curl -sSI https://omnistudio.hilbras.com/
curl -sS https://hstspreload.org/api/v2/status?domain=hilbras.com
```
