#!/usr/bin/env node
// The sound engine: mixes the voice with the sound effects of plan.json and writes final.mp4.
// plan.json "sons" is a list of [time-in-seconds, sound-name, gain]; the sounds are system/sfx/<name>.wav.
// The voice is levelled to -14 LUFS, the usual loudness of TikTok, Reels and Shorts.
// Optional, in plan.json: "silences" [[start, end]] mutes clicks in the voice;
// "musique" { "fichier", "lufs": -28, "debut": 0 } adds a music bed that ducks under the voice.
// Usage: node mix-sfx.mjs <work-folder>
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { run, probe, need } from "./lib/run.mjs";
import { root } from "./lib/paths.mjs";

const dir = resolve(need(process.argv[2], "work folder", "node mix-sfx.mjs <work-folder>"));
const plan = JSON.parse(readFileSync(join(dir, "plan.json"), "utf8"));
const cues = plan.sons ?? [];
const sfxDir = join(root, "system", "sfx");
const missing = [...new Set(cues.map(([, n]) => n))].filter((n) => !existsSync(join(sfxDir, `${n}.wav`)));
if (missing.length) { console.error(`Sons inconnus : ${missing.join(", ")} (voir system/sfx/).`); process.exit(1); }

const inputs = ["-i", join(dir, "output.mp4"), "-i", join(dir, "audio.mp3")];
const mute = (plan.silences ?? []).map(([a, b]) => `volume=0:enable='between(t,${a},${b})',`).join("");
const music = plan.musique;
const filters = [`[1:a]${mute}loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100${music ? ",asplit=2[voice][key]" : "[voice]"}`];
const labels = ["[voice]"];
cues.forEach(([at, name, gain], i) => {
  inputs.push("-i", join(sfxDir, `${name}.wav`));
  const ms = Math.round(at * 1000);
  filters.push(`[${i + 2}:a]volume=${gain},adelay=${ms}|${ms}[s${i}]`);
  labels.push(`[s${i}]`);
});
if (music) {
  const file = existsSync(join(dir, music.fichier)) ? join(dir, music.fichier) : join(root, music.fichier);
  const len = probe(join(dir, "output.mp4")).duration;
  const { lufs = -28, debut = 0 } = music;
  inputs.push("-stream_loop", "-1", "-ss", String(debut), "-i", file);
  const m = cues.length + 2;
  filters.push(`[${m}:a]aresample=44100,atrim=0:${len},asetpts=PTS-STARTPTS,loudnorm=I=${lufs}:TP=-9:LRA=7,afade=t=in:d=1.5,afade=t=out:st=${(len - 2.5).toFixed(3)}:d=2.5[bed0]`);
  filters.push("[bed0][key]sidechaincompress=threshold=0.05:ratio=4:attack=30:release=450:makeup=1[bed]");
  labels.push("[bed]");
}
filters.push(`${labels.join("")}amix=inputs=${labels.length}:normalize=0:duration=first,alimiter=limit=0.84:level=0[mix]`);
run("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", filters.join(";"),
  "-map", "0:v", "-map", "[mix]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", join(dir, "final.mp4")]);
console.log(`final.mp4 : voix à -14 LUFS, ${cues.length} bruitages${music ? ", musique" : ""}`);
