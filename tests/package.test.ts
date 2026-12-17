import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { expect, it } from "vitest";

const require = createRequire(import.meta.url);
const read = (file: string) => readFileSync(file, "utf8");
const pkg = JSON.parse(read("package.json"));
const resolve = (entry: string) => require.resolve(`${pkg.name}/${entry}`);

it("ships ready-to-use imports without installing build tools or UI peers for token consumers", () => {
  for (const hook of ["preinstall", "install", "postinstall", "prepare", "prepack"]) {
    expect(pkg.scripts[hook]).toBeUndefined();
  }
  expect(pkg.files).toContain("dist");
  expect(pkg.files).toContain("theme/ui.css");
  expect(read(resolve("ui.css"))).toContain('@source "../dist/ui/*.js"');
  const lock = JSON.parse(read("package-lock.json")).packages[""];
  expect(lock.version).toBe(pkg.version);
  expect(lock.peerDependencies).toEqual(pkg.peerDependencies);
  expect(lock.peerDependenciesMeta).toEqual(pkg.peerDependenciesMeta);
});

it("maps typed imports to the same declarations under legacy Node resolution", () => {
  // Resolve from a consumer, outside this package's own scope. Only mount the package.
  const prefix = `/consumer/node_modules/${pkg.name}/`;
  const host: ts.ModuleResolutionHost = {
    fileExists: (file) => file.startsWith(prefix) && ts.sys.fileExists(file.slice(prefix.length)),
    readFile: (file) =>
      file.startsWith(prefix) ? ts.sys.readFile(file.slice(prefix.length)) : undefined,
  };
  for (const entry of ["tokens", "brands/chronote", "ui/item-group"]) {
    const resolveTypes = (moduleResolution: ts.ModuleResolutionKind) =>
      ts.resolveModuleName(`${pkg.name}/${entry}`, "/consumer/index.ts", { moduleResolution }, host)
        .resolvedModule?.resolvedFileName;
    const modern = resolveTypes(ts.ModuleResolutionKind.Bundler);
    expect(modern).toBe(`${prefix}dist/${entry}.d.ts`);
    expect(resolveTypes(ts.ModuleResolutionKind.Node10)).toBe(modern);
  }
});

function expectControlImports(body: string, controls: string[]) {
  for (const [, dependency] of body.matchAll(/from "([^"]+)"/g)) {
    if (dependency.startsWith(".")) {
      expect(dependency).toMatch(/^\.\/[\w-]+\.js$/);
      expect(controls).toContain(dependency.slice(2, -3) + ".tsx");
    } else {
      const peer = dependency
        .split("/")
        .slice(0, dependency.startsWith("@") ? 2 : 1)
        .join("/");
      expect(pkg.peerDependencies[peer], dependency).toBeTruthy();
      expect(pkg.peerDependenciesMeta[peer]?.optional, dependency).toBe(true);
    }
  }
}

it("resolves each registry control and its types without the app's source aliases", () => {
  const controls = readdirSync("src/components/ui").filter((file) => file.endsWith(".tsx"));
  const registry = JSON.parse(read("registry.json"));
  const sources = registry.items.flatMap((item: { files: { path: string }[] }) =>
    item.files.map((f) => f.path),
  );
  for (const source of controls) {
    const name = source.slice(0, -4);
    const file = "src/components/ui/" + source;
    expect(sources).toContain(file);
    const js = read(resolve("ui/" + name));
    const declaration = read(pkg.exports["./ui/*"].types.replace("*", name));
    expect(js.startsWith('"use client"'), name).toBe(read(file).startsWith('"use client"'));
    for (const body of [js, declaration]) {
      expect(body, name).not.toMatch(/["']@\/|node_modules[\\/]/);
      expectControlImports(body, controls);
    }
  }
});

it("shares one list container across both import paths and the Item registry copy", async () => {
  const { ItemGroup } = await import("../dist/ui/item-group.js");
  const item = await import("../dist/ui/item.js");
  expect(ItemGroup).toBe(item.ItemGroup);
  const html = renderToStaticMarkup(
    createElement(ItemGroup, { "aria-label": "Results", className: "gap-0" }),
  );
  expect(html).toContain('role="list"');
  expect(html).toContain('aria-label="Results"');
  expect(html).toContain('data-slot="item-group"');
  expect(html).toContain("gap-0");
  expect(html).not.toContain("gap-4");
  const registry = JSON.parse(read("registry.json"));
  const files = registry.items.find((entry: { name: string }) => entry.name === "item").files;
  expect(files).toContainEqual({ path: "src/components/ui/item-group.tsx", type: "registry:ui" });
});
