#!/usr/bin/env node
// Checks that everything the studio needs is installed, and says how to install what is missing.
// Usage: node system/tools/check-setup.mjs
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { root } from "./lib/paths.mjs";

const os = process.platform === "darwin" ? "mac" : process.platform === "win32" ? "windows" : "linux";
const has = (cmd, args = ["-version"]) => spawnSync(cmd, args, { stdio: "ignore", shell: process.platform === "win32" }).status === 0;
const HOW = {
  ffmpeg: { mac: "brew install ffmpeg", windows: "winget install --id Gyan.FFmpeg -e", linux: "sudo apt install ffmpeg" },
  node: { mac: "brew install node", windows: "winget install --id OpenJS.NodeJS.LTS -e", linux: "https://nodejs.org" },
};
const rows = [];
const major = Number(process.versions.node.split(".")[0]);
rows.push(["Node.js 22 ou plus", major >= 22, `version ${process.versions.node}`, HOW.node[os]]);
rows.push(["ffmpeg", has("ffmpeg"), "", HOW.ffmpeg[os]]);
rows.push(["ffprobe", has("ffprobe"), "", HOW.ffmpeg[os]]);
const hf = join(root, "node_modules", ".bin", process.platform === "win32" ? "hyperframes.cmd" : "hyperframes");
rows.push(["HyperFrames", existsSync(hf), "", "npm install (à la racine du studio)"]);
rows.push(["Bruitages", existsSync(join(root, "system", "sfx", "whoosh.wav")), "", "le dossier system/sfx est incomplet : retélécharge le studio"]);
const brand = existsSync(join(root, "ma-marque", "brand.css"));

let ok = true;
for (const [name, good, note, fix] of rows) {
  console.log(`${good ? "✅" : "❌"} ${name}${note ? ` (${note})` : ""}${good ? "" : ` → ${fix}`}`);
  ok &&= good;
}
console.log(brand ? "✅ Ta marque est configurée (ma-marque/)" : "ℹ️  Pas encore de marque : le studio utilise la marque démo (skill configurer-ma-marque)");
if (ok && existsSync(hf)) {
  const doc = spawnSync(hf, ["doctor"], { encoding: "utf8", shell: process.platform === "win32" });
  const keep = (doc.stdout || doc.stderr).split("\n").filter((l) => /\b(whisper-cpp|Chrome|FFmpeg|FFprobe)\b/.test(l));
  console.log("\nHyperFrames :\n" + keep.map((l) => l.trim()).join("\n"));
  console.log("(La transcription et le navigateur de rendu s’installent tout seuls au premier montage s’ils manquent.)");
}
process.exit(ok ? 0 : 1);
