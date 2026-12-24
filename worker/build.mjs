import { createHash } from "node:crypto";
import { mkdirSync, cpSync, readFileSync, readdirSync } from "node:fs";
const apk = readFileSync("receiver/downloads/ObocasReceiver-test.apk");
if (createHash("sha256").update(apk).digest("hex") !==
    "c18cd2c5052f80ca9708d056a70a3fe55ecba99b6f257a9e7b9290be32d03148")
  throw Error("Unexpected receiver APK. Verify the new build before publishing.");
const importer = readFileSync("sms-import/ObocasSMSImport.apk");
if(createHash("sha256").update(importer).digest("hex")!=="54ce41c459486e0d95a82b085286337ec84d66b26fd108f85358ec3234687f6c")throw Error("Check SMS Import APK");
const assets = { importer:importer.toString("base64"), receiverApk: apk.toString("base64") },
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
