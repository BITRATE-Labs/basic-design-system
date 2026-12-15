import { execFileSync } from "node:child_process";
import path from "node:path";

export function setup() {
  // Generating tokens recreates dist/brands. Finish before the package tests resolve its types.
  const root = path.resolve(import.meta.dirname, "..");
  execFileSync(process.execPath, [path.join(root, "scripts/build-tokens.mjs")], { cwd: root });
}
