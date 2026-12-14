// npm version changes package.json and the lockfile first. Registry dependencies
// also need an exact ref because shadcn does not inherit the caller's ref.
import { readFileSync, writeFileSync } from "node:fs";

const { version } = JSON.parse(readFileSync("package.json", "utf8"));
const registry = readFileSync("registry.json", "utf8");
const next = registry.replace(
  /("BITRATE-Labs\/basic-design-system\/[\w-]+)#v[^"]+"/g,
  `$1#v${version}"`,
);
writeFileSync("registry.json", next);
