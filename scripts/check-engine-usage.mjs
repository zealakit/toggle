#!/usr/bin/env node
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { expectedEnginePeer } from "./lib/engine-peer.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PACKAGES = ["core", "vanilla", "react", "vue", "svelte"];
const ENGINE = "@zealakit/ui-engine";
const PUBLIC_SUBPATHS = new Set([
  ENGINE,
  `${ENGINE}/pointer`,
  `${ENGINE}/keyboard`,
  `${ENGINE}/package.json`,
]);

const failures = [];

function fail(code, message) {
  failures.push(`[${code}] ${message}`);
}

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const SOURCE_BANS = [
  {
    pattern: /dangerouslySetInnerHTML|v-html|\{@html/g,
    code: "NS3",
    what: "framework HTML sink",
  },
  {
    pattern: /\.(inner|outer)HTML\s*=/g,
    code: "NS3",
    what: "innerHTML/outerHTML sink",
  },
  {
    pattern:
      /insertAdjacentHTML|createContextualFragment|new DOMParser|\.srcdoc\s*=/g,
    code: "NS3",
    what: "HTML parsing sink",
  },
  {
    pattern: /document\.write\(|new Function\(|\beval\(/g,
    code: "NS3",
    what: "eval-family sink",
  },
  {
    pattern: /setAttribute\(\s*["']style["']/g,
    code: "NS3",
    what: "style attribute sink",
  },
  { pattern: /\.style\.cssText\s*=/g, code: "NS3", what: "style.cssText sink" },
];

for (const name of PACKAGES) {
  const packageDir = path.join(rootDir, "packages", name);
  const manifestPath = path.join(packageDir, "package.json");
  if (!existsSync(manifestPath)) continue;
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const published = manifest.private !== true;
  const srcFiles = walk(path.join(packageDir, "src")).filter((file) =>
    /\.(ts|tsx|js|svelte|vue)$/.test(file),
  );
  const srcText = srcFiles.map((file) => readFileSync(file, "utf8")).join("\n");
  const distText = walk(path.join(packageDir, "dist"))
    .filter((file) => file.endsWith(".js"))
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");
  const distTypesText = walk(path.join(packageDir, "dist"))
    .filter((file) => file.endsWith(".d.ts"))
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");
  const importsEngine =
    srcText.includes(ENGINE) ||
    /@zealakit\/ui-engine/.test(distText) ||
    /@zealakit\/ui-engine/.test(distTypesText) ||
    manifest.peerDependencies?.["@zealakit/toggle"] !== undefined;

  if (published && importsEngine) {
    const peer = manifest.peerDependencies?.[ENGINE];
    if (peer === undefined) {
      fail(
        "NS1",
        `${name}: imports ${ENGINE} but has no peerDependencies entry`,
      );
    } else {
      const internal =
        /(?:from\s+|import\s*\(?\s*|require\s*\(\s*)["']@zealakit\/ui-engine\/internal["']/.test(
          srcText,
        );
      const expected = expectedEnginePeer(internal);
      if (peer !== expected) {
        fail(
          "X23",
          `${name}: peer ${ENGINE} is "${peer}", expected "${expected}"`,
        );
      }
    }
  }
  if (!importsEngine && published) {
    for (const field of [
      "dependencies",
      "peerDependencies",
      "devDependencies",
    ]) {
      if (manifest[field]?.[ENGINE] !== undefined) {
        fail(
          "NS1",
          `${name}: never imports ${ENGINE} but declares it in ${field}`,
        );
      }
    }
  }
  for (const [dependency, range] of Object.entries(
    manifest.dependencies ?? {},
  )) {
    if (dependency === ENGINE) {
      fail(
        "NS1",
        `${name}: lists ${ENGINE} in dependencies; it must be a peer`,
      );
    } else if (dependency.startsWith("@zealakit/")) {
      fail(
        "NS1",
        `${name}: lists ${dependency} in dependencies; cross-component deps are peers only`,
      );
    }
    if (typeof range === "string" && /^(link|file):/.test(range) && published) {
      fail(
        "NS2",
        `${name}: ${dependency} resolves through "${range}" in a published manifest`,
      );
    }
  }

  for (const file of srcFiles) {
    const relative = path.relative(rootDir, file);
    const source = readFileSync(file, "utf8");

    for (const match of source.matchAll(
      /(?:from\s+|import\s*\(?\s*|require\s*\(\s*)["']([^"']*@zealakit\/ui-engine[^"']*)["']/g,
    )) {
      const specifier = match[1];
      if (!PUBLIC_SUBPATHS.has(specifier)) {
        fail(
          "NQ7",
          `${relative}: imports "${specifier}" (only public entry points allowed)`,
        );
      }
    }
    if (/Symbol\.for\(\s*["']@zealakit\/ui-engine/.test(source)) {
      fail("NS5", `${relative}: reads an engine protocol key directly`);
    }
    if (/(?:export\s+)?function\s+getGlobalState/.test(source)) {
      fail("NQ2", `${relative}: defines its own getGlobalState`);
    }
    if (/Symbol\.for\(\s*["']@zealakit\/(?!ui-engine)/.test(source)) {
      fail("NQ2", `${relative}: defines its own page-global Symbol.for key`);
    }
    if (
      /setAttribute\(\s*["']aria-live["']/.test(source) ||
      /setAttribute\(\s*["']role["']\s*,\s*["'](?:status|alert)["']/.test(
        source,
      ) ||
      /["']aria-live["']\s*:/.test(source)
    ) {
      fail(
        "NQ2",
        `${relative}: creates its own announcement live region (use engine announce)`,
      );
    }
    for (const ban of SOURCE_BANS) {
      if (ban.pattern.test(source)) {
        fail(ban.code, `${relative}: ${ban.what}`);
      }
      ban.pattern.lastIndex = 0;
    }
  }
}

if (failures.length > 0) {
  for (const failure of failures) console.error(failure);
  console.error(`\ncheck-engine-usage: ${failures.length} violation(s).`);
  process.exit(1);
}

console.log(`check-engine-usage: OK (${PACKAGES.length} packages).`);
