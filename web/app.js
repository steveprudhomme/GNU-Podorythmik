const byId = id => document.getElementById(id);
const labels = {
  fr: ["Jouez trois gestes avec 17 prises de Philippe Jetté. Chaque geste alterne ses prises dans un ordre aléatoire.", "Planche de pratique", "Touchez une case ou utilisez les touches de 1 à 3.", "Gauche", "Droit", "Talon", "Pointe", "À plat", "Frotté", "Brancher un clavier MIDI", "Aucune entrée MIDI détectée.", "Entrées MIDI", "MIDI indisponible", "Audio indisponible"],
  en: ["Play three strokes with 17 recordings by Philippe Jetté. Each stroke shuffles its own takes.", "Practice board", "Tap a pad or use keys 1 to 3.", "Left", "Right", "Heel", "Toe", "Flat", "Brush", "Connect a MIDI keyboard", "No MIDI inputs detected.", "MIDI inputs", "MIDI unavailable", "Audio unavailable"]
};
let lang = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "fr";
let context, startup, midi;
const gesture = {
  fr: ["Pied droit avant", "Pied gauche", "Pied droit arrière"],
  en: ["Right foot · front", "Left foot", "Right foot · back"]
};
const pads = [];
function translate() {
  const t = labels[lang];
  document.documentElement.lang = lang === "fr" ? "fr-CA" : "en";
  byId("intro").textContent = t[0];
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
async function play(note, velocity = 100) {
  try {
    const node = await audio();
    node.port.postMessage({note, velocity});
    const i = note - 60;
    if (!pads[i]) return;
    pads[i].classList.add("hit");
    clearTimeout(pads[i].timer);
    pads[i].timer = setTimeout(() => pads[i].classList.remove("hit"), 160);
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
