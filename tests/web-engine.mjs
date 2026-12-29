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

// Identify every draw by its recorded waveform, including across shuffle boundaries.
const groups = [
  ["B1","B2","B3","C2","D6","D3","D9","D12"],
  ["D5","D2","D8","D11"],
  ["C1","D4","D1","D7","D10"]
];
engine.setup(44100, 2026);
const draws = groups.map(() => []);
const references = groups.map(group => group.map(id => {
  const wav = readFileSync("samples/jette/" + id + ".wav");
  return wav.subarray(wav.indexOf("data") + 8);
}));
for (let hit = 0; hit < 80; hit++) {
  groups.forEach((group, gesture) => {
    engine.strike(60 + gesture, 127);
    const pcm = [];
    for (let block = 0; block < 6; block++) {
      engine.render(128);
      for (const value of left) pcm.push(Math.round(value * 32768));
    }
    const matches = references[gesture].map(wav => pcm.every((v, i) => v === wav.readInt16LE(i * 4)));
    assert.equal(matches.filter(Boolean).length, 1);
    const id = group[matches.indexOf(true)];
    const history = draws[gesture];
    assert.notEqual(history.at(-1), id);
    history.push(id);
    if (history.length % group.length === 0)
      assert.equal(new Set(history.slice(-group.length)).size, group.length);
    // Let this take decay completely before identifying the next take.
    for (let block = 0; block < 220; block++) engine.render(128);
  });
}
console.log("240 gesture triggers matched their pools without premature repeats.");
const attacks = [];
for (const note of [60, 61, 62]) {
  engine.setup(48000, 42);
  engine.modal(1);
  engine.strike(note, 100);
  engine.render(128);
  attacks.push(Array.from(left));
  assert(left.every(Number.isFinite) && left.some(x => Math.abs(x) > .02));
  engine.modal(0);
  engine.render(128);
  assert(left.some(x => Math.abs(x) > .005), "switch truncated the ringing board");
  for (let i = 0; i < 310; ++i) engine.render(128);
  assert(left.every(x => x === 0));
}
assert.equal(new Set(attacks.map(a => a.join(","))).size, 3);
