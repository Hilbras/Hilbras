import { readFileSync, readdirSync } from "node:fs";

const dir = ".lighthouseci";
const files = readdirSync(dir).filter((file) => file.startsWith("lhr-") && file.endsWith(".json"));

if (files.length === 0) {
  console.error("No Lighthouse reports found. Run `pnpm lighthouse:ci` after `pnpm build`.");
  process.exit(1);
}

const groups = new Map();

for (const file of files) {
  const report = JSON.parse(readFileSync(`${dir}/${file}`, "utf8"));
  const path = new URL(report.finalDisplayedUrl).pathname;
  const runs = groups.get(path) ?? [];
  runs.push({
    performance: report.categories.performance.score,
    accessibility: report.categories.accessibility.score,
    bestPractices: report.categories["best-practices"].score,
    seo: report.categories.seo.score,
    lcp: report.audits["largest-contentful-paint"].numericValue,
    tbt: report.audits["total-blocking-time"].numericValue,
    cls: report.audits["cumulative-layout-shift"].numericValue,
  });
  groups.set(path, runs);
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[middle];
  return (sorted[middle - 1] + sorted[middle]) / 2;
}

const budgets = {
  performance: { min: 0.9, format: (value) => `${Math.round(value * 100)}` },
  accessibility: { min: 1, format: (value) => `${Math.round(value * 100)}` },
  bestPractices: { min: 1, format: (value) => `${Math.round(value * 100)}` },
  seo: { min: 1, format: (value) => `${Math.round(value * 100)}` },
  lcp: { max: 1800, format: (value) => `${Math.round(value)} ms` },
  tbt: { max: 400, format: (value) => `${Math.round(value)} ms` },
  cls: { max: 0.05, format: (value) => value.toFixed(3) },
};

const failures = [];
const rows = [];

for (const [path, runs] of [...groups].sort(([a], [b]) => a.localeCompare(b))) {
  const scores = Object.fromEntries(
    Object.keys(budgets).map((key) => [key, median(runs.map((run) => run[key]))]),
  );

  for (const [key, budget] of Object.entries(budgets)) {
    if (budget.min !== undefined && scores[key] < budget.min) {
      failures.push(`${path} ${key} ${budget.format(scores[key])} < ${budget.format(budget.min)}`);
    }
    if (budget.max !== undefined && scores[key] > budget.max) {
      failures.push(`${path} ${key} ${budget.format(scores[key])} > ${budget.format(budget.max)}`);
    }
  }

  rows.push({
    path,
    runs: runs.length,
    perf: Math.round(scores.performance * 100),
    a11y: Math.round(scores.accessibility * 100),
    bp: Math.round(scores.bestPractices * 100),
    seo: Math.round(scores.seo * 100),
    lcp: Math.round(scores.lcp),
    tbt: Math.round(scores.tbt),
    cls: scores.cls.toFixed(3),
  });
}

console.table(rows);

if (failures.length > 0) {
  console.error(`\nLighthouse median budgets failed (${failures.length}):`);
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}

console.log("\nLighthouse median budgets passed for every page.");
