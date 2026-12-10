#!/usr/bin/env node
import { sizeBudget } from "./lib/size-budget.mjs";
import {
  existsSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const baselinePath = path.join(rootDir, "size-baseline.json");
const WRITE = process.argv.includes("--write");

function gzipSize(dir) {
  const files = [];
  const walk = (current) => {
    for (const entry of readdirSync(current)) {
      const full = path.join(current, entry);
      if (statSync(full).isDirectory()) walk(full);
      else if (entry.endsWith(".js")) files.push(full);
    }
  };
  walk(dir);
  const source = files
    .sort()
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");
  return gzipSync(source, { level: 9 }).length;
}

const measured = {};
const packagesDir = path.join(rootDir, "packages");
for (const name of readdirSync(packagesDir)) {
  const packageDir = path.join(packagesDir, name);
  const manifestPath = path.join(packageDir, "package.json");
  if (!existsSync(manifestPath)) continue;
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  if (manifest.private === true) continue;
  const entry = path.join(packageDir, "dist", "index.js");
  if (!existsSync(entry)) {
    console.error(
      `${path.relative(rootDir, entry)}: missing — run build first`,
    );
    process.exit(1);
  }
  measured[manifest.name] = { gzip: gzipSize(path.join(packageDir, "dist")) };
}

if (WRITE) {
  const previous = existsSync(baselinePath)
    ? (JSON.parse(readFileSync(baselinePath, "utf8")).packages ?? {})
    : {};
  const packages = { ...previous, ...measured };
  writeFileSync(
    baselinePath,
    `${JSON.stringify({ note: "gzip bytes of each published entry (X31). Regenerate with --write.", packages }, null, 2)}\n`,
  );
  console.log(
    `check-size-regression: wrote ${Object.keys(measured).length} baseline entries.`,
  );
  process.exit(0);
}

if (!existsSync(baselinePath)) {
  console.log(
    "check-size-regression: size-baseline.json not yet written (skipping until Plan 05).",
  );
  process.exit(0);
}

const baseline = JSON.parse(readFileSync(baselinePath, "utf8")).packages ?? {};
const failures = [];
for (const [name, { gzip }] of Object.entries(measured)) {
  const reference = baseline[name]?.gzip;
  if (typeof reference !== "number") continue;
  const budget = sizeBudget(reference);
  if (gzip > budget) {
    failures.push(
      `${name}: ${gzip} B gzip, baseline ${reference} B, budget ${budget} B`,
    );
  }
}

if (failures.length > 0) {
  for (const failure of failures) console.error(failure);
  process.exit(1);
}

console.log(
  `check-size-regression: ${Object.keys(measured).length} entries within budget.`,
);
