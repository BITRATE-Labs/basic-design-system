import assert from "node:assert/strict";
import ts from "typescript";

// Generated scales and palettes start with an unconditional :root block.
// A reference, comment or reduced-motion override cannot supply a default.
export function checkRootTokens(sheet, before, after) {
  const names = (css) => {
    const root = css.replace(/\/\*.*?\*\//gs, "").match(/^\s*:root\s*\{([^{}]*)\}/);
    assert.ok(root, `Missing default :root in ${sheet}`);
    const declarations = root[1].matchAll(/(?:^|;)\s*(--[\w-]+)\s*:\s*[^;\s]/g);
    return new Set(Array.from(declarations, (match) => match[1]));
  };
  const current = names(after);
  for (const token of names(before)) {
    assert.ok(current.has(token), `${sheet} lost ${token}`);
  }
}

// Assignability alone misses optional props (excess-property checks) and
// type-only exports, which are absent from typeof import(...).
export function checkExports(checker, before, after) {
  function exportsOf(file) {
    const module = checker.getSymbolAtLocation(file);
    assert.ok(module, `Missing module ${file.fileName}`);
    return new Map(
      checker
        .getExportsOfModule(module)
        .map((symbol) => [
          symbol.name,
          symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol,
        ]),
    );
  }

  function preserveKeys(previous, current, name) {
    // Both declarations share a program. Use the checker's keys directly, since
    // getProperty treats a symbol key such as Symbol.iterator as a string.
    const keys = new Set(
      current
        ?.getNonNullableType()
        .getProperties()
        .map((key) => key.escapedName),
    );
    for (const key of previous.getNonNullableType().getProperties()) {
      assert.ok(keys.has(key.escapedName), `Removed ${name}.${key.name}`);
    }
  }

  const next = exportsOf(after);
  for (const [name, prior] of exportsOf(before)) {
    const current = next.get(name);
    assert.ok(current, `Removed export ${name}`);
    if (prior.flags & ts.SymbolFlags.Type) {
      assert.ok(current.flags & ts.SymbolFlags.Type, `Removed type ${name}`);
      const oldType = checker.getDeclaredTypeOfSymbol(prior);
      const newType = checker.getDeclaredTypeOfSymbol(current);
      preserveKeys(oldType, newType, name);
      assert.ok(checker.isTypeAssignableTo(oldType, newType), `Incompatible type ${name}`);
    }
    if (prior.flags & ts.SymbolFlags.Value) {
      const props = (symbol) => {
        const signature = checker.getTypeOfSymbol(symbol).getCallSignatures()[0];
        const first = signature?.getParameters()[0];
        return first && checker.getTypeOfSymbol(first);
      };
      const previous = props(prior);
      if (previous) preserveKeys(previous, props(current), name);
    }
  }
}

// A new peer on a nested control can break a product that only installed the
// original entry point's peers. Follow local imports, including cycles, once.
export function requiredPackages(entry, read) {
  const packages = new Set();
  const visited = new Set();
  function visit(file) {
    if (visited.has(file)) return;
    visited.add(file);
    for (const { fileName } of ts.preProcessFile(read(file), true, true).importedFiles) {
      if (fileName.startsWith(".")) {
        assert.match(fileName, /^\.\/[\w-]+\.js$/);
        visit("dist/ui/" + fileName.slice(2));
      } else {
        packages.add(
          fileName
            .split("/")
            .slice(0, fileName.startsWith("@") ? 2 : 1)
            .join("/"),
        );
      }
    }
  }
  visit(entry);
  return packages;
}
