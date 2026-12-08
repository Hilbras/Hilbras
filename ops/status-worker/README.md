# Hilbras status worker

Public, read-only status page at **https://status.hilbras.com/**.

- On each request it checks `https://www.hilbras.com/`, `/google/` and the 512 px OAuth asset
  directly from Cloudflare's edge.
- It reports HTTP status, latency and whether the expected page marker/type is present.
- No KV, no cron, no cookies, no user input, no stored data.
- Paging is separate: `.github/workflows/uptime.yml` runs every five minutes and pushes failures to
  ntfy. This page is the human-readable view.

## Deploy

From the repository root:

```bash
pnpm dlx wrangler@4.171.1 login
cd ops/status-worker
pnpm dlx wrangler@4.171.1 deploy
```

The `routes` entry in `wrangler.toml` creates the `status.hilbras.com` custom domain and certificate
in the same Cloudflare account as `hilbras.com`. If the account token lacks DNS/route permission,
add a proxied CNAME `status` → `hilbras-status.<account>.workers.dev` manually and re-run the deploy.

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
