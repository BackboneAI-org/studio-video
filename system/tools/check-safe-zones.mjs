#!/usr/bin/env node
// Measures every text of a composition over its whole duration and lists what enters
// the zones covered by each platform's interface. Rules: system/platforms/safe-zones.json.
// Each text is judged on its resting position, so entrance animations do not count.
// Usage: node check-safe-zones.mjs <work-folder> [instagram tiktok youtube]
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const dir = resolve(process.argv[2] ?? ".");
const here = dirname(fileURLToPath(import.meta.url));
const rules = JSON.parse(readFileSync(join(here, "../platforms/safe-zones.json"), "utf8"));
const names = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(rules.platforms);
const unknown = names.filter(n => !rules.platforms[n]);
if (unknown.length) throw new Error(`Unknown platform: ${unknown.join(", ")}`);

const age = (Date.now() - new Date(rules.verifiedOn)) / (30.44 * 864e5);
if (age > rules.refreshAfterMonths) console.log(`Les règles ont ${Math.floor(age)} mois : mets d’abord à jour safe-zones.json.\n`);

// HyperFrames downloads its own headless Chrome: find it, whatever the system.
const shells = join(homedir(), ".cache/hyperframes/chrome");
const findExe = (d) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) { const f = findExe(p); if (f) return f; }
    else if (/^chrome-headless-shell(\.exe)?$/.test(e.name)) return p;
  }
};
const executablePath = existsSync(shells) && findExe(shells);
if (!executablePath) throw new Error(`No HyperFrames browser under ${shells}: render a video once first.`);
const puppeteer = createRequire(join(here, "../../package.json"))("puppeteer-core");

const browser = await puppeteer.launch({ executablePath, args: ["--allow-file-access-from-files"] });
const page = await browser.newPage();
await page.setViewport({ width: rules.frame.width, height: rules.frame.height });
await page.goto(pathToFileURL(join(dir, "public/index.html")).href, { waitUntil: "load" });
await new Promise(r => setTimeout(r, 1500));
const duration = await page.evaluate(() => Object.values(window.__timelines)[0].duration());

const seen = new Map();
for (let t = 0; t < duration; t += 0.1) {
  const items = await page.evaluate(t => {
    const timeline = Object.values(window.__timelines)[0];
    timeline.pause();
    timeline.seek(t, false);
    const found = [];
    const walker = document.createTreeWalker(document.getElementById("stage"), NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode, text = node.textContent.trim(), el = node.parentElement;
      if (!text || el.tagName === "SCRIPT" || el.tagName === "STYLE") continue;
      let opacity = 1;
      for (let x = el; x; x = x.parentElement) opacity *= +getComputedStyle(x).opacity;
      if (getComputedStyle(el).visibility !== "visible" || opacity < 0.2) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const r = range.getBoundingClientRect();
      if (r.width < 2 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
      found.push({ text: text.slice(0, 34), left: r.left, right: r.right, top: r.top, bottom: r.bottom });
    }
    return found;
  }, t);
  for (const item of items) {
    const entry = seen.get(item.text) ?? { samples: [], from: t };
    entry.samples.push(item);
    entry.to = t;
    seen.set(item.text, entry);
  }
}
await browser.close();

const middle = (samples, key) => samples.map(s => s[key]).sort((a, b) => a - b)[samples.length >> 1];
const hits = (box, zone) => {
  const found = [];
  if (box.top < zone.top) found.push("top");
  if (box.bottom > rules.frame.height - zone.bottom) found.push("bottom");
  if (box.left < zone.left) found.push("left");
  if (box.right > rules.frame.width - zone.right) found.push("right");
  const column = zone.rightColumn;
  if (column && box.bottom > column.fromY && box.right > rules.frame.width - column.width && !found.includes("right")) found.push("buttons");
  return found;
};

let problems = 0;
for (const name of names) {
  const zone = rules.platforms[name];
  console.log(`${zone.label} (règles vérifiées le ${rules.verifiedOn})`);
  if (zone.note) console.log(`  Note: ${zone.note}`);
  const rows = [...seen].flatMap(([text, { samples, from, to }]) => {
    const box = Object.fromEntries(["left", "right", "top", "bottom"].map(k => [k, Math.round(middle(samples, k))]));
    const found = hits(box, zone);
    return found.length ? [{ text, from, to, box, found }] : [];
  }).sort((a, b) => a.from - b.from);
  rows.forEach(({ text, from, to, box, found }) => console.log(
    `  ${from.toFixed(1)}-${to.toFixed(1)} s  ${found.map((f) => ({ top: "haut", bottom: "bas", left: "gauche", right: "droite", buttons: "boutons" })[f]).join("+").padEnd(14)} x ${box.left}-${box.right}, y ${box.top}-${box.bottom}  ${text}`));
  console.log(rows.length ? `  ${rows.length} texte(s) à déplacer.\n` : "  Rien dans les zones cachées.\n");
  problems += rows.length;
}
process.exitCode = problems ? 1 : 0;
