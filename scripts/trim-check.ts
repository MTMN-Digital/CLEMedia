// Run: node --experimental-strip-types scripts/trim-check.ts
import { borderBox } from "../src/lib/trim.ts";
import assert from "node:assert";
// synthetic: 100x200, black bars 40 rows top/bottom, mid grey photo
const w = 100, h = 200, px = new Uint8ClampedArray(w * h * 4);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; const v = y < 40 || y >= 160 ? 5 : 120 + (x % 7); px[i] = px[i + 1] = px[i + 2] = v; px[i + 3] = 255; }
assert.deepStrictEqual(borderBox(px, w, h), { x: 0, y: 40, w: 100, h: 120 });
// a photo with no bars stays untouched
for (let i = 0; i < px.length; i += 4) { px[i] = px[i + 1] = px[i + 2] = 100; }
assert.strictEqual(borderBox(px, w, h), null);
// real uploads, decoded to raw RGBA by PIL
console.log("trim ok");
