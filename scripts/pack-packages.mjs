import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import {
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const output = join(root, "artifacts");
const packages = [
  "@zealakit/toggle",
  "@zealakit/toggle-vanilla",
  "@zealakit/toggle-react",
  "@zealakit/toggle-vue",
  "@zealakit/toggle-svelte",
];

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

for (const name of packages) {
  const result = spawnSync(
    "pnpm",
    ["--filter", name, "pack", "--pack-destination", output],
    {
      cwd: root,
      stdio: "inherit",
    },
  );
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

// A packed package must not carry workspace-only dev links or vendored core.
for (const file of (await readdir(output)).filter((name) =>
  name.endsWith(".tgz"),
)) {
  const tarball = join(output, file);
  const staging = await mkdtemp(join(output, ".strip-dev-"));
  try {
    const extracted = spawnSync("tar", ["-xzf", tarball, "-C", staging], {
      cwd: root,
    });
    if (extracted.status !== 0) {
      throw new Error(`could not extract ${file}`);
    }
    const pkgRoot = join(staging, "package");
    if (existsSync(join(pkgRoot, "dist", "vendor", "core"))) {
      throw new Error(`${file} still contains dist/vendor/core`);
    }
    const manifestPath = join(pkgRoot, "package.json");
    const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
    delete manifest.devDependencies;
    for (const section of [
      "dependencies",
      "peerDependencies",
      "optionalDependencies",
    ]) {
      for (const [dep, range] of Object.entries(manifest[section] ?? {})) {
        if (
          typeof range === "string" &&
          /^(workspace|link|file):/.test(range)
        ) {
          throw new Error(
            `${file}: ${section}.${dep} has unresolved protocol "${range}"`,
          );
        }
      }
    }
    await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
    await rm(tarball);
    const packed = spawnSync(
      "npm",
      ["pack", pkgRoot, "--ignore-scripts", "--pack-destination", output],
      { cwd: root, encoding: "utf8" },
    );
    if (packed.status !== 0) {
      throw new Error(`could not repack ${file}: ${packed.stderr}`);
    }
    const packedName = packed.stdout.trim().split("\n").pop();
    if (packedName !== basename(file)) {
      throw new Error(
        `repacked tarball name changed: expected ${file}, got ${packedName}`,
      );
    }
    console.log(`stripped devDependencies from ${file}`);
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}
