class BoardProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    this.engine = new WebAssembly.Instance(options.processorOptions.module, {}).exports;
    this.engine._initialize?.();
    this.engine.setup(sampleRate, (Math.random() * 0xffffffff) >>> 0);
    this.left = new Float32Array(this.engine.memory.buffer, this.engine.left_buffer(), 128);
    this.right = new Float32Array(this.engine.memory.buffer, this.engine.right_buffer(), 128);
    this.human = 0;
    this.timingVariation = 0;
    this.loop = null;
    this.port.onmessage = ({data}) => {
      if ("source" in data) this.engine.modal(data.source === "modal" ? 1 : 0);
      else if ("expression" in data) {
        this.human = data.expression.human;
        this.engine.expression(this.human, data.expression.room);
      } else if ("loop" in data) {
        this.loop = data.loop;
        if (this.loop) this.secondsPerTick = 60 / (data.bpm * this.loop.ppq);
        this.origin = currentFrame;
        this.event = 0;
        this.timingVariation = 0;
      } else if ("bpm" in data) {
        if (!this.loop) return;
        const elapsedTicks = (currentFrame - this.origin) / (sampleRate * this.secondsPerTick);
        this.secondsPerTick = 60 / (data.bpm * this.loop.ppq);
        // Preserve musical position, even during the rest before the next cycle.
        this.origin = currentFrame - elapsedTicks * sampleRate * this.secondsPerTick;
      } else this.engine.strike(data.note, data.velocity);
    };
    this.port.postMessage("ready");
  }

  process(inputs, outputs) {
    const [left, right] = outputs[0];
    for (let start = 0; start < left.length;) {
      let frames = Math.min(128, left.length - start);
      if (this.loop) {
        const {notes, ticks} = this.loop;
        const secondsPerTick = this.secondsPerTick;
        const hit = notes[this.event];
        const offset = this.timingVariation * this.human * 0.006 * sampleRate;
        const due = Math.round(this.origin + hit.tick * secondsPerTick * sampleRate + offset);
        const until = due - currentFrame - start;
        if (until <= 0) {
          this.engine.strike(hit.note, hit.velocity);
          this.port.postMessage({note: hit.note});
          this.timingVariation = Math.random() - Math.random();
          if (++this.event === notes.length) {
            this.event = 0;
            this.origin += ticks * secondsPerTick * sampleRate;
          }
          continue;
        }
        frames = Math.min(frames, until);
      }
      this.engine.render(frames);
      for (let i = 0; i < frames; i++) {
        left[start + i] = this.left[i];
        right[start + i] = this.right[i];
      }
      start += frames;
    }
    return true;
  }
}
registerProcessor("podorythmik", BoardProcessor);
