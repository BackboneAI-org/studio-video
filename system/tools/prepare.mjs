#!/usr/bin/env node
// Prepares the work folder of one video, from the source file to a composition ready to edit:
// copies the Reel template, the brand (brand.css, fonts, logo) and the animations, cuts the silences,
// transcribes the voice, writes the captions, draws contact sheets and starts plan.json.
// The source video is never modified: everything happens on copies in the work folder.
// Usage: node prepare.mjs <video> <work-folder> [--profil face-camera|deja-montee] [--langue fr] [--srt subtitles.srt]
import { cpSync, copyFileSync, existsSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, resolve, basename } from "node:path";
import { run, probe, need } from "./lib/run.mjs";
import { root, brandDir } from "./lib/paths.mjs";

const usage = "node prepare.mjs <video> <work-folder> [--profil face-camera|deja-montee] [--langue fr] [--srt subtitles.srt]";
const argv = process.argv.slice(2);
const flag = (name) => { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv[i + 1] : undefined; };
const src = resolve(need(argv[0], "video", usage));
const dir = resolve(need(argv[1], "work folder", usage));
const profile = flag("profil") ?? "face-camera";
const lang = flag("langue") ?? "fr";
const srt = flag("srt");
const tools = join(root, "system", "tools");
const PROFILES = ["face-camera", "deja-montee"];
if (!PROFILES.includes(profile)) { console.error(`Profil inconnu : ${profile}. Profils prêts : ${PROFILES.join(", ")}.`); process.exit(1); }
if (!existsSync(src)) { console.error(`Vidéo introuvable : ${src}`); process.exit(1); }
if (existsSync(dir)) { console.error(`${dir} existe déjà, je n’écrase rien.`); process.exit(1); }

// 1. Template, brand and animations
cpSync(join(root, "system", "template"), dir, { recursive: true });
const brand = brandDir();
copyFileSync(join(brand, "brand.css"), join(dir, "public", "brand.css"));
cpSync(join(brand, "fonts"), join(dir, "public", "fonts"), { recursive: true });
for (const f of readdirSync(brand).filter((f) => /^logo\.(svg|png)$/.test(f))) copyFileSync(join(brand, f), join(dir, "public", f));
copyFileSync(join(root, "system", "components", "motion.js"), join(dir, "public", "motion.js"));
cpSync(join(root, "system", "logos"), join(dir, "public", "logos"), { recursive: true, filter: (f) => !f.endsWith(".md") });
console.log(`Marque : ${basename(brand)}`);

// 2. Cut the silences (a video already edited elsewhere keeps its cuts)
const src0 = probe(src);
console.log(`Source : ${src0.width} × ${src0.height}, ${src0.duration.toFixed(1)} s`);
run(process.execPath, [join(tools, "cut-silences.mjs"), dir, src, ...(profile === "deja-montee" ? ["--no-cut"] : [])]);
const { duration } = JSON.parse(readFileSync(join(dir, "cuts.json"), "utf8"));
const index = join(dir, "public", "index.html");
writeFileSync(index, readFileSync(index, "utf8").replaceAll("__DURATION__", duration.toFixed(2)));

// 3. Words and captions
run(process.execPath, [join(tools, "transcribe.mjs"), dir, "--langue", lang, ...(srt ? ["--srt", srt] : [])]);
run(process.execPath, [join(tools, "captions.mjs"), dir]);

// 4. Contact sheets, to see the video without playing it
run(process.execPath, [join(tools, "contact-sheet.mjs"), dir, "0", String(Math.floor(duration)), "2"]);

// 5. The edit plan, filled in by Claude before writing the composition
const plan = {
  source: src, profil: profile, langue: lang, duree: duration, format: "reel-9x16", style: null,
  reseaux: [],
  scenes: [],
  sons: [],
  _aide: "scenes : [{ debut, fin, mise_en_page: visage|coupe|plein, effet, texte, mot_cle }] ; sons : [[seconde, nom, volume]] (system/sfx)",
};
writeFileSync(join(dir, "plan.json"), JSON.stringify(plan, null, 1) + "\n");
console.log(`Prêt : ${dir}\n  public/index.html (composition), captions.json, words.json, planches/, plan.json`);
