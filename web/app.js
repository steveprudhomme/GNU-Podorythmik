const byId = id => document.getElementById(id);
const labels = {
  fr: ["Jouez neuf frappes de podorythmie enregistrées par Philippe Jetté. Les gestes indiqués décrivent chaque passage.", "Planche de pratique", "Touchez une case ou utilisez les touches de 1 à 9.", "Gauche", "Droit", "Talon", "Pointe", "À plat", "Frotté", "Brancher un clavier MIDI", "Aucune entrée MIDI détectée.", "Entrées MIDI", "MIDI indisponible", "Audio indisponible"],
  en: ["Play nine Québec foot-percussion recordings by Philippe Jetté. Gesture labels describe each passage.", "Practice board", "Tap a pad or use keys 1 to 9.", "Left", "Right", "Heel", "Toe", "Flat", "Brush", "Connect a MIDI keyboard", "No MIDI inputs detected.", "MIDI inputs", "MIDI unavailable", "Audio unavailable"]
};
let lang = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "fr";
let context, startup, midi;
const takeIds = ["A1","A2","B1","B2","C1","C2","D1","D2","D3"];
const passage = {
  fr: ["Pied droit", "Pied droit", "Avant / arrière droit", "Avant / arrière droit", "Arrière droit / gauche", "Arrière droit / gauche", "Passage avant droit", "Passage avant droit", "Passage avant droit"],
  en: ["Right foot", "Right foot", "Right front / back", "Right front / back", "Right back / left", "Right back / left", "Right front passage", "Right front passage", "Right front passage"]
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
    pad.lastElementChild.textContent = takeIds[i] + " · " + passage[lang][i];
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
    const i = note - 48;
    if (!pads[i]) return;
    pads[i].classList.add("hit");
    clearTimeout(pads[i].timer);
    pads[i].timer = setTimeout(() => pads[i].classList.remove("hit"), 160);
  } catch (error) { byId("status").textContent = labels[lang][13] + " · " + error.message; }
}
for (let i = 0; i < takeIds.length; i++) {
  const pad = document.createElement("button");
  pad.className = "pad";
  pad.innerHTML = "<b>" + (i + 1) + "</b><span></span>";
  pad.onclick = () => play(48 + i);
  pads.push(pad);
  byId("board").append(pad);
}
document.addEventListener("keydown", e => {
  if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && /^[1-9]$/.test(e.key)) play(47 + Number(e.key));
});
function connectInputs() {
  for (const input of midi.inputs.values()) input.onmidimessage = ({data}) => {
    const [status, note, velocity] = data;
    if ((status & 240) === 144 && velocity && ((note >= 36 && note <= 43) || (note >= 48 && note <= 56))) play(note, velocity);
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
