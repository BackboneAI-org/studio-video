#!/usr/bin/env node
// Measures how a reference video is edited, so Claude can write the style card (ma-marque/style.md).
// It measures what a machine measures well (picture changes, rhythm, speech rate, pauses kept between
// words) and draws the sheets Claude looks at for the rest (captions, titles, zooms, layouts, colours).
// It never copies the reference into a montage: the reference is only studied.
//
// Picture changes come from ffmpeg's scene score, frame by frame:
// - an instant change (one frame scores far above its neighbours) is a cut, a jump cut or a card that pops;
// - a spread change (several frames in a row move) is an animated transition or a big animation.
// Both are estimates: Claude checks them on the "changements" sheet.
//
// Usage: node analyse-reference.mjs <video> references/<nom> [--langue fr] [--sans-voix]
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { run, need, probe } from "./lib/run.mjs";
import { studioBin } from "./lib/paths.mjs";

const usage = "node analyse-reference.mjs <video> references/<nom> [--langue fr] [--sans-voix]";
const argv = process.argv.slice(2);
const flag = (name) => { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv[i + 1] : undefined; };
const positional = argv.filter((a, i) => !a.startsWith("--") && !(i > 0 && argv[i - 1] === "--langue"));
const video = resolve(need(positional[0], "reference video", usage));
const dir = resolve(need(positional[1], "output folder", usage));
const lang = flag("langue") ?? "fr";
const withVoice = !argv.includes("--sans-voix");
if (!existsSync(video)) { console.error(`Vidéo introuvable : ${video}`); process.exit(1); }
mkdirSync(dir, { recursive: true });

const info = probe(video);
const fpsRaw = run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=avg_frame_rate",
  "-of", "csv=p=0", video], { capture: true });
const [fn, fd] = fpsRaw.split("/").map(Number);
const fps = fd ? fn / fd : fn;
const duration = info.duration;
const round = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

// 1. Scene score of every frame (small picture: fast, and enough to see a change).
const scoreFile = join(dir, "scores.txt");
run("ffmpeg", ["-v", "error", "-y", "-i", video, "-an", "-vf",
  `scale=320:-2,select='gte(scene\\,0)',metadata=print:file=${scoreFile.replaceAll("\\", "/").replaceAll(":", "\\\\:")}`,
  "-f", "null", "-"]);
const frames = [];
let t = null;
for (const line of readFileSync(scoreFile, "utf8").split("\n")) {
  const time = /pts_time:([\d.]+)/.exec(line);
  if (time) t = Number(time[1]);
  const score = /lavfi\.scene_score=([\d.]+)/.exec(line);
  if (score && t !== null) frames.push({ t, s: Number(score[1]) });
}
rmSync(scoreFile);

// 2. Instant changes: a frame well above the frames around it (cuts, jump cuts, hard pops).
const INSTANT_MIN = 0.03, INSTANT_RATIO = 3, CUT_GAP = 0.25;
const instants = [];
for (let i = 2; i < frames.length - 2; i++) {
  const s = frames[i].s;
  const around = [frames[i - 2], frames[i - 1], frames[i + 1], frames[i + 2]].map((f) => f.s);
  const neighbours = around.reduce((a, b) => a + b, 0) / around.length;
  if (s >= INSTANT_MIN && s >= INSTANT_RATIO * Math.max(neighbours, 0.002)) {
    const last = instants.at(-1);
    if (last && frames[i].t - last.t < CUT_GAP) { if (s > last.score) Object.assign(last, { t: frames[i].t, score: s }); }
    else instants.push({ t: frames[i].t, score: s });
  }
}

// 3. Spread changes: half a second where the picture keeps moving, away from an instant change.
const WINDOW = Math.max(3, Math.round(fps / 2)), SPREAD_MIN = 0.12, SPREAD_GAP = 0.8;
const spread = [];
for (let i = 0; i + WINDOW <= frames.length; i += Math.max(1, Math.round(WINDOW / 3))) {
  const win = frames.slice(i, i + WINDOW);
  const sum = win.reduce((a, f) => a + f.s, 0);
  const max = Math.max(...win.map((f) => f.s));
  const mid = win[Math.floor(win.length / 2)].t;
  if (sum < SPREAD_MIN || max > sum * 0.7) continue; // one frame carries it all: that is an instant change
  if (instants.some((c) => Math.abs(c.t - mid) < 0.4)) continue;
  const last = spread.at(-1);
  if (last && mid - last.t < SPREAD_GAP) { if (sum > last.score) Object.assign(last, { t: mid, score: sum }); }
  else spread.push({ t: mid, score: sum });
}

// 4. Shots between instant changes.
const bounds = [0, ...instants.map((c) => c.t), duration];
const shots = bounds.slice(1).map((end, i) => end - bounds[i]).filter((d) => d > 0.05);
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const perMinute = (n) => round((n / duration) * 60, 1);

// 5. Speech: rate, and the pauses the editor kept between words.
let speech = null;
if (withVoice) {
  run("ffmpeg", ["-v", "error", "-y", "-i", video, "-vn", "-ac", "1", "-ar", "16000", join(dir, "audio.mp3")]);
  const hf = studioBin("hyperframes");
  const ok = run(hf, ["transcribe", "audio.mp3", "-d", ".", "--json", "-m", lang === "en" ? "small.en" : "small", "-l", lang],
    { cwd: dir, quiet: true, allowFail: true }) === 0;
  if (ok && existsSync(join(dir, "transcript.json"))) {
    const words = JSON.parse(readFileSync(join(dir, "transcript.json"), "utf8")).filter((w) => w.text.trim());
    writeFileSync(join(dir, "words.json"), JSON.stringify(words.map((w) => ({ text: w.text.trim(), start: w.start, end: w.end })), null, 1) + "\n");
    if (words.length > 2) {
      const gaps = words.slice(1).map((w, i) => w.start - words[i].end).filter((g) => g > 0);
      const sorted = [...gaps].sort((a, b) => a - b);
      const spoken = words.at(-1).end - words[0].start;
      speech = {
        mots: words.length,
        premier_mot_s: round(words[0].start),
        mots_par_minute: Math.round((words.length / spoken) * 60),
        pause_mediane_s: round(sorted[Math.floor(sorted.length / 2)] ?? 0),
        pauses_de_plus_de_0_4_s: gaps.filter((g) => g > 0.4).length,
        pause_la_plus_longue_s: round(sorted.at(-1) ?? 0),
        texte: words.map((w) => w.text.trim()).join(" "),
      };
    }
  } else {
    console.log("Transcription impossible (pas de voix, ou Whisper indisponible) : on continue sans.");
  }
}

// 6. Sheets for Claude: the whole video (1 image/s), the hook (4 images/s over 3 s), and each change.
const pad = (n) => String(Math.floor(n)).padStart(3, "0");
function sheet(name, times) {
  const folder = join(dir, name);
  rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder, { recursive: true });
  times.forEach((time, i) => {
    run("ffmpeg", ["-v", "error", "-y", "-ss", String(time), "-i", video, "-frames:v", "1",
      "-vf", "scale=360:-2", join(folder, `img-${pad(i)}.jpg`)], { allowFail: true });
  });
  // ffmpeg has no text filter everywhere (drawtext is missing from many builds): the times go in a list.
  writeFileSync(join(folder, "images.md"), times.map((time, i) => `- img-${pad(i)}.jpg : ${fmt(time)}`).join("\n") + "\n");
  const images = readdirSync(folder).filter((f) => /^img-.*\.jpg$/.test(f)).sort();
  if (!images.length) return 0;
  const list = join(folder, "images.txt");
  writeFileSync(list, images.map((f) => `file '${f}'`).join("\n") + "\n");
  const cols = Math.min(6, images.length), rows = Math.min(4, Math.ceil(images.length / cols));
  run("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-vf", `tile=${cols}x${rows}`,
    join(folder, "planche-%02d.jpg")]);
  rmSync(list);
  return readdirSync(folder).filter((f) => /^planche-.*\.jpg$/.test(f)).length;
}
const fmt = (s) => `${s.toFixed(1)} s`.replace(".", ",");
const every = [];
for (let s = 0.5; s < duration; s += 1) every.push(s);
const hook = [];
for (let s = 0; s < Math.min(3, duration); s += 0.25) hook.push(s);
// One change seen twice (a card that pops then settles) counts once: keep the strongest within 0.6 s.
const changes = [];
for (const c of [...instants.map((c) => ({ ...c, kind: "net" })), ...spread.map((c) => ({ ...c, kind: "anime" }))].sort((a, b) => a.t - b.t)) {
  const last = changes.at(-1);
  if (last && c.t - last.t < 0.6) { if (c.score > last.score) Object.assign(last, c); }
  else changes.push(c);
}
changes.splice(48);
const sheets = {
  video: sheet("planches-video", every),
  accroche: sheet("planches-accroche", hook),
  // After each change, so the sheet shows what the change brought.
  changements: sheet("planches-changements", changes.map((c) => Math.min(c.t + 0.15, duration - 0.05))),
};

// 7. The measures, written for the style card.
const measures = {
  video: video,
  duree_s: round(duration, 1),
  format: `${info.width} × ${info.height}`,
  orientation: info.height > info.width ? "verticale" : info.height === info.width ? "carrée" : "horizontale",
  images_par_seconde: round(fps, 2),
  rythme: {
    changements_francs: instants.length,
    changements_francs_par_minute: perMinute(instants.length),
    temps_moyen_entre_deux_changements_francs_s: round(mean(shots), 1),
    plus_court_s: round(Math.min(...shots), 1),
    plus_long_s: round(Math.max(...shots), 1),
    mouvements_animes: spread.length,
    changements_visuels_par_minute: perMinute(changes.length),
  },
  changements: changes.map((c) => ({ seconde: round(c.t), type: c.kind === "net" ? "franc" : "animé", force: round(c.score, 3) })),
  parole: speech,
  planches: sheets,
  _note: "Estimations : les changements se vérifient sur planches-changements, et le son n'a pas été écouté.",
};
writeFileSync(join(dir, "mesures.json"), JSON.stringify(measures, null, 1) + "\n");

const r = measures.rythme;
console.log(`Référence : ${measures.format} (${measures.orientation}), ${fmt(duration)}
  Changements francs (coupe, jump cut ou carte qui apparaît d’un coup) : ${r.changements_francs}, soit ${r.changements_francs_par_minute} par minute ; un toutes les ${r.temps_moyen_entre_deux_changements_francs_s} s en moyenne
  Mouvements animés (transitions, grosses animations) : ${r.mouvements_animes}
  Changements visuels en tout : ${r.changements_visuels_par_minute} par minute${speech ? `
  Parole : ${speech.mots_par_minute} mots par minute, premier mot à ${speech.premier_mot_s} s, pause médiane ${speech.pause_mediane_s} s, ${speech.pauses_de_plus_de_0_4_s} pauses de plus de 0,4 s` : ""}
  Planches : ${sheets.video} de la vidéo, ${sheets.accroche} de l’accroche, ${sheets.changements} des changements
→ ${join(dir, "mesures.json")}`);
