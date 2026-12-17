#!/usr/bin/env node
// Checks the composition, then renders output.mp4 (picture only: the sound is mixed by mix-sfx.mjs).
// Usage: node render.mjs <work-folder>
import { join, resolve } from "node:path";
import { run, runTee, need } from "./lib/run.mjs";
import { studioBin } from "./lib/paths.mjs";

const dir = resolve(need(process.argv[2], "work folder", "node render.mjs <work-folder>"));
const hf = studioBin("hyperframes");
run(hf, ["lint", "public"], { cwd: dir });
await runTee(hf, ["render", "public", "-o", "output.mp4", "--fps", "30"], join(dir, "render.log"),
  { cwd: dir, env: { PRODUCER_BROWSER_GPU_MODE: "hardware" } });
