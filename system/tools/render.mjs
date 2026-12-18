#!/usr/bin/env node
// Checks the composition, then renders it. Three uses, in the order of a montage:
//   --planche        stills of every scene of plan.json, drawn from the composition, before any render
//                    → planche-plan/ (seconds, not minutes: the person checks the effects first)
//   --echantillon 5  the first 5 seconds only (the hook) → echantillon.mp4, to validate the style
//   (nothing)        the whole video → output.mp4 (picture only: the sound is mixed by mix-sfx.mjs)
// Usage: node render.mjs <work-folder> [--planche | --echantillon <seconds>]
import { copyFileSync, existsSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { run, runTee, need } from "./lib/run.mjs";
import { studioBin } from "./lib/paths.mjs";

const usage = "node render.mjs <work-folder> [--planche | --echantillon <seconds>]";
const argv = process.argv.slice(2);
const dir = resolve(need(argv[0], "work folder", usage));
const hf = studioBin("hyperframes");
const index = join(dir, "public", "index.html");
const backup = join(dir, "public", "index.html.complet");

// A sample interrupted half-way leaves the full composition aside: put it back first.
if (existsSync(backup)) renameSync(backup, index);
run(hf, ["lint", "public"], { cwd: dir });

if (argv.includes("--planche")) {
  const plan = JSON.parse(readFileSync(join(dir, "plan.json"), "utf8"));
  // Just after each scene starts (its entrance has played), in its middle when it is long, and every
  // 2 s in between, so a label placed late in a scene or an empty box also shows on the sheet.
  const scenes = (plan.scenes ?? []).flatMap((s) => {
    const at = [Math.min(s.debut + 0.6, s.fin - 0.05)];
    if (s.fin - s.debut > 3) at.push((s.debut + s.fin) / 2);
    return at;
  });
  const grid = [];
  for (let t = 1; t < (plan.duree ?? 0) - 0.3; t += 2) grid.push(t);
  const times = [...scenes, ...grid].sort((a, b) => a - b)
    .filter((t, i, all) => i === 0 || t - all[i - 1] >= 0.5)
    .map((t) => Math.max(0, Math.round(t * 100) / 100));
  if (!times.length) { console.error("plan.json n’a pas encore de scènes : remplis le plan avant la planche."); process.exit(1); }
  run(hf, ["snapshot", "public", "--at", times.join(","), "--no-end", "-o", join(dir, "planche-plan")], { cwd: dir, quiet: true });
  console.log(`Planche du plan : ${times.length} images (chaque scène, et une toutes les 2 s) → ${join(dir, "planche-plan")}`);
  process.exit(0);
}

const sampleAt = argv.indexOf("--echantillon");
if (sampleAt >= 0) {
  const seconds = Number(need(argv[sampleAt + 1], "seconds", usage));
  const full = readFileSync(index, "utf8");
  copyFileSync(index, backup);
  const t0 = Date.now();
  try {
    // Only the root composition gets the shorter duration; everything after it is simply not drawn.
    writeFileSync(index, full.replace(/(<div id="stage"[^>]*data-duration=")[\d.]+(")/, `$1${seconds}$2`));
    console.log(`Échantillon des ${seconds} premières secondes…`);
    await runTee(hf, ["render", "public", "-o", "echantillon.mp4", "--fps", "30"], join(dir, "render.log"),
      { cwd: dir, env: { PRODUCER_BROWSER_GPU_MODE: "hardware" }, quiet: true });
  } finally {
    renameSync(backup, index);
  }
  // The voice on top, so the person judges the cuts with the words (sound effects come with mix-sfx.mjs).
  const silent = join(dir, "echantillon-image.mp4");
  renameSync(join(dir, "echantillon.mp4"), silent);
  run("ffmpeg", ["-v", "error", "-y", "-i", silent, "-t", String(seconds), "-i", join(dir, "audio.mp3"),
    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-shortest", join(dir, "echantillon.mp4")]);
  rmSync(silent);
  console.log(`echantillon.mp4 prêt en ${Math.round((Date.now() - t0) / 1000)} s (avec la voix, sans les bruitages)`);
  process.exit(0);
}

console.log("Fabrication de la vidéo… (environ une seconde de calcul par seconde de vidéo)");
const t0 = Date.now();
await runTee(hf, ["render", "public", "-o", "output.mp4", "--fps", "30"], join(dir, "render.log"),
  { cwd: dir, env: { PRODUCER_BROWSER_GPU_MODE: "hardware" }, quiet: true });
console.log(`output.mp4 prêt en ${Math.round((Date.now() - t0) / 1000)} s (journal : render.log)`);
