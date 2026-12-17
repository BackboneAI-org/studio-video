#!/usr/bin/env node
// Draws contact sheets, 6 x 5 images at most each, one every <step> seconds,
// plus one JPEG per image named by its time (planches/img-0130.jpg = 1:30).
// By default it reads the prepared video (public/input-video.mp4) into planches/;
// with --rendu it reads the render (output.mp4) into planches-rendu/, to check the effects.
// Usage: node contact-sheet.mjs <work-folder> <from-s> <to-s> <step-s> [--rendu]
import { mkdirSync, readdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { run, need } from "./lib/run.mjs";

const usage = "node contact-sheet.mjs <work-folder> <from-s> <to-s> <step-s> [--rendu]";
const rendu = process.argv.includes("--rendu");
const [dirArg, fromArg, toArg, stepArg] = process.argv.slice(2).filter((a) => a !== "--rendu");
const dir = need(dirArg, "work folder", usage);
const from = Number(need(fromArg, "from", usage));
const to = Number(need(toArg, "to", usage));
const step = Number(need(stepArg, "step", usage));

const sheets = join(dir, rendu ? "planches-rendu" : "planches");
rmSync(sheets, { recursive: true, force: true });
mkdirSync(sheets, { recursive: true });
const video = rendu ? join(dir, "output.mp4") : join(dir, "public", "input-video.mp4");
const pad = (n) => String(Math.floor(n)).padStart(2, "0");

for (let t = from; t < to; t += step) {
  const name = `img-${pad(t / 60)}${pad(t % 60)}.jpg`;
  run("ffmpeg", ["-v", "error", "-y", "-ss", String(t), "-i", video, "-frames:v", "1", "-vf", "scale=640:-1", join(sheets, name)]);
}

// ffmpeg's glob patterns do not exist on Windows: list the images in a concat file instead.
const images = readdirSync(sheets).filter((f) => /^img-.*\.jpg$/.test(f)).sort();
const list = join(sheets, "images.txt");
writeFileSync(list, images.map((f) => `file '${f}'`).join("\n") + "\n");
// A grid no bigger than the images, so a short video does not leave a sheet mostly black.
const cols = Math.min(6, images.length), rows = Math.min(5, Math.ceil(images.length / cols));
run("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-vf", `scale=480:-1,tile=${cols}x${rows}`, join(sheets, "planche-%02d.jpg")]);
rmSync(list);

const count = readdirSync(sheets).filter((f) => /^planche-.*\.jpg$/.test(f)).length;
console.log(`Planches${rendu ? " du rendu" : ""} : ${count} (une image toutes les ${step} s, de ${from} à ${to} s) → ${sheets}`);
