// The painted cranes must never jump: samples the whole 60 second day at 60 frames a second. Run: node tools/test-canh-dong.mjs
import fs from "node:fs";
import assert from "node:assert";
let src = fs.readFileSync(new URL("../hsk-canh-dong-v1.js", import.meta.url), "utf8");
const real = "function drawCrane(B,c){", hook = "function run(){";
assert(src.includes(real) && src.includes(hook));
src = src.replace(real, real + "if(B.log)return void B.log.push(c);").replace(hook, "globalThis.song={landscape,WIDE,TALLP};" + hook);
globalThis.window = { matchMedia: () => ({ matches: true }), addEventListener() {} };
globalThis.document = { createElement: () => ({ setAttribute() {} }), querySelector: () => null };
(0, eval)(src);
for (const scene of [song.WIDE, song.TALLP]) {
  const past = {};
  for (let i = 0; i <= 3700; i++) {
    const B = { log: [], v() {}, grid() {} }, seen = new Set();
    song.landscape(B, scene, i / 60, 0, 1);
    for (const c of B.log) {
      const id = c.k.toFixed(4) + c.dir + (c.feet ? "guest" : "");
      if (c.tone.a < 0.21 || seen.has(id)) continue; // faded out, or the reflection
      seen.add(id);
      const beat = c.amp * c.p.flap * (1 - c.p.fold), now = [c.x, c.y, (c.p.pitch + (c.pitch || 0)) * 60, c.p.nx * c.k, c.p.ny * c.k, (c.p.lift + beat * (0.14 + 0.7 * Math.cos(c.ph))) * 30, c.p.leg * 20], h = (past[id] ||= {});
      if (h.i === i - 1 && h.b) now.forEach((v, j) => assert(Math.abs(v - 2 * h.a[j] + h.b[j]) < 1.4, `jump in value ${j} of ${id} at ${(i / 60).toFixed(2)} s`));
      h.b = h.i === i - 1 ? h.a : null; h.a = now; h.i = i;
    }
  }
}
console.log("cranes ok");
