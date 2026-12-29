class BoardProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    this.engine = new WebAssembly.Instance(options.processorOptions.module, {}).exports;
    this.engine._initialize?.();
    this.engine.setup(sampleRate, (Math.random() * 0xffffffff) >>> 0);
    this.left = new Float32Array(this.engine.memory.buffer, this.engine.left_buffer(), 128);
    this.right = new Float32Array(this.engine.memory.buffer, this.engine.right_buffer(), 128);
    this.loop = null;
    this.port.onmessage = ({data}) => {
      if ("loop" in data) {
        this.loop = data.loop;
        this.origin = currentFrame;
        this.event = 0;
      } else this.engine.strike(data.note, data.velocity);
    };
    this.port.postMessage("ready");
  }

  process(inputs, outputs) {
    const [left, right] = outputs[0];
    for (let start = 0; start < left.length;) {
      let frames = Math.min(128, left.length - start);
      if (this.loop) {
        const {notes, ticks, secondsPerTick} = this.loop;
        const hit = notes[this.event];
        const due = Math.round(this.origin + hit.tick * secondsPerTick * sampleRate);
        const until = due - currentFrame - start;
        if (until <= 0) {
          this.engine.strike(hit.note, hit.velocity);
          this.port.postMessage({note: hit.note});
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
