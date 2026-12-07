import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";

const root = "dist";
const failures = [];
const pages = [];

const vercel = JSON.parse(readFileSync("vercel.json", "utf8"));
const rootBlock = (vercel.headers ?? []).find((block) => block.source === "/(.*)");
const csp =
  (rootBlock?.headers ?? []).find(
    (header) => header.key.toLowerCase() === "content-security-policy",
  )?.value ?? "";
const scriptSrc =
  csp
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("script-src")) ?? "";
const cspHashes = [...scriptSrc.matchAll(/'sha256-([^']+)'/g)].map((match) => match[1]);
if (cspHashes.length === 0) {
  fail("vercel.json", "CSP has no sha256 hash for the inline Speculation Rules");
}

function walk(directory) {
  for (const entry of readdirSync(directory)) {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) walk(path);
    else if (entry.endsWith(".html")) pages.push(path);
  }
}

function fail(page, message) {
  failures.push(`${page}: ${message}`);
}

walk(root);

for (const file of pages.sort()) {
  const page = relative(root, file).replaceAll("\\", "/");
  const html = readFileSync(file, "utf8");
  const is404 = page === "404.html";

  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/);
  const canonicalCount = (html.match(/rel="canonical"/g) ?? []).length;
  if (canonicalCount !== 1) fail(page, `expected 1 canonical, found ${canonicalCount}`);
  if (canonical) {
    const pathname = new URL(canonical[1]).pathname;
    const expected = page === "index.html" ? "/" : is404 ? "/404/" : `/${dirname(page)}/`;
    if (pathname !== expected) fail(page, `canonical ${pathname} does not match ${expected}`);
  }

  const h1Count = (html.match(/<h1[ >]/g) ?? []).length;
  if (h1Count !== 1) fail(page, `expected 1 h1, found ${h1Count}`);

  const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "";
  if (title.length === 0 || title.length > 65) fail(page, `title length ${title.length}`);

  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
  if (description.length < 50 || description.length > 160) {
    fail(page, `description length ${description.length}`);
  }

  if (!/<html[^>]+lang="en"/.test(html)) fail(page, "missing lang=en");

  const isNoindex = /<meta name="robots" content="noindex/.test(html);
  if (is404 !== isNoindex) fail(page, "404 and noindex must agree");

  const graphs = [
    ...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g),
  ];
  if (!is404 && graphs.length !== 1) fail(page, `expected 1 JSON-LD graph, found ${graphs.length}`);
  for (const graph of graphs) {
    try {
      JSON.parse(graph[1]);
    } catch {
      fail(page, "JSON-LD is not valid JSON");
    }
  }

  if (/<style[ >]/.test(html) || / style="/.test(html)) {
    fail(page, "inline style is blocked by the CSP");
  }

  const scripts = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
  for (const [, attributes, body] of scripts) {
    if (body.trim().length === 0) continue;
    if (/\ssrc="/.test(attributes)) continue;
    if (/type="(application\/ld\+json|speculationrules)"/.test(attributes)) continue;
    fail(page, "executable inline script is blocked by the CSP");
  }

  const speculation = html.match(/<script type="speculationrules">([\s\S]*?)<\/script>/);
  if (!speculation) {
    fail(page, "missing inline Speculation Rules");
  } else {
    const digest = createHash("sha256").update(speculation[1]).digest("base64");
    if (!cspHashes.includes(digest)) {
      fail(page, `Speculation Rules hash sha256-${digest} is not allowed by the CSP`);
    }
  }

  const ogImage = html.match(/property="og:image" content="([^"]+)"/)?.[1];
  if (!ogImage) fail(page, "missing og:image");
  else if (!existsSync(join(root, new URL(ogImage).pathname))) {
    fail(page, `missing og:image file ${ogImage}`);
  }
}

if (failures.length > 0) {
  console.error(`HTML/SEO contract failed (${failures.length}):`);
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}

console.log(
  `Checked ${pages.length} pages: h1, canonical, metadata, JSON-LD, CSP and OG all valid.`,
);
