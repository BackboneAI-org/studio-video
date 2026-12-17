// Shared helpers for the studio's Node scripts, so they run the same on macOS, Linux and Windows.
import { spawn, spawnSync } from "node:child_process";
import { createWriteStream, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const isWindows = process.platform === "win32";

/** Folder of the calling script: pass import.meta.url. */
export const here = (url) => dirname(fileURLToPath(url));

/** Runs a command, waits for it, stops the script with its exit code if it fails. */
export function run(cmd, args, { cwd, quiet = false, capture = false, allowFail = false, env } = {}) {
  const res = spawnSync(cmd, args, {
    cwd,
    env: env ? { ...process.env, ...env } : process.env,
    stdio: capture ? ["ignore", "pipe", "pipe"] : quiet ? "ignore" : "inherit",
    encoding: "utf8",
    shell: isWindows && /\.(cmd|bat)$/i.test(cmd), // npm and node_modules/.bin are .cmd files on Windows
  });
  if (res.error) throw res.error;
  if (res.status !== 0 && !allowFail) {
    if (capture) process.stderr.write(res.stderr ?? "");
    console.error(`Échec : ${cmd} ${args.join(" ")}`);
    process.exit(res.status ?? 1);
  }
  return capture ? res.stdout.trim() : res.status;
}

/** Runs a command and copies its output both to the console and to a log file (like `| tee`). */
export function runTee(cmd, args, logPath, { cwd, env, quiet } = {}) {
  return new Promise((resolve) => {
    const log = createWriteStream(logPath);
    const child = spawn(cmd, args, {
      cwd,
      env: env ? { ...process.env, ...env } : process.env,
      shell: isWindows && /\.(cmd|bat)$/i.test(cmd),
    });
    for (const stream of [child.stdout, child.stderr]) {
      stream.on("data", (d) => { if (!quiet) process.stdout.write(d); log.write(d); });
    }
    child.on("close", (code) => {
      log.end();
      if (code !== 0) { if (quiet) console.error(`Échec, le détail est dans ${logPath}`); process.exit(code ?? 1); }
      resolve();
    });
  });
}

/** Path of a tool installed in a work folder's node_modules/.bin. */
export function bin(dir, name) {
  const p = resolve(dir, "node_modules", ".bin", isWindows ? `${name}.cmd` : name); // absolute: callers run it with cwd = dir
  if (!existsSync(p)) { console.error(`${name} introuvable dans ${dir}/node_modules : lancer d’abord prepare.mjs.`); process.exit(1); }
  return p;
}

/** npm's command name for this system. */
export const npm = isWindows ? "npm.cmd" : "npm";

/** Width, height (pixels) and duration (s) of a media file, read with ffprobe. */
export function probe(file) {
  const out = JSON.parse(run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries",
    "stream=width,height", "-show_entries", "format=duration", "-of", "json", file], { capture: true }));
  return { width: out.streams?.[0]?.width, height: out.streams?.[0]?.height, duration: Number(out.format?.duration) };
}

/** Prints an error and stops when a required argument is missing. */
export function need(value, name, usage) {
  if (value === undefined || value === "") { console.error(`Il manque : ${name}\nUsage : ${usage}`); process.exit(1); }
  return value;
}
