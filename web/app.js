const byId = id => document.getElementById(id);
const labels = {
  fr: ["Comparez les prises de Philippe Jetté et une planche de bois virtuelle sur les mêmes trois gestes.", "Planche de pratique", "Touchez une case ou utilisez les touches de 1 à 3.", "Gauche", "Droit", "Talon", "Pointe", "À plat", "Frotté", "Brancher un clavier MIDI", "Aucune entrée MIDI détectée.", "Entrées MIDI", "MIDI indisponible", "Audio indisponible"],
  en: ["Compare Philippe Jetté’s recordings with a virtual wooden board using the same three strokes.", "Practice board", "Tap a pad or use keys 1 to 3.", "Left", "Right", "Heel", "Toe", "Flat", "Brush", "Connect a MIDI keyboard", "No MIDI inputs detected.", "MIDI inputs", "MIDI unavailable", "Audio unavailable"]
};
let lang = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "fr";
let context, startup, midi;
const gesture = {
  fr: ["Pied droit avant", "Pied gauche", "Pied droit arrière"],
  en: ["Right foot · front", "Left foot", "Right foot · back"]
};
const pads = [];
let looping = false;
let pattern;
const tempo = byId("tempo");
const tempoField = byId("tempo-value");
function updateTempo() {
  const bpm = tempo.valueAsNumber;
  if (tempoField.valueAsNumber !== bpm) tempoField.value = tempo.value;
  tempo.setAttribute("aria-valuetext", bpm + " BPM");
  byId("tempo-default").disabled = tempo.value === tempo.defaultValue;
  if (looping) startup.then(node => node.port.postMessage({bpm}));
}
tempo.oninput = updateTempo;
tempoField.oninput = () => {
  if (tempoField.value && tempoField.validity.valid) {
    tempo.value = tempoField.value;
    updateTempo();
  }
};
tempoField.onblur = () => { tempoField.value = tempo.value; };
tempoField.onkeydown = event => {
  if (event.key === "Enter") {
    if (tempoField.value && tempoField.reportValidity()) tempoField.blur();
  }
};
byId("tempo-default").onclick = () => {
  tempo.value = tempo.defaultValue;
  updateTempo();
};
const source = byId("source");
source.onchange = () => {
  if (startup) startup.then(node => node.port.postMessage({source: source.value})).catch(() => {});
};
function expressionSettings() {
  return {
    human: byId("humanize").getAttribute("aria-pressed") === "true" ? byId("intensity").valueAsNumber / 100 : 0,
    room: byId("room").valueAsNumber / 100
  };
}
function updateExpression() {
  const enabled = byId("humanize").getAttribute("aria-pressed") === "true";
  byId("intensity").disabled = !enabled;
  for (const id of ["intensity", "room"]) {
    byId(id + "-value").value = byId(id).value + " %";
    byId(id).setAttribute("aria-valuetext", byId(id).value + " %");
  }
  if (startup) startup.then(node => node.port.postMessage({expression: expressionSettings()})).catch(() => {});
}
byId("humanize").onclick = () => {
  const button = byId("humanize");
  button.setAttribute("aria-pressed", String(button.getAttribute("aria-pressed") !== "true"));
  updateExpression();
};
byId("intensity").oninput = byId("room").oninput = updateExpression;
function transportLabel() {
  const button = byId("transport");
  button.textContent = lang === "fr"
    ? (looping ? "Arrêter le tic-et-tac" : "Jouer le tic-et-tac")
    : (looping ? "Stop tic-et-tac" : "Play tic-et-tac");
  button.setAttribute("aria-pressed", String(looping));
}
function translate() {
  const t = labels[lang];
  byId("sound-title").textContent = lang === "fr" ? "Son" : "Sound";
  byId("humanize").textContent = lang === "fr" ? "Humaniser" : "Humanize";
  byId("intensity-label").textContent = lang === "fr" ? "Intensité" : "Intensity";
  byId("room-label").textContent = lang === "fr" ? "Ambiance de pièce" : "Room ambience";
  document.documentElement.lang = lang === "fr" ? "fr-CA" : "en";
  transportLabel();
  byId("tempo-default").textContent = lang === "fr" ? "Revenir à 133 BPM" : "Reset to 133 BPM";
  byId("pattern-info").textContent = lang === "fr"
    ? "Avant droit → gauche → arrière droit → 0 (silence). Quatre croches par cycle."
    : "Right front → left → right back → 0 (rest). Four eighth notes per cycle.";
  byId("download").textContent = lang === "fr" ? "Télécharger le MIDI" : "Download MIDI";
  byId("intro").textContent = t[0];
  byId("source-label").textContent = lang === "fr" ? "Source sonore" : "Sound source";
  source.options[0].textContent = lang === "fr" ? "Prises de Philippe Jetté" : "Philippe Jetté recordings";
  source.options[1].textContent = lang === "fr" ? "Modèle physique (synthèse modale)" : "Physical model (modal synthesis)";
  byId("board-title").textContent = t[1];
  byId("hint").textContent = t[2];
  byId("language").textContent = lang === "fr" ? "English" : "Français";
  byId("language").lang = lang === "fr" ? "en" : "fr";
  byId("midi").textContent = t[9];
  pads.forEach((pad, i) => {
    pad.lastElementChild.textContent = gesture[lang][i];
  });
  byId("status").textContent = "";
  if (midi) connectInputs();
}
async function loadEngine() {
  await context.audioWorklet.addModule("./processor.js");
  const response = await fetch("./engine.wasm");
  if (!response.ok) throw Error("WASM " + response.status);
  const module = await WebAssembly.compile(await response.arrayBuffer());
  const node = new AudioWorkletNode(context, "podorythmik", {
    numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2], processorOptions: {module}
  });
  await new Promise((resolve, reject) => {
    node.port.onmessage = resolve;
    node.onprocessorerror = () => reject(Error("AudioWorklet"));
  });
  node.port.onmessage = ({data}) => { if (looping) flash(data.note); };
  node.port.postMessage({expression: expressionSettings()});
  node.port.postMessage({source: source.value});
  node.connect(context.destination);
  return node;
}
async function audio() {
  context ??= new AudioContext();
  const resumed = context.resume();
  startup ??= loadEngine().catch(error => { startup = undefined; throw error; });
  const node = await startup;
  await resumed;
  return node;
}
function flash(note) {
  const pad = pads[note - 60];
  if (!pad) return;
  pad.classList.add("hit");
  clearTimeout(pad.timer);
  pad.timer = setTimeout(() => pad.classList.remove("hit"), 160);
}
// Read our bundled, single-track MIDI exercise (explicit channel statuses).
async function readPattern() {
  const response = await fetch(byId("download").href);
  if (!response.ok) throw Error("MIDI " + response.status);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const header = new DataView(bytes.buffer);
  const ppq = header.getUint16(12);
  let pos = 22, tick = 0;
  const notes = [];
  function variable() {
    let value = 0;
    for (let i = 0; i < 4 && pos < bytes.length; i++) {
      const b = bytes[pos++];
      value = value * 128 + (b & 127);
      if (b < 128) return value;
    }
    throw Error("MIDI delta");
  }
  while (pos < bytes.length) {
    tick += variable();
    const status = bytes[pos++];
    if (status === 255) {
      const type = bytes[pos++], size = variable();
      if (type === 47 && notes.length && tick > 0)
        return {notes, ticks: tick, ppq};
      pos += size;
    } else if ((status & 240) === 144 || (status & 240) === 128) {
      const note = bytes[pos++], velocity = bytes[pos++];
      if ((status & 240) === 144 && velocity) notes.push({tick, note, velocity});
    } else throw Error("MIDI status");
  }
  throw Error("MIDI track");
}
byId("transport").onclick = async () => {
  const button = byId("transport");
  button.disabled = true;
  try {
    const node = await audio();
    if (!looping) pattern ??= await readPattern();
    looping = !looping;
    node.port.postMessage({loop: looping ? pattern : null, bpm: tempo.valueAsNumber});
    transportLabel();
  } catch (error) { byId("status").textContent = labels[lang][13] + " · " + error.message; }
  finally { button.disabled = false; }
};
async function play(note, velocity = 100) {
  try {
    const node = await audio();
    node.port.postMessage({note, velocity});
    flash(note);
  } catch (error) { byId("status").textContent = labels[lang][13] + " · " + error.message; }
}
for (let i = 0; i < gesture.fr.length; i++) {
  const pad = document.createElement("button");
  pad.className = "pad";
  pad.innerHTML = "<b>" + (i + 1) + "</b><span></span>";
  pad.onclick = () => play(60 + i);
  pads.push(pad);
  byId("board").append(pad);
}
document.addEventListener("keydown", e => {
  if (e.target === tempoField) return;
  if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && /^[1-3]$/.test(e.key)) play(59 + Number(e.key));
});
function connectInputs() {
  for (const input of midi.inputs.values()) input.onmidimessage = ({data}) => {
    const [status, note, velocity] = data;
    if ((status & 240) === 144 && velocity && ((note >= 36 && note <= 43) || (note >= 48 && note <= 56) || (note >= 60 && note <= 62))) play(note, velocity);
  };
  byId("status").textContent = midi.inputs.size ? labels[lang][11] + " · " + midi.inputs.size : labels[lang][10];
}
byId("midi").onclick = async () => {
  try {
    await audio();
    if (!navigator.requestMIDIAccess) throw Error("Web MIDI");
    midi = await navigator.requestMIDIAccess();
    midi.onstatechange = connectInputs;
    connectInputs();
  } catch (error) { byId("status").textContent = labels[lang][12] + " · " + error.message; }
};
byId("language").onclick = () => { lang = lang === "fr" ? "en" : "fr"; translate(); };
translate();
