import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const module = new WebAssembly.Module(readFileSync("build/site/engine.wasm"));
const engine = new WebAssembly.Instance(module, {}).exports;
engine._initialize?.();
engine.setup(48000);
engine.render(128);
const left = new Float32Array(engine.memory.buffer, engine.left_buffer(), 128);
assert(left.every(x => x === 0));
for (let note = 36; note <= 43; note++) {
  engine.strike(note, 100);
  engine.render(128);
  assert(left.every(Number.isFinite));
  assert(left.some(x => Math.abs(x) > 0.001));
  for (let i = 0; i < 32; i++) engine.render(128);
}
console.log("Eight MIDI triggers produced finite, non-silent audio.");
