# Hilbras status worker

Public, read-only status page at **https://status.hilbras.com/**.

- On each request it checks `https://www.hilbras.com/`, `/google/` and the 512 px OAuth asset
  directly from Cloudflare's edge.
- It reports HTTP status, latency and whether the expected page marker/type is present.
- No KV, no cron, no cookies, no user input, no stored data.
- Paging is separate: `.github/workflows/uptime.yml` runs every five minutes and pushes failures to
  ntfy. This page is the human-readable view.

## Deploy

Live as Worker `hilbras-status`, version `e5b1a91c`, deployed 8 December 2026.

From the repository root:

```bash
pnpm dlx wrangler@4.171.1 login
cd ops/status-worker
pnpm dlx wrangler@4.171.1 deploy
```

`wrangler.toml` sets `workers_dev = false`, so the Worker deploys only to the `status.hilbras.com`
custom domain; no workers.dev subdomain is required. Wrangler creates the DNS record and certificate
for that hostname in the `hilbras.com` zone. If the account lacks Workers Routes permission, add a
proxied CNAME `status` → `hilbras-status.<account>.workers.dev` manually first.

If the interactive OAuth login keeps expiring, create a short-lived API token in the Cloudflare
dashboard (Account → Workers Scripts: Edit; Zone → Workers Routes: Edit on `hilbras.com`; 7-day
expiry) and deploy with:

```bash
CLOUDFLARE_ACCOUNT_ID=1fe5b0cbfcabdee2ac9a6dc347514ffb \
CLOUDFLARE_API_TOKEN=... pnpm dlx wrangler@4.171.1 deploy
```

Revoke that token in the dashboard immediately afterwards. Do not commit tokens or put them in
`ops.env`.

Local check:

```bash
cd ops/status-worker
pnpm dlx wrangler@4.171.1 dev
```

Production check:

```bash
curl -sS https://status.hilbras.com/ | head -20
```

## Notes

The Worker checks on request, so an idle status page does not generate traffic. It is not a
replacement for paging: a failing check is visible here, while the ntfy push comes from the GitHub
uptime workflow. Do not add client-side analytics or third-party scripts to this page.
