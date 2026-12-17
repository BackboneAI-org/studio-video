#!/usr/bin/env node
// Makes a 6-second vertical test video (a coloured picture, two beeps with a silence between them),
// to check the whole studio end to end without a real video. It has no voice: no captions expected.
// Usage: node make-test-video.mjs <output.mp4>
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { run, need } from "./lib/run.mjs";

const out = resolve(need(process.argv[2], "output file", "node make-test-video.mjs <output.mp4>"));
mkdirSync(dirname(out), { recursive: true });
run("ffmpeg", ["-v", "error", "-y",
  "-f", "lavfi", "-i", "testsrc2=size=1080x1920:rate=30:duration=6",
  "-f", "lavfi", "-i", "sine=frequency=440:duration=6",
  "-filter_complex", "[1:a]volume='if(between(t,2,3.5),0,0.3)':eval=frame[a]",
  "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", out]);
console.log(`Vidéo de test : ${out}`);
