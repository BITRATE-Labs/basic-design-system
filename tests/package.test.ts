import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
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
  }
});
