const TARGETS = [
  {
    name: "Website",
    url: "https://www.hilbras.com/",
    marker: 'id="intro-heading"',
    expectType: "text/html",
  },
  {
    name: "Google sign-in",
    url: "https://www.hilbras.com/google/",
    marker: 'id="google-heading"',
    expectType: "text/html",
  },
  {
    name: "OAuth asset",
    url: "https://www.hilbras.com/oauth/hilbras-oauth-512.png",
    expectType: "image/png",
  },
];

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function check(target) {
  const started = Date.now();
  try {
    const response = await fetch(target.url, {
      redirect: "follow",
      cf: { cacheTtl: 0, cacheEverything: false },
    });
    const contentType = response.headers.get("content-type") ?? "";
    let contentOk = true;

    if (target.marker) {
      const body = await response.text();
      contentOk = body.includes(target.marker);
    } else {
      await response.arrayBuffer();
    }

    const typeOk = !target.expectType || contentType.startsWith(target.expectType);
    return {
      name: target.name,
      ok: response.status === 200 && contentOk && typeOk,
      status: response.status,
      ms: Date.now() - started,
      detail: `HTTP ${response.status}${typeOk ? "" : `, unexpected ${contentType}`}`,
    };
  } catch (error) {
    return {
      name: target.name,
      ok: false,
      status: 0,
      ms: Date.now() - started,
      detail: error instanceof Error ? error.message : String(error),
    };
  }
}

function render(checks) {
  const ok = checks.every((check) => check.ok);
  const checkedAt = new Date().toISOString().replace(".000Z", "Z");
  const rows = checks
    .map(
      (check) => `
        <li class="check">
          <span class="dot ${check.ok ? "ok" : "down"}" aria-hidden="true"></span>
          <span class="name">${escapeHtml(check.name)}</span>
          <span class="detail">${escapeHtml(check.detail)}</span>
          <span class="latency">${check.ms} ms</span>
        </li>`,
    )
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex" />
  <title>${ok ? "Operational" : "Incident"} — Hilbras status</title>
  <style>
    :root { color-scheme: dark; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      background: #0c0b09;
      color: #f2efe6;
      font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
      display: grid;
      place-items: center;
      padding: 2rem 1rem;
    }
    main { width: 100%; max-width: 720px; }
    .eyebrow {
      margin: 0 0 0.75rem;
      color: #e2bd52;
      font-size: 0.75rem;
      letter-spacing: 0.16em;
      text-transform: uppercase;
    }
    h1 { margin: 0; font-size: clamp(1.9rem, 5vw, 2.8rem); letter-spacing: -0.03em; }
    .summary {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      margin: 1rem 0 0;
      padding: 0.45rem 0.8rem;
      border-radius: 999px;
      font-size: 0.9rem;
      font-weight: 600;
    }
    .summary.ok { background: rgba(111, 219, 155, 0.12); color: #6fdb9b; }
    .summary.down { background: rgba(255, 138, 128, 0.12); color: #ff8a80; }
    .summary .dot { width: 0.5rem; height: 0.5rem; border-radius: 50%; background: currentColor; }
    .timestamp { margin: 0.85rem 0 1.6rem; color: #9c9584; font-size: 0.85rem; }
    ul { list-style: none; margin: 0; padding: 0; border: 1px solid #262117; border-radius: 1rem; overflow: hidden; }
    .check {
      display: grid;
      grid-template-columns: auto minmax(7rem, 12rem) 1fr auto;
      align-items: center;
      gap: 0.75rem;
      padding: 0.85rem 1rem;
      border-top: 1px solid #262117;
      font-size: 0.9rem;
    }
    .check:first-child { border-top: 0; }
    .dot { width: 0.55rem; height: 0.55rem; border-radius: 50%; }
    .dot.ok { background: #6fdb9b; }
    .dot.down { background: #ff8a80; }
    .name { font-weight: 600; }
    .detail, .latency { color: #9c9584; }
    .latency { text-align: right; font-variant-numeric: tabular-nums; }
    .note { margin: 1.4rem 0 0; color: #9c9584; font-size: 0.82rem; line-height: 1.6; }
    a { color: #e2bd52; }
    @media (max-width: 560px) {
      .check { grid-template-columns: auto 1fr auto; }
      .detail { grid-column: 2 / -1; }
    }
  </style>
</head>
<body>
  <main>
    <p class="eyebrow">Hilbras</p>
    <h1>Service status</h1>
    <p class="summary ${ok ? "ok" : "down"}"><span class="dot"></span>${ok ? "All systems operational" : "A check is failing"}</p>
    <p class="timestamp">Checked ${checkedAt} from Cloudflare's edge.</p>
    <ul>${rows}</ul>
    <p class="note">
      This page checks the public site directly on each request. Paging runs separately through the
      <a href="https://github.com/Hilbras/Hilbras/actions/workflows/uptime.yml">uptime workflow</a>
      and pushes to ntfy. Return to <a href="https://www.hilbras.com/">hilbras.com</a>.
    </p>
  </main>
</body>
</html>`;
}

export default {
  async fetch() {
    const checks = await Promise.all(TARGETS.map(check));
    return new Response(render(checks), {
      status: 200,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
        "content-security-policy":
          "default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; base-uri 'none'; frame-ancestors 'none'",
        "referrer-policy": "no-referrer",
        "x-content-type-options": "nosniff",
        "x-frame-options": "DENY",
        "x-robots-tag": "noindex",
      },
    });
  },
};
