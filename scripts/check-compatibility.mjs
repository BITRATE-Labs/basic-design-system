// Compare the shipping package with the highest stable tag in this major.
// Read the old declarations as data. Never install or execute the old package.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { checkExports, checkRootTokens, requiredPackages } from "./component-compatibility.mjs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const read = (file) => JSON.parse(readFileSync(file, "utf8"));
const pkg = read("package.json");
const major = pkg.version.split(".")[0];
const stable = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const tag = git("tag", "--list", `v${major}.*`, "--sort=-version:refname")
  .split("\n")
  .find((ref) => stable.test(ref));

if (git("rev-parse", "--is-shallow-repository") === "true") {
  throw new Error("Fetch full history and tags before comparing releases.");
}
if (!tag) {
  console.log(`No stable v${major} tag yet. This release establishes the baseline.`);
  process.exit(0);
}

const originalFiles = new Map();
function previous(file) {
  if (!originalFiles.has(file)) originalFiles.set(file, git("show", `${tag}:${file}`));
  return originalFiles.get(file);
}
const old = JSON.parse(previous("package.json"));
assert.equal("v" + old.version, tag, "Tag and package version disagree");
assert.equal(pkg.name, old.name);
for (const name of Object.keys(old.exports)) {
  assert.ok(pkg.exports[name], `Missing package export ${name}`);
}
for (const [name, range] of Object.entries(old.peerDependencies)) {
  assert.equal(pkg.peerDependencies[name], range, `Review the peer contract for ${name}`);
}
for (const name of Object.keys(pkg.peerDependencies)) {
  assert.ok(pkg.peerDependenciesMeta[name]?.optional, `New required peer ${name}`);
}
for (const name of ["@ui-sdk/core", "@ui-sdk/react"]) {
  assert.equal(pkg.devDependencies[name], old.devDependencies[name], `SDK pin changed for ${name}`);
}
const items = new Set(read("registry.json").items.map((item) => item.name));
for (const { name } of JSON.parse(previous("registry.json")).items) {
  assert.ok(items.has(name), `Removed registry item ${name}`);
}

// Check that applications can still call each control with its old props.
// Token values can change. Keep their names, including all previous list entries.
const scratch = mkdtempSync(path.resolve("node_modules", ".ui-compat-"));
try {
  const lines = [
    "type Accepts<Old, New extends Old> = New;",
    "type Shape<T> = T extends string ? string : T extends number ? number : { [K in keyof T]: Shape<T[K]> };",
    'type OldTokens = typeof import("./tokens.js");',
    'type NewTokens = typeof import("../../dist/tokens.js");',
    'type Roles = Accepts<NewTokens["colorRoles"][number], OldTokens["colorRoles"][number]>;',
    'type Brands = Accepts<NewTokens["brands"][number], OldTokens["brands"][number]>;',
    'type Scales = Accepts<Shape<OldTokens["scales"]>, NewTokens["scales"]>;',
  ];
  const files = git("ls-tree", "-r", "--name-only", tag, "dist").split("\n");
  for (const file of files.filter((f) => /^dist\/(foundations|palettes\/[\w-]+)\.css$/.test(f))) {
    const sheet = file.slice(5);
    const target = new URL(import.meta.resolve(`${pkg.name}/${sheet}`));
    checkRootTokens(sheet, previous(file), readFileSync(target, "utf8"));
  }
  const controls = files.filter((file) => /^dist\/ui\/[\w-]+\.js$/.test(file));
  for (const entry of controls) {
    const allowed = requiredPackages(entry, previous);
    for (const name of requiredPackages(entry, (file) => readFileSync(file, "utf8"))) {
      assert.ok(
        allowed.has(name) || pkg.dependencies?.[name],
        `New peer ${name} required by ${entry}`,
      );
    }
  }
  for (const file of files.filter((file) => file.endsWith(".d.ts"))) {
    assert.match(file, /^dist\/(tokens|(?:ui|brands)\/[\w-]+)\.d\.ts$/);
    const name = file.slice(5, -5);
    const destination = path.join(scratch, file.slice(5));
    mkdirSync(path.dirname(destination), { recursive: true });
    writeFileSync(destination, previous(file));
    if (name === "tokens") continue;
    const before = `typeof import("./${name}.js")`;
    const after = `typeof import("../../dist/${name}.js")`;
    const expected = name.startsWith("brands/") ? `Shape<${before}>` : before;
    lines.push(`type Check${lines.length} = Accepts<${expected}, ${after}>;`);
  }
  const file = path.join(scratch, "compare.ts");
  writeFileSync(file, lines.join("\n"));
  const program = ts.createProgram([file], {
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    types: [],
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
  });
  const diagnostics = ts.getPreEmitDiagnostics(program);
  if (diagnostics.length) {
    throw new Error(
      ts.formatDiagnostics(diagnostics, {
        getCurrentDirectory: process.cwd,
        getCanonicalFileName: (name) => name,
        getNewLine: () => "\n",
      }),
    );
  }
  const checker = program.getTypeChecker();
  for (const entry of controls) {
    const name = entry.slice(5, -3) + ".d.ts";
    checkExports(
      checker,
      program.getSourceFile(path.join(scratch, name)),
      program.getSourceFile(path.resolve("dist", name)),
    );
  }
  console.log(`Shared UI contract is compatible with ${tag}.`);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
