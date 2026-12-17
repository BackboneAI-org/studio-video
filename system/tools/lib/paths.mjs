// Where the studio's pieces live, so every script finds them the same way.
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** Root of the studio repository. */
export const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

/** The brand in use: ma-marque/ once configured, else the demo brand. */
export function brandDir() {
  const own = join(root, "ma-marque");
  return existsSync(join(own, "brand.css")) ? own : join(root, "marque-demo");
}

/** Path of a tool installed in the studio's node_modules/.bin. */
export function studioBin(name) {
  const p = join(root, "node_modules", ".bin", process.platform === "win32" ? `${name}.cmd` : name);
  if (!existsSync(p)) { console.error(`${name} introuvable : lance d’abord « npm install » à la racine du studio.`); process.exit(1); }
  return p;
}
