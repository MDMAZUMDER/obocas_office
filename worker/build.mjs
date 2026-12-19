import {
  mkdirSync,
  cpSync,
  readFileSync,
  writeFileSync,
  readdirSync,
} from "node:fs";
const assets = {};
for (const path of readdirSync("out", { recursive: true })) {
  if (/\.woff2?$/.test(path))
    assets["/" + path] = readFileSync("out/" + path).toString("base64");
  if (/\.(html|css|js|txt)$/.test(path))
    assets["/" + path] = readFileSync("out/" + path, "utf8");
}
mkdirSync("dist/server", { recursive: true });
for (const folder of [".openai", "drizzle"])
  cpSync(folder, "dist/" + folder, { recursive: true });
writeFileSync(
  "dist/server/index.js",
  "const assets=" +
    JSON.stringify(assets) +
    ";\n" +
    readFileSync("worker/members.mjs", "utf8") +
    "\n" +
    readFileSync("worker/index.mjs", "utf8").replace(
      /^import .*members.mjs.*$/m,
      "",
    ),
);
