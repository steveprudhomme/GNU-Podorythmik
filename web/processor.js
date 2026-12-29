class BoardProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    this.engine = new WebAssembly.Instance(options.processorOptions.module, {}).exports;
    this.engine._initialize?.();
    this.engine.setup(sampleRate, (Math.random() * 0xffffffff) >>> 0);
    this.left = new Float32Array(this.engine.memory.buffer, this.engine.left_buffer(), 128);
    this.right = new Float32Array(this.engine.memory.buffer, this.engine.right_buffer(), 128);
    this.port.onmessage = ({data}) => this.engine.strike(data.note, data.velocity);
    this.port.postMessage("ready");
  }

  process(inputs, outputs) {
    const [left, right] = outputs[0];
    for (let start = 0; start < left.length; start += 128) {
      const frames = Math.min(128, left.length - start);
      this.engine.render(frames);
      for (let i = 0; i < frames; i++) {
        left[start + i] = this.left[i];
        right[start + i] = this.right[i];
      }
    }
    return true;
  }
}
registerProcessor("podorythmik", BoardProcessor);
