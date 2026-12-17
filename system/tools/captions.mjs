#!/usr/bin/env node
// Groups words.json into short captions (two to four words, a new one at each pause or
// punctuation mark) and writes them into the composition, between the /*SOUS-TITRES*/ markers
// of public/index.html. Each caption is [start, "text", end]; a *word* between stars shows in
// the accent colour. Edit captions.json by hand, then run again with --garder to re-inject it.
// Usage: node captions.mjs <work-folder> [--mots 3] [--garder]
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { need } from "./lib/run.mjs";

const argv = process.argv.slice(2);
const folder = resolve(need(argv[0], "work folder", "node captions.mjs <work-folder> [--mots 3] [--garder]"));
const i = argv.indexOf("--mots");
const maxWords = i >= 0 ? Number(argv[i + 1]) : 3;
const capsPath = join(folder, "captions.json");

let caps;
if (argv.includes("--garder") && existsSync(capsPath)) {
  caps = JSON.parse(readFileSync(capsPath, "utf8"));
} else {
  const words = JSON.parse(readFileSync(join(folder, "words.json"), "utf8"));
  caps = [];
  let cur = [];
  const flush = () => {
    if (!cur.length) return;
    const text = cur.map((w) => w.text).join(" ").replace(/[.,;:…]+$/u, "");
    caps.push([cur[0].start, text, cur.at(-1).end]);
    cur = [];
  };
  words.forEach((w, k) => {
    const prev = words[k - 1];
    const chars = cur.map((x) => x.text).join(" ").length + w.text.length;
    if (cur.length && (cur.length >= maxWords || chars > 20 || w.start - prev.end > 0.35 || /[.,!?;:…]$/u.test(prev.text))) flush();
    cur.push(w);
  });
  flush();
  // each caption stays until the next one, at most 0.4 s after its last word
  caps = caps.map(([s, t, e], k) => [s, t, +Math.min(caps[k + 1]?.[0] ?? e + 0.4, e + 0.4).toFixed(2)]);
  writeFileSync(capsPath, JSON.stringify(caps).replace(/\],\[/g, "],\n[") + "\n");
}

const index = join(folder, "public", "index.html");
const html = readFileSync(index, "utf8");
const re = /\/\*SOUS-TITRES\*\/[\s\S]*?\/\*FIN\*\//;
if (!re.test(html)) { console.error("Marqueurs /*SOUS-TITRES*/ … /*FIN*/ introuvables dans public/index.html."); process.exit(1); }
writeFileSync(index, html.replace(re, `/*SOUS-TITRES*/ ${JSON.stringify(caps)} /*FIN*/`));
console.log(`${caps.length} sous-titres → captions.json et public/index.html`);
