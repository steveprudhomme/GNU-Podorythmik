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

// At the recording rate, both output channels must reproduce each approved PCM take.
engine.setup(44100);
const right = new Float32Array(engine.memory.buffer, engine.right_buffer(), 128);
for (const [index, id] of ["A1","A2","B1","B2","C1","C2","D1","D2","D3"].entries()) {
  const wav = readFileSync("samples/jette/" + id + ".wav");
  const data = wav.indexOf("data") + 8;
  const frames = wav.readUInt32LE(data - 4) / 4;
  engine.strike(48 + index, 127);
  for (let start = 0; start < frames; start += 128) {
    const count = Math.min(128, frames - start);
    engine.render(count);
    for (let i = 0; i < count; i++) {
      const position = data + 4 * (start + i);
      assert(Math.abs(left[i] - wav.readInt16LE(position) / 32768) < 0.00004, id);
      assert(Math.abs(right[i] - wav.readInt16LE(position + 2) / 32768) < 0.00004, id);
    }
  }
}
console.log("All nine stereo recordings match the approved WAVs.");
