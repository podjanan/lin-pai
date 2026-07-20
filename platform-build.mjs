import { spawnSync } from "node:child_process";

const isVercel = process.env.VERCEL === "1";
const entrypoint = isVercel
  ? "./node_modules/next/dist/bin/next"
  : "./node_modules/vinext/dist/cli.js";
const args = isVercel ? ["build"] : ["build"];

const result = spawnSync(process.execPath, [entrypoint, ...args], {
  stdio: "inherit",
  env: {
    ...process.env,
    WRANGLER_LOG_PATH:
      process.env.WRANGLER_LOG_PATH ?? ".wrangler/wrangler.log",
  },
});

if (result.error) {
  throw result.error;
}

process.exit(result.status ?? 1);
