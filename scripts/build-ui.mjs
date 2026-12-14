// Emit the same sources used by Storybook and the registry. Package imports
// must resolve inside this package, even when a product uses a different alias.
import { readdirSync, rmSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = path.resolve(import.meta.dirname, "..");
const src = path.join(root, "src/components/ui");
const outDir = path.join(root, "dist/ui");
const files = readdirSync(src).filter((file) => file.endsWith(".tsx"));
const { config } = ts.readConfigFile(path.join(root, "tsconfig.json"), ts.sys.readFile);
const { options, errors } = ts.parseJsonConfigFileContent(config, ts.sys, root, {
  rootDir: src,
  outDir,
  noEmit: false,
  noEmitOnError: true,
  allowImportingTsExtensions: false,
  declaration: true,
  newLine: ts.NewLineKind.LineFeed,
  types: [],
});
const program = ts.createProgram(
  files.map((file) => path.join(src, file)),
  options,
);
function failOnErrors(diagnostics) {
  if (diagnostics.length) {
    throw new Error(
      ts.formatDiagnostics(diagnostics, {
        getCanonicalFileName: (name) => name,
        getCurrentDirectory: () => root,
        getNewLine: () => "\n",
      }),
    );
  }
}
failOnErrors([...errors, ...ts.getPreEmitDiagnostics(program)]);

rmSync(outDir, { recursive: true, force: true });
const result = program.emit(undefined, (filename, text) => {
  const linked = text.replaceAll(/"@\/components\/ui\/([\w-]+)"/g, '"./$1.js"');
  if (linked.includes('"@/')) throw new Error(`Unresolved alias in ${filename}`);
  ts.sys.writeFile(filename, linked);
});
failOnErrors(result.diagnostics);
