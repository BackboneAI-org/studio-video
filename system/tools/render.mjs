#!/usr/bin/env node
// Checks the composition, then renders output.mp4 (picture only: the sound is mixed by mix-sfx.mjs).
// Usage: node render.mjs <work-folder>
import { join, resolve } from "node:path";
import { run, runTee, need } from "./lib/run.mjs";
import { studioBin } from "./lib/paths.mjs";

const dir = resolve(need(process.argv[2], "work folder", "node render.mjs <work-folder>"));
const hf = studioBin("hyperframes");
run(hf, ["lint", "public"], { cwd: dir });
console.log("Fabrication de la vidéo… (environ une seconde de calcul par seconde de vidéo)");
const t0 = Date.now();
await runTee(hf, ["render", "public", "-o", "output.mp4", "--fps", "30"], join(dir, "render.log"),
  { cwd: dir, env: { PRODUCER_BROWSER_GPU_MODE: "hardware" }, quiet: true });
console.log(`output.mp4 prêt en ${Math.round((Date.now() - t0) / 1000)} s (journal : render.log)`);
