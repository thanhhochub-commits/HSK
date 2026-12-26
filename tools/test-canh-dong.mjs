// The painted cranes must never jump, droop their necks in flight or kick their legs forward at take-off.
// Samples the whole 60 second day at 60 frames a second. Run: node tools/test-canh-dong.mjs
import fs from "node:fs";
import assert from "node:assert";
let src = fs.readFileSync(new URL("../hsk-canh-dong-v1.js", import.meta.url), "utf8");
const real = "function drawCrane(B,c){", hook = "function run(){", bones = "var A1=[H[0]+dir*turn*k*L1*sin(f1)";
assert(src.includes(real) && src.includes(hook) && src.includes(bones));
src = src.replace(bones, "if(B.leg)B.leg(i,f1,f2);" + bones).replace(real, real + "if(B.log)return void B.log.push(c);").replace(hook, "globalThis.song={landscape,guest,WIDE,TALLP};" + hook);
globalThis.window = { matchMedia: () => ({ matches: true }), addEventListener() {} };
globalThis.document = { createElement: () => ({ setAttribute() {} }), querySelector: () => null };
globalThis.ResizeObserver = class { observe() {} disconnect() {} };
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
      assert(Math.hypot(c.p.nx, c.p.ny) > 365, `neck squashed at ${(i / 60).toFixed(2)} s`);
      if (c.p.leg > 0.99) assert(c.p.ny > 100 && c.p.ne > 0.3, `neck droops in flight at ${(i / 60).toFixed(2)} s`);
      const beat = c.amp * c.p.flap * (1 - c.p.fold), now = [c.x, c.y, (c.p.pitch + (c.pitch || 0)) * 60, c.p.nx * c.k, c.p.ny * c.k, (c.p.lift + beat * (0.14 + 0.7 * Math.cos(c.ph))) * 30, c.p.leg * 20], h = (past[id] ||= {});
      if (h.i === i - 1 && h.b) now.forEach((v, j) => assert(Math.abs(v - 2 * h.a[j] + h.b[j]) < 1.4, `jump in value ${j} of ${id} at ${(i / 60).toFixed(2)} s`));
      h.b = h.i === i - 1 ? h.a : null; h.a = now; h.i = i;
    }
  }
}
// after the last sip: both feet stay put, then every leg bone only ever swings backwards
for (const scene of [song.WIDE, song.TALLP]) {
  const last = {};
  for (let t = scene.guest.up - 0.1; t < scene.guest.up + 6; t += 1 / 60) {
    const now = {}, B = { v() {}, grid() {}, leg(i, f1, f2) { now[i] = [f1, f2]; } };
    song.guest(B, scene, scene.guest, t, x => x, y => y, 1);
    for (const i of [0, 1]) {
      const swing = (now[i][0] + now[i][1]) / 2;
      if (t > scene.guest.up + 0.35) assert(now[i][0] < 0 && now[i][1] < 0 && swing < last[i] + 0.012, `leg ${i} swings forward at ${t.toFixed(2)} s`);
      last[i] = swing;
    }
  }
}
console.log("cranes ok");
