import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

const root = resolve("dist");
const failures = [];
const htmlFiles = [];

function walk(directory) {
  for (const entry of readdirSync(directory)) {
    const path = join(directory, entry);
    const stats = statSync(path);
    if (stats.isDirectory()) walk(path);
    else if (entry.endsWith(".html")) htmlFiles.push(path);
  }
}

function candidatePaths(base) {
  const clean = base.split("#")[0].split("?")[0];
  if (!clean || clean === "" || clean === "/") return [join(root, "index.html")];
  const target = clean.startsWith("/") ? join(root, clean) : join(root, clean);
  return [target, join(target, "index.html"), `${target}.html`];
}

walk(root);

for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  const page = relative(root, file);

  for (const match of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const value = match[1];
    if (!value || value.startsWith("http://") || value.startsWith("https://")) continue;
    if (value.startsWith("mailto:") || value.startsWith("tel:") || value.startsWith("data:"))
      continue;
    if (value.startsWith("#")) continue;

    const base = value.startsWith("/")
      ? value
      : `/${join(relative(root, file), "..", value).replaceAll("\\", "/")}`;
    const candidates = candidatePaths(base);
    const ok = candidates.some((candidate) => existsSync(candidate));

    if (!ok) failures.push(`${page} -> ${value}`);
  }
}

if (failures.length > 0) {
  console.error(`Broken internal links (${failures.length}):`);
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}

console.log(`Checked ${htmlFiles.length} HTML files: all internal links resolve.`);
