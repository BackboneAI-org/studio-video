#!/usr/bin/env node
// Cuts the silences out of a video and writes the work video.
//
// Keeps `pad` seconds of air on each side of every cut and adds a 0.02 s audio fade at each
// junction, so a cut never clicks. Writes, in the work folder:
//   public/input-video.mp4  the cut video (vertical sources are scaled to 1080 x 1920)
//   audio.mp3               its sound, for transcribe.mjs and mix-sfx.mjs
//   cuts.json               the kept ranges on the source timeline, and the new duration
// The last word is followed by `tail` seconds (1.0 by default, so the end never feels cut short):
// the source's own frames first, then the last frame held, with the sound fading out.
// With --no-cut, the video is only re-encoded (a video already edited elsewhere).
//
// Usage: node cut-silences.mjs <work-folder> <source.mp4> [--noise -38] [--min 0.18] [--pad 0.06] [--tail 1.0] [--no-cut]
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { run, probe, need } from "./lib/run.mjs";

const usage = "node cut-silences.mjs <work-folder> <source.mp4> [--noise -38] [--min 0.18] [--pad 0.06] [--tail 1.0] [--no-cut]";
const argv = process.argv.slice(2);
const opt = (name, def) => { const i = argv.indexOf(`--${name}`); return i >= 0 ? Number(argv[i + 1]) : def; };
const positional = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === "--no-cut") continue;
  if (argv[i].startsWith("--")) { i++; continue; } // a flag and its value
  positional.push(argv[i]);
}
const folder = resolve(need(positional[0], "work folder", usage));
const src = resolve(need(positional[1], "source video", usage));
const noise = opt("noise", -38), min = opt("min", 0.18), pad = opt("pad", 0.06), tail = opt("tail", 1.0);
const noCut = argv.includes("--no-cut");

const { width: w, height: h, duration } = probe(src);
const r3 = (x) => Math.round(x * 1000) / 1000;

let keep = [[0, r3(duration)]];
let hold = 0;
if (!noCut) {
  const log = spawnSync("ffmpeg", ["-v", "info", "-i", src, "-af", `silencedetect=noise=${noise}dB:d=${min}`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const starts = [...log.matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]));
  const ends = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
  keep = [];
  let cursor = 0, lastWord = duration;
  for (let i = 0; i < starts.length; i++) {
    const s = starts[i], e = ends[i] ?? duration;
    const a = s + pad, b = e - pad;
    if (e >= duration - 0.3) { // silence until the end (or a click under 0.3 s after it): stop after the last word
      lastWord = s;
      keep.push([r3(cursor), r3(Math.min(s + tail, duration))]);
      cursor = null;
      break;
    }
    if (b - a < 0.1) continue; // too short once the air is kept: a cut that small only jolts
    if (a > cursor) keep.push([r3(cursor), r3(a)]);
    cursor = b;
  }
  if (cursor !== null && duration - cursor > 0.05) keep.push([r3(cursor), r3(duration)]);
  // The video often ends right on the last word: freeze the last frame and pad the sound up to `tail`.
  hold = r3(Math.max(0, lastWord + tail - duration));
}

const scale = h > w ? ",scale=1080:1920:flags=lanczos" : "";
const parts = [];
keep.forEach(([a, b], i) => {
  const d = b - a;
  const last = i === keep.length - 1;
  const padV = last && hold ? `,tpad=stop_mode=clone:stop_duration=${hold}` : "";
  const out = last ? Math.min(0.35, d + hold) : Math.min(0.02, d / 2);
  const fade = `${last ? `apad=pad_dur=${hold},` : ""}afade=t=out:st=${Math.max(0, d + (last ? hold : 0) - out).toFixed(3)}:d=${out.toFixed(3)}`;
  parts.push(`[0:v]trim=${a}:${b},setpts=PTS-STARTPTS${scale}${padV}[v${i}]`);
  parts.push(`[0:a]atrim=${a}:${b},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,${fade}[a${i}]`);
});
parts.push(keep.map((_, i) => `[v${i}][a${i}]`).join("") + `concat=n=${keep.length}:v=1:a=1[v][a]`);

mkdirSync(join(folder, "public"), { recursive: true });
const video = join(folder, "public", "input-video.mp4");
run("ffmpeg", ["-v", "error", "-y", "-i", src, "-filter_complex", parts.join(";"), "-map", "[v]", "-map", "[a]",
  "-r", "30", "-c:v", "libx264", "-crf", "16", "-g", "30", "-keyint_min", "30", "-c:a", "aac", "-b:a", "192k", video]);
run("ffmpeg", ["-v", "error", "-y", "-i", video, "-vn", join(folder, "audio.mp3")]);

const total = r3(keep.reduce((s, [a, b]) => s + b - a, 0) + hold);
writeFileSync(join(folder, "cuts.json"), JSON.stringify({ source: src, keep, holdEnd: hold, duration: total }, null, 1) + "\n");
console.log(noCut
  ? `Vidéo gardée telle quelle : ${total.toFixed(2)} s.`
  : `${keep.length - 1} silences coupés : ${duration.toFixed(2)} s → ${total.toFixed(2)} s.`);
