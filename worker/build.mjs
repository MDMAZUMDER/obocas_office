import { createHash } from "node:crypto";
import { mkdirSync, cpSync, readFileSync, readdirSync } from "node:fs";
const apk = readFileSync("receiver/downloads/ObocasReceiver-test.apk");
if (createHash("sha256").update(apk).digest("hex") !==
    "2ecbe20d0e52e0276243fbe485d7b5f8ca9b7c813ab3fb3dd4eb4b10076e852d")
  throw Error("Unexpected receiver APK. Verify the new build before publishing.");
const assets = { receiverApk: apk.toString("base64") },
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
