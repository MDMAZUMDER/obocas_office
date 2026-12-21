import { createHash } from "node:crypto";
import { mkdirSync, cpSync, readFileSync, readdirSync } from "node:fs";
const assets = {},
  tags = {};
for (const path of readdirSync("out", { recursive: true })) {
  if (/\.woff2?$/.test(path))
    assets["/" + path] = readFileSync("out/" + path).toString("base64");
  if (/\.(html|css|js|txt)$/.test(path))
    assets["/" + path] = readFileSync("out/" + path, "utf8");
}
for (const [file, data] of Object.entries(assets))
  if (file.endsWith(".html"))
    tags[file] = 'W/"' + createHash("sha256").update(data).digest("hex") + '"';
mkdirSync("dist/server", { recursive: true });
for (const folder of [".openai", "drizzle"])
  cpSync(folder, "dist/" + folder, { recursive: true });
const { build } = await import("esbuild");
await build({
  entryPoints: ["worker/index.mjs"],
  outfile: "dist/server/index.js",
  bundle: true,
  format: "esm",
  platform: "browser",
  target: "es2022",
  banner: {
    js:
      "const assets=" +
      JSON.stringify(assets) +
      ", tags=" +
      JSON.stringify(tags) +
      ";",
  },
});
