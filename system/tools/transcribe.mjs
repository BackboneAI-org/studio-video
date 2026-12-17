#!/usr/bin/env node
// Transcribes the work video's sound with Whisper (through HyperFrames, which installs it the first
// time) and writes words.json: [{ "text", "start", "end" }] on the cut timeline.
// The brand's word list (mots.json in the brand folder) fixes the names Whisper gets wrong,
// for example { "cloud": "Claude" }.
// With --srt, the words come from a subtitle file already proofread (Tella, CapCut, YouTube…)
// and only their timings come from Whisper.
// Usage: node transcribe.mjs <work-folder> [--langue fr] [--srt subtitles.srt]
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { run, need } from "./lib/run.mjs";
import { brandDir, studioBin } from "./lib/paths.mjs";

const usage = "node transcribe.mjs <work-folder> [--langue fr] [--srt subtitles.srt]";
const argv = process.argv.slice(2);
const flag = (name) => { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv[i + 1] : undefined; };
const folder = resolve(need(argv[0], "work folder", usage));
const lang = flag("langue") ?? "fr";
const srt = flag("srt");

run(studioBin("hyperframes"), ["transcribe", "audio.mp3", "-d", ".", "--json", "-m", lang === "en" ? "small.en" : "small", "-l", lang],
  { cwd: folder, quiet: true });
const whisper = JSON.parse(readFileSync(join(folder, "transcript.json"), "utf8")).filter((w) => w.text.trim());

const norm = (w) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

let words = dropHallucinations(whisper.map((w) => ({ text: w.text.trim(), start: w.start, end: w.end })));
if (srt) words = align(readFileSync(resolve(srt), "utf8"), words);

// The brand's word list: whole words, case-insensitive, punctuation kept.
const listPath = join(brandDir(), "mots.json");
const list = existsSync(listPath) ? JSON.parse(readFileSync(listPath, "utf8")) : {};
const fixes = new Map(Object.entries(list).filter(([k]) => !k.startsWith("_")).map(([k, v]) => [norm(k), v]));
let fixed = 0;
words = words.map((w) => {
  const m = /^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u.exec(w.text);
  const repl = fixes.get(norm(m[2]));
  if (repl === undefined) return w;
  fixed++;
  return { ...w, text: m[1] + repl + m[3] };
});

writeFileSync(join(folder, "words.json"), JSON.stringify(words.map((w) => ({ ...w, start: +w.start.toFixed(2), end: +w.end.toFixed(2) })), null, 1) + "\n");
console.log(`${words.length} mots${srt ? " (texte du fichier de sous-titres)" : ""}, ${fixed} corrigés par la liste de la marque → words.json`);

/** Whisper writes these credits over music or silence, from its training subtitles: they were never said. */
function dropHallucinations(list) {
  const PHRASES = [/sous-titres? réalisés? par la communauté d'amara\.org/i, /sous-titrage st'? ?\d*/i, /amara\.org/i,
    /merci d'avoir regardé( cette vidéo)?/i, /thanks? for watching/i, /subtitles by the amara\.org community/i];
  let text = "", starts = [];
  list.forEach((w) => { starts.push(text.length); text += w.text.replace(/’/g, "'") + " "; });
  const drop = new Set();
  for (const re of PHRASES) {
    const g = new RegExp(re.source, "gi");
    for (const m of text.matchAll(g)) {
      starts.forEach((s, i) => { if (s >= m.index - 1 && s < m.index + m[0].length) drop.add(i); });
    }
  }
  if (drop.size) console.log(`${drop.size} mots retirés : une formule que Whisper invente sur un silence ou de la musique`);
  return list.filter((_, i) => !drop.has(i));
}

/** Words of a subtitle file, timed with Whisper's timings (longest common subsequence). */
function align(text, timed) {
  const src = text.split(/\r?\n/).filter((l) => l.trim() && !l.includes("-->") && !/^\d+$/.test(l.trim()) && l.trim() !== "WEBVTT").join(" ").split(/\s+/).filter(Boolean);
  const a = src.map(norm), b = timed.map((w) => norm(w.text));
  const n = a.length, m = b.length;
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const times = new Array(n).fill(null);
  for (let i = 0, j = 0; i < n && j < m;) {
    if (a[i] === b[j]) { times[i] = [timed[j].start, timed[j].end]; i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
  }
  for (let i = 0; i < n;) { // spread each run of words Whisper missed between its neighbours
    if (times[i]) { i++; continue; }
    let j = i; while (j < n && !times[j]) j++;
    const t0 = i > 0 ? times[i - 1][1] : 0, t1 = j < n ? times[j][0] : t0 + 0.4 * (j - i), step = (t1 - t0) / (j - i);
    for (let k = i; k < j; k++) times[k] = [t0 + step * (k - i), t0 + step * (k - i + 1)];
    i = j;
  }
  return src.map((t, i) => ({ text: t, start: times[i][0], end: times[i][1] }));
}
