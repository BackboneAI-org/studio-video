#!/usr/bin/env node
// Checks that no overlay card hides something that moves on screen.
// For each card in public/index.html, crops the area the card covers in the
// source video, over the card's time span, and asks ffmpeg for visual changes.
// With --carte, maps the whole video instead: when the screen changes inside the
// big zone, and the calm stretches where a big card can go.
// Usage: node check-screen.mjs <work-folder> [--carte] [threshold]
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const args = process.argv.slice(2);
const mapMode = args.includes("--carte");
const [dir = ".", thresholdArg] = args.filter((a) => a !== "--carte");
const threshold = Number(thresholdArg ?? 0.04);
const html = readFileSync(join(dir, "public/index.html"), "utf8");
const video = join(dir, "public/input-video.mp4");

// Geometry of each placement class, read from the CSS: ".big { left: …px; top: …px; width: …px; height: …px; }"
const zones = {};
for (const m of html.matchAll(/\.([\w-]+)\s*\{([^}]*)\}/g)) {
  const px = (prop) => Number((m[2].match(new RegExp(`(?:^|[;{\\s])${prop}:\\s*(-?\\d+)px`)) || [])[1]);
  const z = { x: px("left"), y: px("top"), w: px("width"), h: px("height") };
  if (Object.values(z).every(Number.isFinite)) zones[m[1]] = z;
}

const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

// Times (in seconds from the video start) where the cropped area changes.
function changes(z, start, end) {
  const run = spawnSync("ffmpeg", [
    "-hide_banner", "-nostats", "-ss", String(start), "-to", String(end), "-i", video,
    "-vf", `crop=${z.w}:${z.h}:${z.x}:${z.y},fps=4,scale=480:-1,select='gt(scene,${threshold})',metadata=print`,
    "-an", "-f", "null", "-",
  ], { encoding: "utf8" });
  return [...run.stderr.matchAll(/pts_time:([\d.]+)/g)].map((m) => start + Number(m[1]));
}

if (mapMode) {
  const duration = Number(spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video], { encoding: "utf8" }).stdout);
  const times = changes(zones.big, 0, duration);
  console.log(`L’écran change (zone big) à : ${times.map(mmss).join(", ") || "jamais"}`);
  console.log("\nPlages calmes de 8 s ou plus (une grande carte peut y aller si rien d’important n’est affiché) :");
  const bounds = [0, ...times, duration];
  for (let i = 1; i < bounds.length; i++) {
    if (bounds[i] - bounds[i - 1] >= 8) console.log(`  ${mmss(bounds[i - 1])} → ${mmss(bounds[i])}`);
  }
  process.exit(0);
}

const cards = [...html.matchAll(/<div class="card-host([^"]*)" id="([^"]+)" data-start="([\d.]+)" data-duration="([\d.]+)"/g)]
  .map(([, cls, id, start, dur]) => ({ id, start: +start, end: +start + +dur, zone: cls.trim().split(/\s+/).find((c) => zones[c]) }));

let flagged = 0;
console.log("carte\tde\tà\tzone\tchangements sous la carte");
for (const c of cards) {
  if (!c.zone) { console.log(`${c.id}\t${mmss(c.start)}\t${mmss(c.end)}\t?\tzone inconnue, non vérifiée`); continue; }
  const times = changes(zones[c.zone], c.start, c.end);
  if (times.length) flagged++;
  const verdict = times.length ? `⚠ ${times.length} : ${times.slice(0, 8).map(mmss).join(", ")}${times.length > 8 ? "…" : ""}` : "aucun";
  console.log(`${c.id}\t${mmss(c.start)}\t${mmss(c.end)}\t${c.zone}\t${verdict}`);
}
console.log(flagged ? `\n${flagged} carte(s) à regarder de près.` : "\nAucune carte ne cache un écran qui bouge.");
