import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import ts from "typescript";
import {
  checkExports,
  checkRootTokens,
  requiredPackages,
} from "../scripts/component-compatibility.mjs";

it("preserves published CSS names on the default root while allowing new values and roles", () => {
  const before = ":root { --bl-control-lg: 2.75rem; --bl-icon-sm: 1rem; }";
  const check = (after) => checkRootTokens("foundations.css", before, after);
  expect(() =>
    check(":root { --bl-icon-sm: 1rem; --bl-control-lg: 3rem; --bl-new: 1px; }"),
  ).not.toThrow();
  expect(() =>
    check(`/* --bl-control-lg: 2.75rem; */
:root { --bl-icon-sm: var(--bl-control-lg); }
@media (pointer: coarse) { :root { --bl-control-lg: 3rem; } }`),
  ).toThrow("foundations.css lost --bl-control-lg");
});

const original = `
  type Option = { name: string; selected?: boolean };
  declare function Choice(props: { option: Option; showClear?: boolean }): void;
  export { Choice, type Option };
`;

// No Git tags or network access are needed to exercise a consumer break.
function compare(next, before = original) {
  const options = { strict: true, noLib: true, types: [] };
  const host = ts.createCompilerHost(options);
  host.getSourceFile = (name) =>
    ts.createSourceFile(name, name === "before.d.ts" ? before : next, ts.ScriptTarget.ES2022);
  const files = ["before.d.ts", "after.d.ts"];
  const program = ts.createProgram(files, options, host);
  checkExports(program.getTypeChecker(), ...files.map((f) => program.getSourceFile(f)));
}

it("accepts a new optional prop and rejects removed optional props and public types", () => {
  expect(() =>
    compare(original.replace("showClear?", "loading?: boolean; showClear?")),
  ).not.toThrow();
  expect(() => compare(original.replace("showClear?: boolean", ""))).toThrow("Choice.showClear");
  expect(() => compare(original.replace("selected?: boolean", ""))).toThrow("Option.selected");
  expect(() => compare(original.replace(", type Option", ""))).toThrow("export Option");
});

it("keeps symbol keys when comparing iterable props and string arguments", () => {
  // Supply the shared symbol once in this in-memory program without the standard library.
  const globals = `
    declare global {
      interface SymbolConstructor { readonly iterator: unique symbol }
      var Symbol: SymbolConstructor;
      interface String { [Symbol.iterator](): unknown }
    }
  `;
  const declarations = `
    export declare function useFilterChip(label: string): void;
    export declare function Menu(props: { [Symbol.iterator]?(): unknown }): void;
  `;
  const before = globals + declarations;
  expect(() => compare(declarations, before)).not.toThrow();
  expect(() => compare(declarations.replace("[Symbol.iterator]?(): unknown", ""), before)).toThrow(
    "Removed Menu.",
  );
});

it("tracks a peer introduced by a nested control, including cyclic imports", () => {
  const sources = {
    "dist/ui/list.js": 'import { Item } from "./item.js"; import { jsx } from "react/jsx-runtime";',
    "dist/ui/item.js": 'import "./list.js"; import { Icon } from "@example/icons/status";',
  };
  const packages = () => requiredPackages("dist/ui/list.js", (file) => sources[file]);
  expect(packages()).toEqual(new Set(["react", "@example/icons"]));
  sources["dist/ui/item.js"] += 'import "sonner";';
  expect(packages()).toContain("sonner");
});

it("keeps the list container independent of the interactive Item controls", () => {
  const peers = requiredPackages("dist/ui/item-group.js", (file) => {
    const js = readFileSync(file, "utf8");
    expect(js, file).not.toMatch(/["']use client["']/);
    return js;
  });
  expect(peers).toEqual(new Set(["react", "cn"]));
});
