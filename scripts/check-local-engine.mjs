#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const LOCAL_PREFIXES = ["link:", "file:"];
const LINKED_PACKAGES = [/^@zealakit\/ui-engine$/];
const failures = [];

function isLinked(value) {
  return (
    typeof value === "string" &&
    LOCAL_PREFIXES.some((prefix) => value.startsWith(prefix))
  );
}

const packagesDir = path.join(rootDir, "packages");
if (existsSync(packagesDir)) {
  for (const name of readdirSync(packagesDir)) {
    const manifestPath = path.join(packagesDir, name, "package.json");
    if (!existsSync(manifestPath)) continue;
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    for (const field of [
      "dependencies",
      "devDependencies",
      "peerDependencies",
      "optionalDependencies",
    ]) {
      for (const [dependency, value] of Object.entries(manifest[field] ?? {})) {
        if (
          LINKED_PACKAGES.some((pattern) => pattern.test(dependency)) &&
          isLinked(value)
        ) {
          failures.push(
            `${path.relative(rootDir, manifestPath)}: ${field}.${dependency} is "${value}"`,
          );
        }
      }
    }
  }
}

if (failures.length > 0) {
  for (const failure of failures) console.error(failure);
  process.exit(1);
}
console.log("check-local-engine: no local Zealakit link; safe to publish.");
