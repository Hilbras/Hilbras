import { existsSync, readFileSync } from "node:fs";

/**
 * Security-header contract.
 *
 * `vercel.json` is the only production source for headers, redirects and
 * caching. This script fails the build if a required header disappears, the
 * CSP is loosened, or the archived Cloudflare path leaks back into the build.
 */
const config = JSON.parse(readFileSync("vercel.json", "utf8"));
const failures = [];

function fail(message) {
  failures.push(message);
}

const rootBlock = (config.headers ?? []).find((block) => block.source === "/(.*)");
const rootHeaders = new Map(
  (rootBlock?.headers ?? []).map((header) => [header.key.toLowerCase(), header.value]),
);

function requireHeader(name, pattern, hint) {
  const value = rootHeaders.get(name.toLowerCase());
  if (value === undefined) {
    fail(`missing ${name} (${hint})`);
    return "";
  }
  if (!pattern.test(value)) {
    fail(`${name} has unexpected value: ${value}`);
  }
  return value;
}

requireHeader(
  "Strict-Transport-Security",
  /max-age=(\d+); includeSubDomains; preload/,
  "HSTS with subdomains and preload",
);
const hsts = rootHeaders.get("strict-transport-security") ?? "";
const maxAge = Number(hsts.match(/max-age=(\d+)/)?.[1] ?? 0);
if (maxAge < 31_536_000) fail(`HSTS max-age is ${maxAge}, expected at least 31536000`);

requireHeader("X-Content-Type-Options", /^nosniff$/i, "MIME sniffing");
requireHeader("X-Frame-Options", /^DENY$/i, "framing");
requireHeader("Referrer-Policy", /^strict-origin-when-cross-origin$/i, "referrer leakage");
requireHeader("Permissions-Policy", /camera=\(\)/, "device permissions");
requireHeader("Cross-Origin-Opener-Policy", /^same-origin$/i, "window isolation");
requireHeader("Cross-Origin-Resource-Policy", /^same-origin$/i, "resource isolation");
requireHeader("Cross-Origin-Embedder-Policy", /^require-corp$/i, "cross-origin isolation");

const csp = requireHeader("Content-Security-Policy", /default-src/, "CSP");
const requiredDirectives = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
];
for (const directive of requiredDirectives) {
  if (!csp.includes(directive)) fail(`CSP is missing: ${directive}`);
}
if (/unsafe-inline|unsafe-eval/.test(csp)) fail("CSP allows unsafe-inline or unsafe-eval");
if (csp.includes("*")) fail("CSP contains a wildcard source");
if (!/script-src 'self' 'sha256-[A-Za-z0-9+/=]+'/.test(csp)) {
  fail("CSP must allow the inline Speculation Rules with a sha256 hash");
}

const astroBlock = (config.headers ?? []).find((block) => block.source === "/_astro/(.*)");
const astroCache = (astroBlock?.headers ?? []).find(
  (header) => header.key.toLowerCase() === "cache-control",
)?.value;
if (astroCache !== "public, max-age=31536000, immutable") {
  fail(`/_astro cache is ${astroCache ?? "missing"}, expected immutable hashed assets`);
}

const redirects = config.redirects ?? [];
const apexRedirect = redirects.find(
  (entry) =>
    entry.source === "/(.*)" &&
    (entry.has ?? []).some(
      (condition) => condition.type === "host" && condition.value === "hilbras.com",
    ),
);
if (!apexRedirect) {
  fail("missing apex-to-www host redirect");
} else {
  if (apexRedirect.destination !== "https://www.hilbras.com/$1") {
    fail(`apex redirect destination is ${apexRedirect.destination}`);
  }
  if (apexRedirect.permanent !== true) fail("apex redirect is not permanent");
}
for (const source of [
  "/products/remembera",
  "/products/remembera/",
  "/products/remembera/:path*",
]) {
  const redirect = redirects.find((entry) => entry.source === source);
  if (!redirect) fail(`missing redirect for ${source}`);
  else if (redirect.permanent !== true) fail(`redirect for ${source} is not permanent`);
}

if (config.framework !== "astro") fail("vercel.json framework must be astro");
if (config.outputDirectory !== "dist") fail("vercel.json outputDirectory must be dist");
if (existsSync("public/_headers")) {
  fail("public/_headers exists; vercel.json must be the single header source");
}
if (existsSync("wrangler.toml")) {
  fail("wrangler.toml exists at the root; archive the Cloudflare path under ops/cloudflare/");
}
if (existsSync(".github/workflows/deploy.yml")) {
  fail(".github/workflows/deploy.yml is active; production deploys must go through Vercel");
}

if (failures.length > 0) {
  console.error(`Security-header contract failed (${failures.length}):`);
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}

console.log(
  "Security-header contract passed: HSTS, CSP, framing, referrer, permissions, COOP/CORP, immutable assets, redirects, single host.",
);
