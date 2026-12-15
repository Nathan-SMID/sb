import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.join(process.cwd(), "commands");
let ok = 0;
const bad = [];
async function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) await walk(p);
    else if (e.name.endsWith(".js")) {
      try {
        const mod = await import(pathToFileURL(p).href);
        if (mod.default?.name) ok++;
        else bad.push(`${path.relative(root, p)}: pas de name`);
      } catch (err) {
        bad.push(`${path.relative(root, p)}: ${err.message.split("\n")[0]}`);
      }
    }
  }
}
await walk(root);
console.log(`Commandes chargées : ${ok}`);
console.log(`Erreurs : ${bad.length}`);
for (const b of bad) console.log(`  - ${b}`);
process.exit(bad.length ? 1 : 0);
