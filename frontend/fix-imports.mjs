// Run from the `frontend` folder:  node fix-imports.mjs
// Reads every relative import in src/, starting from main.jsx, and moves any file
// that is in the wrong folder to the path the code expects. Prints every move.
import fs from "fs";
import path from "path";

const SRC = path.resolve("src");
if (!fs.existsSync(path.join(SRC, "main.jsx"))) { console.log("Run this inside the frontend folder (src/main.jsx not found)."); process.exit(1); }

const EXTS = ["", ".jsx", ".js", ".json", ".css", "/index.jsx", "/index.js"];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);

const resolveExisting = (base) => EXTS.map((e) => base + e).find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
const importRe = /(?:from\s+|import\s*\(\s*|import\s+)["'](\.{1,2}\/[^"']+)["']/g;

const placed = new Set();
const queue = [path.join(SRC, "main.jsx")];
const unresolved = [];
let moves = 0;

while (queue.length) {
  const file = queue.shift();
  if (placed.has(file)) continue;
  placed.add(file);
  if (!/\.(jsx?|mjs)$/.test(file)) continue;
  const text = fs.readFileSync(file, "utf8");
  for (const m of text.matchAll(importRe)) {
    const spec = m[1];
    const wanted = path.resolve(path.dirname(file), spec);
    let found = resolveExisting(wanted);
    if (!found) {
      // look for the file by name anywhere else in src
      const baseName = path.basename(spec);
      const names = [baseName, ...EXTS.slice(1, 5).map((e) => baseName + e)];
      const candidates = walk(SRC).filter((p) => !placed.has(p) && names.includes(path.basename(p)));
      if (candidates.length >= 1) {
        const src = candidates[0];
        const ext = path.extname(src);
        const dest = path.extname(wanted) ? wanted : wanted + ext;
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.renameSync(src, dest);
        console.log(`moved  ${path.relative(SRC, src)}  ->  ${path.relative(SRC, dest)}`);
        moves++;
        found = dest;
      } else {
        unresolved.push(`${path.relative(SRC, file)} imports "${spec}" (no file with that name found)`);
        continue;
      }
    }
    queue.push(found);
  }
}
console.log(`\nDone. ${moves} file(s) moved.`);
if (unresolved.length) { console.log("\nStill missing:"); unresolved.forEach((u) => console.log("  " + u)); }
else console.log("All relative imports resolve.");
