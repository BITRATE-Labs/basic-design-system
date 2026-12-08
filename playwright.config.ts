import { createHash } from "node:crypto";
import { defineConfig } from "@playwright/test";

// Checks over the built static Storybook (npm run build-storybook first).
// stories: every story renders without errors; `npm run test:stories`, any platform.
// agent: drives stories through the ui-sdk agent bridge; `npm run test:agent`, any platform.
// Each checkout serves its own build on its own port and never reuses a server it finds:
// a server left by another worktree serves that worktree's build, so the stories would be
// checked against the wrong code and failing ones would pass. A collision fails loudly.
const checkout = createHash("sha1")
  .update(import.meta.dirname)
  .digest()
  .readUInt16BE(0);
const port = 6100 + (checkout % 900);

export default defineConfig({
  projects: [
    { name: "stories", testDir: "tests/stories", testMatch: "*.render.ts" },
    { name: "agent", testDir: "tests/agent", testMatch: "*.agent.ts" },
  ],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    viewport: { width: 1024, height: 768 },
  },
  webServer: {
    command: `vite preview --outDir storybook-static --host 127.0.0.1 --port ${port} --strictPort`,
    url: `http://127.0.0.1:${port}/index.json`,
    reuseExistingServer: false,
  },
});
