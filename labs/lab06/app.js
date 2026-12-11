// Labo 06 : charge et décharge d'un condensateur (circuit RC et oscilloscope MP720781).

import { createEngine } from "../../shared/js/engine.js";
import {
  renderSharedPsuInto,
  syncSharedPsuUI,
  renderLiveSchematic,
  buildResistorSvg as buildLabResistorSvg,
  buildCapacitorSvg as buildLabCapacitorSvg,
} from "./assets/images.js";
import {
  createCableManager,
  formatLabSocketName,
  chooseWireColor,
} from "./assets/connectors.js";
import { initAdminMode } from "../../shared/js/admin-mode.js?v=admin2";

const LAB_ID = "lab06";
const COLS = 12;
const ROWS = 10;
const DX = 40;
const DY = 40;
const X0 = 24;
const RED1_Y = 22;
const RED2_Y = 56;
const GRID_Y0 = 96;
const BLUE_Y = 500;

const DIVS_X = 10;
const DIVS_Y = 6;
const EXP_CHARGE_TAU = 1 - Math.exp(-1);
const EXP_DISCHARGE_TAU = Math.exp(-1);
const VDIV_PRESETS = [0.5, 1, 2, 5];
const SDIV_PRESETS = [0.2, 0.5, 1, 2, 5, 10];
const MAX_HISTORY_POINTS = 14000;

const engine = createEngine({ id: LAB_ID });
const el = (id) => document.getElementById(id);

function colX(c) { return X0 + c * DX; }
function rowY(r) { return GRID_Y0 + r * DY; }
function nodeId(r, c) { return `n-${r}-${c}`; }
function tileNum(r, c) { return r * COLS + c + 1; }
function edgeKey(a, b) { return a < b ? `${a}|${b}` : `${b}|${a}`; }

const BOARD_SOCKET_POS = new Map();
const BOARD_SOCKETS = [];

for (let c = 0; c < COLS; c += 1) {
  const id1 = `red1-${c}`;
  BOARD_SOCKETS.push(id1);
  BOARD_SOCKET_POS.set(id1, { x: colX(c), y: RED1_Y, label: `Rail rouge 1 · col ${c + 1}` });

  const id2 = `red2-${c}`;
  BOARD_SOCKETS.push(id2);
  BOARD_SOCKET_POS.set(id2, { x: colX(c), y: RED2_Y, label: `Rail rouge 2 · col ${c + 1}` });
}

for (let r = 0; r < ROWS; r += 1) {
  for (let c = 0; c < COLS; c += 1) {
    const id = nodeId(r, c);
    BOARD_SOCKETS.push(id);
    BOARD_SOCKET_POS.set(id, { x: colX(c), y: rowY(r), label: `Point ${tileNum(r, c)}` });
  }
}

for (let c = 0; c < COLS; c += 1) {
  const idB = `blue-${c}`;
  BOARD_SOCKETS.push(idB);
  BOARD_SOCKET_POS.set(idB, { x: colX(c), y: BLUE_Y, label: `Rail bleu 0V · col ${c + 1}` });
}

const DEVICE_SOCKETS = [
  "psu-pos", "psu-neg",
  "osc-ch1", "osc-com",
  "free-switch-1", "free-switch-2", "free-switch-com",
  "free-resistor-a", "free-resistor-b",
  "free-c1-a", "free-c1-b",
  "free-c2-a", "free-c2-b",
];

const ALL_SOCKETS = [...BOARD_SOCKETS, ...DEVICE_SOCKETS];

const ALL_JUMPER_SLOTS = [];
const JUMPER_SLOT_MAP = new Map();

function registerJumperSlot(a, b, orientation, defaultColor = "black") {
  const pa = BOARD_SOCKET_POS.get(a);
  const pb = BOARD_SOCKET_POS.get(b);
  if (!pa || !pb) return;
  const dist = Math.hypot(pb.x - pa.x, pb.y - pa.y);
  const slot = {
    key: edgeKey(a, b),
    a,
    b,
    orientation,
    cx: (pa.x + pb.x) / 2,
    cy: (pa.y + pb.y) / 2,
    len: Math.max(18, Math.round(dist - 13)),
    defaultColor,
  };
  ALL_JUMPER_SLOTS.push(slot);
  JUMPER_SLOT_MAP.set(slot.key, slot);
}

for (let c = 0; c < COLS; c += 1) {
  registerJumperSlot(`red1-${c}`, `red2-${c}`, "v", "red");
  registerJumperSlot(`red2-${c}`, nodeId(0, c), "v", "red");
  registerJumperSlot(nodeId(ROWS - 1, c), `blue-${c}`, "v", "blue");
}
for (let r = 0; r < ROWS; r += 1) {
  for (let c = 0; c < COLS - 1; c += 1) {
    registerJumperSlot(nodeId(r, c), nodeId(r, c + 1), "h", "black");
  }
}
for (let r = 0; r < ROWS - 1; r += 1) {
  for (let c = 0; c < COLS; c += 1) {
    registerJumperSlot(nodeId(r, c), nodeId(r + 1, c), "v", "black");
  }
}

// État global (Labo 06 — Circuit RC & Oscilloscope MP720781)
const state = {
  us: 3.0,
  psuOn: true,
  switchMode: "discharge",
  rOhms: 100000,
  rKOhm: 100,
  rUnit: "kohm",
  c1uF: 10,
  c1Unit: "uF",
  c2uF: 47,
  c2Unit: "uF",

  vC1: 0,
  vC2: 0,
  resCurrentA: 0,
  scopeVoltage: 0,
  vMaxObserved: 0,
  shortCircuit: false,
  probeStatus: { connected: false, label: "Sonde CH1/COM non reliée" },

  running: true,
  simTime: 0,
  speed: 1,
  vPerDiv: 1,
  sPerDiv: 1,
  scopeCoupling: "DC",
  scopeZinMOhm: 10,
  showGuides: true,
  dualCursors: true,
  cursorRatio: 0.72,
  cursorT1: 0.18,
  cursorT2: 0.56,
  cursorU1: 0.0,
  cursorU2: 1.9,
  samples: [{ t: 0, u: 0 }],
  switchEvents: [{ t: 0, mode: "discharge", u0: 0 }],

  boardPos: { x: 16, y: 14 },
  jumpers: new Map(),
  freeJumpers: [],
  nextFreeJumperId: 1,

  hoveredPlugin: null,
  selectedPlugin: null,
  activeDrag: null,

  plugins: {
    switch: { placed: false, onBoard: true, r: 1, c: 2, x: 580, y: 110, label: "Inverseur AOIP" },
    resistor: { placed: false, onBoard: true, r1: 2, c1: 5, r2: 2, c2: 8, orientation: "h", x: 590, y: 220, label: "Résistance R" },
    c1: { placed: false, onBoard: true, r1: 3, c1: 8, r2: 6, c2: 8, orientation: "v", x: 640, y: 310, label: "Condensateur C1" },
    c2: { placed: false, onBoard: true, r1: 3, c1: 10, r2: 6, c2: 10, orientation: "v", x: 740, y: 310, label: "Condensateur C2" },
  },

  devices: {
    psu: { placed: false, x: 526, y: 14, z: 16, label: "Alimentation DC", sockets: ["psu-pos", "psu-neg"] },
    scope: { placed: false, x: 526, y: 248, z: 16, label: "Oscilloscope MP720781", sockets: ["osc-ch1", "osc-com"] },
  },
  topZ: 20,

  wires: [],
  pendingSocket: null,
  nextWireId: 1,
};

let cableManager = null;
let lastSchematicTick = 0;

function fmt(val, dec = 2) {
  if (typeof val !== "number" || Number.isNaN(val) || !Number.isFinite(val)) return "—";
  return val.toFixed(dec).replace(".", ",");
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function formatRTag(rKOhm, unit) {
  const ohms = rKOhm * 1000;
  if (unit === "ohm" && ohms < 10000) return `${Math.round(ohms)} Ω`;
  return `${Number.isInteger(rKOhm) ? rKOhm : fmt(rKOhm, 2)} kΩ`;
}

function formatCapTag(uF, unit) {
  if (unit === "nF") return `${Math.round(uF * 1000)} nF`;
  if (unit === "mF") return `${fmt(uF / 1000, 3)} mF`;
  return `${Number.isInteger(uF) ? uF : fmt(uF, 2)} µF`;
}

function formatMicroCurrent(amps) {
  const abs = Math.abs(amps);
  if (abs >= 1e-3) return `${fmt(amps * 1e3, 2)} mA`;
  return `${fmt(amps * 1e6, 1)} µA`;
}

function getActiveTau() {
  const R = Math.max(10, state.rOhms);
  const c1On = state.plugins.c1.placed;
  const c2On = state.plugins.c2.placed;
  const uF = (c1On ? state.c1uF : 0) + (c2On ? state.c2uF : 0) || state.c1uF;
  return R * (uF * 1e-6);
}

function getMinTau() {
  const R = Math.max(10, state.rOhms);
  const caps = [];
  if (state.plugins.c1.placed) caps.push(state.c1uF * 1e-6);
  if (state.plugins.c2.placed) caps.push(state.c2uF * 1e-6);
  const cMin = caps.length ? Math.min(...caps) : state.c1uF * 1e-6;
  return Math.max(0.01, R * cMin);
}

function getWindowBounds() {
  const span = DIVS_X * state.sPerDiv;
  const tEnd = Math.max(span, state.simTime);
  return { tStart: tEnd - span, tEnd };
}

function getSwitchNodes() {
  const sw = state.plugins.switch;
  if (!sw.placed) return null;
  if (!sw.onBoard) return { p1: "free-switch-1", p2: "free-switch-2", com: "free-switch-com" };
  return { p1: nodeId(sw.r, sw.c), p2: nodeId(sw.r + 2, sw.c), com: nodeId(sw.r + 1, sw.c + 2) };
}

function getDipoleNodes(key) {
  const p = state.plugins[key];
  if (!p || !p.placed) return null;
  if (!p.onBoard) return { a: `free-${key}-a`, b: `free-${key}-b` };
  return { a: nodeId(p.r1, p.c1), b: nodeId(p.r2, p.c2) };
}

function cleanupFreeWiresFor(kind) {
  const socks =
    kind === "switch"
      ? new Set(["free-switch-1", "free-switch-2", "free-switch-com"])
      : new Set([`free-${kind}-a`, `free-${kind}-b`]);
  state.wires = state.wires.filter((w) => !socks.has(w.from) && !socks.has(w.to));
  if (state.pendingSocket && socks.has(state.pendingSocket)) state.pendingSocket = null;
}

function formatSocketName(id) {
  return formatLabSocketName(id, BOARD_SOCKET_POS);
}

// Solveur électrique nodal MNA (Alim ON/OFF + Zin 10 MΩ / 1 MΩ + Couplage DC/GND)
function buildNetMap() {
  const parent = new Map();
  ALL_SOCKETS.forEach((s) => parent.set(s, s));

  const find = (x) => {
    let r = x;
    while (parent.get(r) !== r) r = parent.get(r);
    let cur = x;
    while (parent.get(cur) !== r) {
      const nxt = parent.get(cur);
      parent.set(cur, r);
      cur = nxt;
    }
    return r;
  };

  const union = (a, b) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(ra, rb);
  };

  for (let c = 1; c < COLS; c += 1) {
    union("red1-0", `red1-${c}`);
    union("red2-0", `red2-${c}`);
    union("blue-0", `blue-${c}`);
  }

  state.wires.forEach((w) => union(w.from, w.to));
  state.jumpers.forEach((j) => union(j.a, j.b));

  const sw = getSwitchNodes();
  if (sw) {
    if (state.switchMode === "charge") union(sw.p1, sw.com);
    else union(sw.p2, sw.com);
  }

  return { find, same: (a, b) => find(a) === find(b) };
}

function solveLinearSystem(A, b) {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col += 1) {
    let pivot = col;
    let maxAbs = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r += 1) {
      const v = Math.abs(M[r][col]);
      if (v > maxAbs) {
        maxAbs = v;
        pivot = r;
      }
    }
    if (maxAbs < 1e-18) continue;
    if (pivot !== col) {
      const tmp = M[col];
      M[col] = M[pivot];
      M[pivot] = tmp;
    }
    const diag = M[col][col];
    for (let c = col; c <= n; c += 1) M[col][c] /= diag;
    for (let r = 0; r < n; r += 1) {
      if (r === col) continue;
      const f = M[r][col];
      if (Math.abs(f) < 1e-18) continue;
      for (let c = col; c <= n; c += 1) M[r][c] -= f * M[col][c];
    }
  }
  return M.map((row) => row[n]);
}

function solveCircuitStep(dt) {
  const nets = buildNetMap();
  const psuActive = state.devices.psu.placed && state.psuOn;
  state.shortCircuit = Boolean(psuActive && nets.same("psu-pos", "psu-neg"));

  const rNodes = getDipoleNodes("resistor");
  const c1Nodes = getDipoleNodes("c1");
  const c2Nodes = getDipoleNodes("c2");

  const terms = [];
  if (state.devices.psu.placed) terms.push("psu-pos", "psu-neg");
  if (state.devices.scope.placed) terms.push("osc-ch1", "osc-com");
  if (rNodes) terms.push(rNodes.a, rNodes.b);
  if (c1Nodes) terms.push(c1Nodes.a, c1Nodes.b);
  if (c2Nodes) terms.push(c2Nodes.a, c2Nodes.b);

  const ch1Wired = state.wires.some((w) => w.from === "osc-ch1" || w.to === "osc-ch1");
  const comWired = state.wires.some((w) => w.from === "osc-com" || w.to === "osc-com");

  if (!state.devices.scope.placed || !ch1Wired || !comWired) {
    state.probeStatus = {
      connected: false,
      label: !state.devices.scope.placed ? "Oscilloscope non posé" : "Sonde CH1/COM incomplète",
    };
  } else if (state.scopeCoupling === "GND") {
    state.probeStatus = { connected: true, label: "Couplage GND (réf. 0 V)" };
  } else {
    state.probeStatus = { connected: true, label: `CH1 actif · Zin ${state.scopeZinMOhm} MΩ` };
  }

  if (terms.length === 0) {
    state.resCurrentA = 0;
    state.scopeVoltage = 0;
    return;
  }

  const uniqueRoots = Array.from(new Set(terms.map((s) => nets.find(s))));
  const rootToIdx = new Map();
  uniqueRoots.forEach((r, idx) => rootToIdx.set(r, idx));
  const nNodes = uniqueRoots.length;
  const idxOf = (s) => rootToIdx.get(nets.find(s));

  const usePsuSource = psuActive && !state.shortCircuit;
  const dim = nNodes + (usePsuSource ? 1 : 0);
  const A = Array.from({ length: dim }, () => new Array(dim).fill(0));
  const b = new Array(dim).fill(0);

  for (let i = 0; i < nNodes; i += 1) A[i][i] += 1e-12;

  const stampG = (s1, s2, G) => {
    const i = idxOf(s1);
    const j = idxOf(s2);
    if (i === undefined || j === undefined || i === j) return;
    A[i][i] += G;
    A[j][j] += G;
    A[i][j] -= G;
    A[j][i] -= G;
  };

  if (rNodes) {
    stampG(rNodes.a, rNodes.b, 1 / Math.max(10, state.rOhms));
  }

  if (state.devices.scope.placed && ch1Wired && comWired && state.scopeCoupling !== "GND") {
    const rScope = Math.max(0.1, state.scopeZinMOhm) * 1e6;
    stampG("osc-ch1", "osc-com", 1 / rScope);
  }

  const stepDt = dt > 0 ? dt : 1e-3;
  const stampCap = (nodes, capF, vPrev) => {
    if (!nodes) return;
    const i = idxOf(nodes.a);
    const j = idxOf(nodes.b);
    if (i === undefined || j === undefined) return;
    if (i === j) return;
    const gEq = dt > 0 ? capF / stepDt : 1e3;
    stampG(nodes.a, nodes.b, gEq);
    const iEq = gEq * vPrev;
    b[i] += iEq;
    b[j] -= iEq;
  };

  stampCap(c1Nodes, state.c1uF * 1e-6, state.vC1);
  stampCap(c2Nodes, state.c2uF * 1e-6, state.vC2);

  if (usePsuSource) {
    const ip = idxOf("psu-pos");
    const ineg = idxOf("psu-neg");
    const k = nNodes;
    if (ip !== undefined && ineg !== undefined && ip !== ineg) {
      A[ip][k] += 1;
      A[ineg][k] -= 1;
      A[k][ip] += 1;
      A[k][ineg] -= 1;
      b[k] = state.us;
    } else {
      A[k][k] = 1;
    }
  }

  const refIdx = state.devices.psu.placed
    ? idxOf("psu-neg")
    : state.devices.scope.placed && comWired
      ? idxOf("osc-com")
      : 0;
  if (refIdx !== undefined && refIdx >= 0) A[refIdx][refIdx] += 1;

  const V = solveLinearSystem(A, b);

  if (dt > 0) {
    if (c1Nodes) {
      const ia = idxOf(c1Nodes.a);
      const ib = idxOf(c1Nodes.b);
      state.vC1 = ia === ib ? 0 : (Number.isFinite(V[ia] - V[ib]) ? V[ia] - V[ib] : state.vC1);
    }
    if (c2Nodes) {
      const ia = idxOf(c2Nodes.a);
      const ib = idxOf(c2Nodes.b);
      state.vC2 = ia === ib ? 0 : (Number.isFinite(V[ia] - V[ib]) ? V[ia] - V[ib] : state.vC2);
    }
  }

  if (rNodes) {
    const ia = idxOf(rNodes.a);
    const ib = idxOf(rNodes.b);
    const dvR = ia !== undefined && ib !== undefined ? V[ia] - V[ib] : 0;
    state.resCurrentA = Number.isFinite(dvR) ? dvR / Math.max(10, state.rOhms) : 0;
  } else {
    state.resCurrentA = 0;
  }

  if (state.devices.scope.placed && ch1Wired && comWired && state.scopeCoupling !== "GND") {
    const ich1 = idxOf("osc-ch1");
    const icom = idxOf("osc-com");
    const dvOsc = ich1 !== undefined && icom !== undefined ? V[ich1] - V[icom] : 0;
    state.scopeVoltage = Number.isFinite(dvOsc) ? dvOsc : 0;
    if (Math.abs(state.scopeVoltage) > state.vMaxObserved) {
      state.vMaxObserved = Math.abs(state.scopeVoltage);
    }
  } else {
    state.scopeVoltage = 0;
  }
}

function evaluateCircuit() {
  solveCircuitStep(0);
}

// Construction de la platine 120 points & rendu cavaliers
function buildStaticPatchPanel() {
  const slotsLayer = document.getElementById("elo-slots-layer");
  const nodesLayer = document.getElementById("elo-nodes-layer");
  if (!slotsLayer || !nodesLayer) return;

  slotsLayer.innerHTML = "";
  nodesLayer.innerHTML = "";

  const buildRail = (prefix, y, ariaPrefix) => {
    for (let c = 0; c < COLS; c += 1) {
      const id = `${prefix}-${c}`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ln-rail-socket";
      btn.id = `socket-${id}`;
      btn.dataset.socket = id;
      btn.style.left = `${colX(c)}px`;
      btn.style.top = `${y}px`;
      btn.setAttribute("aria-label", `${ariaPrefix} colonne ${c + 1}`);
      btn.innerHTML = `<span class="ln-socket-4mm"></span><span class="ln-dot-2mm"></span>`;
      nodesLayer.appendChild(btn);
    }
  };

  buildRail("red1", RED1_Y, "Rail rouge haut");
  buildRail("red2", RED2_Y, "Rail rouge bas");
  buildRail("blue", BLUE_Y, "Rail bleu 0V");

  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      const id = nodeId(r, c);
      const num = tileNum(r, c);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ln-tile";
      btn.id = `socket-${id}`;
      btn.dataset.socket = id;
      btn.style.left = `${colX(c)}px`;
      btn.style.top = `${rowY(r)}px`;
      btn.setAttribute("aria-label", `Point ${num} de la platine`);
      btn.innerHTML = `
        <span class="ln-tile__num">${num}</span>
        <span class="ln-tile__pin ln-tile__pin--n"></span>
        <span class="ln-tile__pin ln-tile__pin--s"></span>
        <span class="ln-tile__pin ln-tile__pin--w"></span>
        <span class="ln-tile__pin ln-tile__pin--e"></span>
        <span class="ln-tile__4mm"></span>
      `;
      nodesLayer.appendChild(btn);
    }
  }

  ALL_JUMPER_SLOTS.forEach((slot) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `elo-slot elo-slot--${slot.orientation}`;
    btn.style.left = `${slot.cx}px`;
    btn.style.top = `${slot.cy}px`;
    btn.dataset.slotKey = slot.key;
    btn.title = `Poser un jumper entre ${formatSocketName(slot.a)} et ${formatSocketName(slot.b)}`;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleJumperByEndpoints(slot.a, slot.b);
    });
    slotsLayer.appendChild(btn);
  });
}

function toggleJumperByEndpoints(a, b, forceColor = null) {
  const key = edgeKey(a, b);
  const slot = JUMPER_SLOT_MAP.get(key);
  if (!slot) return;
  if (state.jumpers.has(key)) state.jumpers.delete(key);
  else state.jumpers.set(key, { a: slot.a, b: slot.b, orientation: slot.orientation, color: forceColor || slot.defaultColor });
  evaluateCircuit();
  syncAllUI();
}

function setJumper(a, b, forceColor = null) {
  const key = edgeKey(a, b);
  const slot = JUMPER_SLOT_MAP.get(key);
  if (!slot) return;
  state.jumpers.set(key, { a: slot.a, b: slot.b, orientation: slot.orientation, color: forceColor || slot.defaultColor });
}

function renderJumpers() {
  const layer = document.getElementById("elo-jumpers-layer");
  if (!layer) return;
  layer.innerHTML = "";
  state.jumpers.forEach((j, key) => {
    const slot = JUMPER_SLOT_MAP.get(key);
    if (!slot) return;
    const btn = document.createElement("button");
    btn.type = "button";
    const colorCls = j.color === "red" ? "elo-jumper--red" : j.color === "blue" ? "elo-jumper--blue" : "";
    btn.className = `elo-jumper elo-jumper--${j.orientation} ${colorCls}`;
    btn.style.left = `${slot.cx}px`;
    btn.style.top = `${slot.cy}px`;
    if (j.orientation === "h") btn.style.width = `${slot.len}px`;
    else btn.style.height = `${slot.len}px`;
    btn.dataset.jumperKey = key;
    btn.title = "Cliquer pour retirer ce jumper";
    btn.innerHTML = `<span class="elo-jumper__pin"></span><span class="elo-jumper__bar"></span><span class="elo-jumper__pin"></span>`;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      state.jumpers.delete(key);
      evaluateCircuit();
      syncAllUI();
    });
    layer.appendChild(btn);
  });
}

function buildResistorSvg(orientation) {
  return buildLabResistorSvg(state.rOhms, orientation);
}

function buildCapacitorSvg(cfg, orientation) {
  return buildLabCapacitorSvg(cfg, orientation, {
    us: state.us,
    capTag: formatCapTag(cfg.uF, cfg.unit),
  });
}

function renderPlugins() {
  const boardLayer = document.getElementById("elo-plugins-layer");
  const freeLayer = document.getElementById("bench-free-layer");
  if (!boardLayer || !freeLayer) return;
  boardLayer.innerHTML = "";
  freeLayer.innerHTML = "";

  const mountCard = (card, isOnBoard, key) => {
    if (state.selectedPlugin === key) card.classList.add("is-selected-comp");
    card.addEventListener("pointerenter", () => { state.hoveredPlugin = key; });
    card.addEventListener("pointerleave", () => { if (state.hoveredPlugin === key) state.hoveredPlugin = null; });
    if (isOnBoard) {
      boardLayer.appendChild(card);
    } else {
      card.classList.add("elo-plugin--free");
      freeLayer.appendChild(card);
    }
  };

  // 1. Inverseur triple (levier chromé conservé)
  const sw = state.plugins.switch;
  if (sw.placed) {
    const isCharge = state.switchMode === "charge";
    const card = document.createElement("div");
    card.className = "elo-plugin elo-plugin--switch";
    card.id = "plugin-switch";
    card.dataset.pluginDrag = "switch";
    card.style.left = sw.onBoard ? `${colX(sw.c + 1)}px` : `${sw.x}px`;
    card.style.top = sw.onBoard ? `${rowY(sw.r + 1)}px` : `${sw.y}px`;
    const freeJacks = sw.onBoard
      ? ""
      : `
        <button type="button" class="free-pin-jack free-pin-jack--pos free-pin-jack--sw1" data-socket="free-switch-1" id="socket-free-switch-1" aria-label="Borne 1 de l'inverseur"></button>
        <button type="button" class="free-pin-jack free-pin-jack--neg free-pin-jack--sw2" data-socket="free-switch-2" id="socket-free-switch-2" aria-label="Borne 2 de l'inverseur"></button>
        <button type="button" class="free-pin-jack free-pin-jack--com free-pin-jack--swcom" data-socket="free-switch-com" id="socket-free-switch-com" aria-label="Borne COM de l'inverseur"></button>
      `;
    card.innerHTML = `
      <span class="elo-sw-corner elo-sw-corner--1">1</span>
      <span class="elo-sw-corner elo-sw-corner--2">2</span>
      <span class="elo-sw-corner elo-sw-corner--com">COM</span>
      ${freeJacks}
      <button type="button" class="elo-plugin__remove" data-unplug="switch" aria-label="Retirer l'inverseur">&times;</button>
      <div class="elo-sw-mid">
        <button type="button" class="elo-sw-lever-btn" id="hw-toggle-lever" aria-label="Basculer l'inverseur">
          <svg class="sw-svg" viewBox="0 0 92 64" aria-hidden="true">
            <defs>
              <linearGradient id="metalNutElo" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#f1efe9" />
                <stop offset="50%" stop-color="#b8b2a6" />
                <stop offset="100%" stop-color="#7c776e" />
              </linearGradient>
              <linearGradient id="chromeBatElo" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#52525b" />
                <stop offset="35%" stop-color="#f4f4f5" />
                <stop offset="65%" stop-color="#a1a1aa" />
                <stop offset="100%" stop-color="#27272a" />
              </linearGradient>
            </defs>
            <polygon points="46,16 60,24 60,40 46,48 32,40 32,24" fill="url(#metalNutElo)" stroke="#57534c" stroke-width="1.4" />
            <circle cx="46" cy="32" r="11" fill="#27272a" stroke="#71717a" stroke-width="1.2" />
            <g class="sw-bat-svg ${isCharge ? "is-up" : "is-down"}">
              <line x1="46" y1="32" x2="46" y2="9" stroke="url(#chromeBatElo)" stroke-width="8.5" stroke-linecap="round" />
              <circle cx="46" cy="8.5" r="5.5" fill="url(#chromeBatElo)" stroke="#27272a" stroke-width="0.8" />
            </g>
          </svg>
        </button>
      </div>
      <div class="elo-sw-mode-bar">
        <button type="button" class="elo-sw-mini ${isCharge ? "is-active" : ""}" data-switch="charge">1·Chg</button>
        <button type="button" class="elo-sw-mini ${!isCharge ? "is-active" : ""}" data-switch="discharge">2·Déch</button>
      </div>
    `;
    mountCard(card, sw.onBoard, "switch");
  }

  // 2. Résistance R (vrai composant axial 3D)
  const r = state.plugins.resistor;
  if (r.placed) {
    const cx = r.onBoard ? (colX(r.c1) + colX(r.c2)) / 2 : r.x;
    const cy = r.onBoard ? (rowY(r.r1) + rowY(r.r2)) / 2 : r.y;
    const card = document.createElement("div");
    card.className = `elo-plugin elo-plugin--real elo-plugin--dipole-${r.orientation}`;
    card.id = "plugin-resistor";
    card.dataset.pluginDrag = "resistor";
    card.style.left = `${cx}px`;
    card.style.top = `${cy}px`;
    const freeExtras = r.onBoard
      ? ""
      : `
        <button type="button" class="elo-plugin__rotate" data-rotate-free="resistor" title="Pivoter 90° (R)" aria-label="Pivoter la résistance">&#8635;</button>
        <button type="button" class="free-pin-jack free-pin-jack--a" data-socket="free-resistor-a" id="socket-free-resistor-a" aria-label="Borne A de R"></button>
        <button type="button" class="free-pin-jack free-pin-jack--b" data-socket="free-resistor-b" id="socket-free-resistor-b" aria-label="Borne B de R"></button>
      `;
    card.innerHTML = `
      ${freeExtras}
      <button type="button" class="elo-plugin__remove" data-unplug="resistor" aria-label="Retirer la résistance">&times;</button>
      ${buildResistorSvg(r.orientation)}
      <span class="real-comp-tag">R · ${formatRTag(state.rKOhm, state.rUnit)}</span>
    `;
    mountCard(card, r.onBoard, "resistor");
  }

  // 3 & 4. Condensateurs électrolytiques C1 & C2
  [
    { key: "c1", label: "C1", uF: state.c1uF, unit: state.c1Unit, v: state.vC1, light: "#3b82f6", mid: "#1d4ed8", dark: "#172554", stroke: "#0f172a" },
    { key: "c2", label: "C2", uF: state.c2uF, unit: state.c2Unit, v: state.vC2, light: "#14b8a6", mid: "#0f766e", dark: "#042f2e", stroke: "#042f2e" },
  ].forEach((cfg) => {
    const p = state.plugins[cfg.key];
    if (!p.placed) return;
    const cx = p.onBoard ? (colX(p.c1) + colX(p.c2)) / 2 : p.x;
    const cy = p.onBoard ? (rowY(p.r1) + rowY(p.r2)) / 2 : p.y;
    const card = document.createElement("div");
    card.className = `elo-plugin elo-plugin--real elo-plugin--dipole-${p.orientation}`;
    card.id = `plugin-${cfg.key}`;
    card.dataset.pluginDrag = cfg.key;
    card.style.left = `${cx}px`;
    card.style.top = `${cy}px`;
    const freeExtras = p.onBoard
      ? ""
      : `
        <button type="button" class="elo-plugin__rotate" data-rotate-free="${cfg.key}" title="Pivoter 90° (R)" aria-label="Pivoter ${cfg.label}">&#8635;</button>
        <button type="button" class="free-pin-jack free-pin-jack--pos free-pin-jack--a" data-socket="free-${cfg.key}-a" id="socket-free-${cfg.key}-a" aria-label="Borne + de ${cfg.label}"></button>
        <button type="button" class="free-pin-jack free-pin-jack--b" data-socket="free-${cfg.key}-b" id="socket-free-${cfg.key}-b" aria-label="Borne - de ${cfg.label}"></button>
      `;
    card.innerHTML = `
      ${freeExtras}
      <button type="button" class="elo-plugin__remove" data-unplug="${cfg.key}" aria-label="Retirer ${cfg.label}">&times;</button>
      ${buildCapacitorSvg(cfg, p.orientation)}
      <span class="real-comp-tag real-comp-tag--cap">
        <span>${cfg.label}</span>
        <span class="real-comp-tag__v" id="elo-cap-volt-${cfg.key}">${fmt(cfg.v, 2)} V</span>
      </span>
    `;
    mountCard(card, p.onBoard, cfg.key);
  });

  // 5. Jumpers / cavaliers posés librement hors de la platine
  state.freeJumpers.forEach((fj) => {
    const el = document.createElement("div");
    el.className = "free-jumper";
    el.dataset.freeJumperId = String(fj.id);
    el.style.left = `${fj.x}px`;
    el.style.top = `${fj.y}px`;
    el.title = "Glisser sur la platine pour enficher ce jumper";
    el.innerHTML = `
      <button type="button" class="free-jumper__remove" data-remove-free-jumper="${fj.id}" aria-label="Retirer ce jumper">&times;</button>
      <span class="elo-jumper__pin"></span>
      <span class="elo-jumper__bar"></span>
      <span class="elo-jumper__pin"></span>
    `;
    el.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      startFreeJumperDrag(fj.id, el, e);
    });
    freeLayer.appendChild(el);
  });

  [boardLayer, freeLayer].forEach((layer) => {
    layer.querySelectorAll("[data-unplug]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        unplugComponent(btn.dataset.unplug);
      });
    });

    layer.querySelectorAll("[data-rotate-free]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        rotatePlugin(btn.dataset.rotateFree);
      });
    });

    layer.querySelectorAll("[data-switch]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        setSwitchMode(btn.dataset.switch);
      });
    });

    layer.querySelector("#hw-toggle-lever")?.addEventListener("click", (e) => {
      e.stopPropagation();
      setSwitchMode(state.switchMode === "charge" ? "discharge" : "charge");
    });

    layer.querySelectorAll("[data-plugin-drag]").forEach((card) => {
      card.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button, [data-socket]")) return;
        const kind = card.dataset.pluginDrag;
        state.selectedPlugin = kind;
        const isFree = state.plugins[kind] && !state.plugins[kind].onBoard;
        startPluginDrag(kind, e, { fromElement: isFree ? card : null, fromPalette: false });
      });
    });

    layer.querySelectorAll("[data-remove-free-jumper]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = Number(btn.dataset.removeFreeJumper);
        state.freeJumpers = state.freeJumpers.filter((j) => j.id !== id);
        syncAllUI();
      });
    });
  });
}

function rotatePlugin(kind) {
  if (kind !== "resistor" && kind !== "c1" && kind !== "c2") return;
  const plug = state.plugins[kind];
  if (!plug || !plug.placed) return;
  const nextOrient = plug.orientation === "h" ? "v" : "h";

  if (!plug.onBoard) {
    plug.orientation = nextOrient;
    syncAllUI();
    return;
  }

  const midR = Math.floor((plug.r1 + plug.r2) / 2);
  const midC = Math.floor((plug.c1 + plug.c2) / 2);
  if (nextOrient === "v") {
    const r1 = clamp(midR - 1, 0, ROWS - 4);
    const c = clamp(midC, 0, COLS - 1);
    Object.assign(plug, { r1, c1: c, r2: r1 + 3, c2: c, orientation: "v" });
  } else {
    const r = clamp(midR, 0, ROWS - 1);
    const c1 = clamp(midC - 1, 0, COLS - 4);
    Object.assign(plug, { r1: r, c1, r2: r, c2: c1 + 3, orientation: "h" });
  }
  evaluateCircuit();
  syncAllUI();
}

// Magnétisme (Snap) sur la platine & dépôt libre dans l'espace de travail
function getSurfaceCoords(clientX, clientY) {
  const surf = document.getElementById("elo-grid-surface");
  if (!surf) return null;
  const rect = surf.getBoundingClientRect();
  if (
    clientX < rect.left - 24 ||
    clientX > rect.right + 24 ||
    clientY < rect.top - 24 ||
    clientY > rect.bottom + 24
  ) {
    return null;
  }
  return { lx: clientX - rect.left, ly: clientY - rect.top };
}

function findNearestJumperSlot(clientX, clientY) {
  const pt = getSurfaceCoords(clientX, clientY);
  if (!pt) return null;
  let best = null;
  let bestDist = Infinity;
  for (let i = 0; i < ALL_JUMPER_SLOTS.length; i += 1) {
    const s = ALL_JUMPER_SLOTS[i];
    const d = Math.hypot(pt.lx - s.cx, pt.ly - s.cy);
    if (d < bestDist) {
      bestDist = d;
      best = s;
    }
  }
  return bestDist < 42 ? best : null;
}

function findNearestDipoleSlot(clientX, clientY, preferOrientation = null, strictOrient = false) {
  const pt = getSurfaceCoords(clientX, clientY);
  if (!pt) return null;
  let best = null;
  let bestDist = Infinity;

  if (!strictOrient || preferOrientation === "h") {
    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c <= COLS - 4; c += 1) {
        const mx = (colX(c) + colX(c + 3)) / 2;
        const my = rowY(r);
        const bias = preferOrientation === "h" ? 0 : 3;
        const d = Math.hypot(pt.lx - mx, pt.ly - my) + bias;
        if (d < bestDist) {
          bestDist = d;
          best = { r1: r, c1: c, r2: r, c2: c + 3, orientation: "h", cx: mx, cy: my };
        }
      }
    }
  }
  if (!strictOrient || preferOrientation === "v") {
    for (let r = 0; r <= ROWS - 4; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        const mx = colX(c);
        const my = (rowY(r) + rowY(r + 3)) / 2;
        const bias = preferOrientation === "v" ? 0 : 3;
        const d = Math.hypot(pt.lx - mx, pt.ly - my) + bias;
        if (d < bestDist) {
          bestDist = d;
          best = { r1: r, c1: c, r2: r + 3, c2: c, orientation: "v", cx: mx, cy: my };
        }
      }
    }
  }
  return bestDist < 68 ? best : null;
}

function findNearestSwitchSlot(clientX, clientY) {
  const pt = getSurfaceCoords(clientX, clientY);
  if (!pt) return null;
  let best = null;
  let bestDist = Infinity;

  for (let r = 0; r <= ROWS - 3; r += 1) {
    for (let c = 0; c <= COLS - 3; c += 1) {
      const cx = colX(c + 1);
      const cy = rowY(r + 1);
      const d = Math.hypot(pt.lx - cx, pt.ly - cy);
      if (d < bestDist) {
        bestDist = d;
        best = { r, c, cx, cy };
      }
    }
  }
  return bestDist < 72 ? best : null;
}

function showSnapPreview(kind, slot) {
  const el = document.getElementById("elo-snap-preview");
  if (!el) return;
  if (!slot) {
    el.hidden = true;
    return;
  }
  el.hidden = false;
  if (kind === "jumper") {
    el.style.left = `${slot.cx}px`;
    el.style.top = `${slot.cy}px`;
    el.style.width = slot.orientation === "h" ? `${slot.len}px` : "13px";
    el.style.height = slot.orientation === "h" ? "13px" : `${slot.len}px`;
  } else if (kind === "switch") {
    el.style.left = `${slot.cx}px`;
    el.style.top = `${slot.cy}px`;
    el.style.width = "80px";
    el.style.height = "82px";
  } else {
    el.style.left = `${slot.cx}px`;
    el.style.top = `${slot.cy}px`;
    el.style.width = slot.orientation === "h" ? "116px" : "58px";
    el.style.height = slot.orientation === "h" ? "48px" : "116px";
  }
}

function clampFreePoint(rawX, rawY, padX = 56, padY = 44) {
  const layer = document.getElementById("platine-modules-layer");
  if (!layer) return { x: Math.max(padX, rawX), y: Math.max(padY, rawY) };
  const maxX = Math.max(padX, layer.clientWidth - padX);
  const maxY = Math.max(padY, layer.clientHeight - padY);
  return { x: Math.round(clamp(rawX, padX, maxX)), y: Math.round(clamp(rawY, padY, maxY)) };
}

function isOverWorkbench(clientX, clientY) {
  const bench = document.getElementById("workbench");
  if (!bench) return false;
  const r = bench.getBoundingClientRect();
  return clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
}

function placePluginAtSlot(kind, slot) {
  if (kind === "jumper") {
    setJumper(slot.a, slot.b, slot.defaultColor);
  } else if (kind === "switch") {
    cleanupFreeWiresFor("switch");
    state.plugins.switch.placed = true;
    state.plugins.switch.onBoard = true;
    state.plugins.switch.r = slot.r;
    state.plugins.switch.c = slot.c;
    state.selectedPlugin = "switch";
  } else if (state.plugins[kind]) {
    cleanupFreeWiresFor(kind);
    Object.assign(state.plugins[kind], {
      placed: true,
      onBoard: true,
      r1: slot.r1,
      c1: slot.c1,
      r2: slot.r2,
      c2: slot.c2,
      orientation: slot.orientation,
    });
    state.selectedPlugin = kind;
  }
  evaluateCircuit();
  syncAllUI();
}

function placePluginFree(kind, rawX, rawY, orientation = null) {
  const pos = clampFreePoint(rawX, rawY);
  if (kind === "jumper") {
    state.freeJumpers.push({ id: state.nextFreeJumperId++, x: pos.x, y: pos.y });
  } else if (state.plugins[kind]) {
    state.plugins[kind].placed = true;
    state.plugins[kind].onBoard = false;
    state.plugins[kind].x = pos.x;
    state.plugins[kind].y = pos.y;
    if (orientation && kind !== "switch") state.plugins[kind].orientation = orientation;
    state.selectedPlugin = kind;
  }
  evaluateCircuit();
  syncAllUI();
}

function unplugComponent(kind) {
  if (!state.plugins[kind]) return;
  cleanupFreeWiresFor(kind);
  state.plugins[kind].placed = false;
  state.plugins[kind].onBoard = true;
  if (state.selectedPlugin === kind) state.selectedPlugin = null;
  if (kind === "c1") state.vC1 = 0;
  if (kind === "c2") state.vC2 = 0;
  evaluateCircuit();
  syncAllUI();
}

function startFreeJumperDrag(jumperId, el, e) {
  e.preventDefault();
  const layer = document.getElementById("platine-modules-layer");
  const fj = state.freeJumpers.find((j) => j.id === jumperId);
  if (!layer || !fj) return;

  el.classList.add("is-dragging");
  const lRect = layer.getBoundingClientRect();
  const ox = e.clientX - lRect.left - fj.x;
  const oy = e.clientY - lRect.top - fj.y;

  const onMove = (ev) => {
    const cur = layer.getBoundingClientRect();
    const pos = clampFreePoint(ev.clientX - cur.left - ox, ev.clientY - cur.top - oy, 24, 18);
    fj.x = pos.x;
    fj.y = pos.y;
    el.style.left = `${fj.x}px`;
    el.style.top = `${fj.y}px`;
    showSnapPreview("jumper", findNearestJumperSlot(ev.clientX, ev.clientY));
  };

  const onUp = (ev) => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    el.classList.remove("is-dragging");
    showSnapPreview("jumper", null);

    const slot = findNearestJumperSlot(ev.clientX, ev.clientY);
    if (slot) {
      state.freeJumpers = state.freeJumpers.filter((j) => j.id !== jumperId);
      placePluginAtSlot("jumper", slot);
    }
  };

  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
}

function startPluginDrag(kind, e, { fromElement = null, fromPalette = true } = {}) {
  e.preventDefault();
  const layer = document.getElementById("platine-modules-layer");
  const ghost = document.getElementById("drag-ghost");
  const labels = {
    jumper: "Jumper / Cavalier",
    switch: "Inverseur triple",
    resistor: `Résistance ${formatRTag(state.rKOhm, state.rUnit)} · R : pivoter`,
    c1: `Condensateur C1 (${formatCapTag(state.c1uF, state.c1Unit)}) · R : pivoter`,
    c2: `Condensateur C2 (${formatCapTag(state.c2uF, state.c2Unit)}) · R : pivoter`,
  };
  const plug = state.plugins[kind];
  const defaultOrient = kind === "resistor" ? "h" : (kind === "c1" || kind === "c2") ? "v" : null;
  const sx = e.clientX;
  const sy = e.clientY;
  let moved = false;

  const initRect = layer ? layer.getBoundingClientRect() : { left: 0, top: 0 };
  const ox = fromElement && plug ? e.clientX - initRect.left - plug.x : 0;
  const oy = fromElement && plug ? e.clientY - initRect.top - plug.y : 0;

  const dragCtx = {
    kind,
    preferOrient: plug?.orientation || defaultOrient,
    strictOrient: false,
    lastX: sx,
    lastY: sy,
    refreshPreview() {
      const slot = findSlot(this.lastX, this.lastY);
      showSnapPreview(kind, slot);
    },
  };
  state.activeDrag = dragCtx;

  const findSlot = (cx, cy) => {
    if (kind === "jumper") return findNearestJumperSlot(cx, cy);
    if (kind === "switch") return findNearestSwitchSlot(cx, cy);
    return findNearestDipoleSlot(cx, cy, dragCtx.preferOrient, dragCtx.strictOrient);
  };

  const onMove = (ev) => {
    dragCtx.lastX = ev.clientX;
    dragCtx.lastY = ev.clientY;
    if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 5) {
      moved = true;
      if (fromElement) {
        fromElement.classList.add("is-dragging");
      } else if (ghost) {
        ghost.textContent = labels[kind] || kind;
        ghost.hidden = false;
      }
    }
    if (moved) {
      if (fromElement && layer && plug) {
        const cur = layer.getBoundingClientRect();
        const pos = clampFreePoint(ev.clientX - cur.left - ox, ev.clientY - cur.top - oy);
        plug.x = pos.x;
        plug.y = pos.y;
        fromElement.style.left = `${plug.x}px`;
        fromElement.style.top = `${plug.y}px`;
        cableManager?.render();
      } else if (ghost) {
        ghost.style.left = `${ev.clientX}px`;
        ghost.style.top = `${ev.clientY}px`;
      }
      showSnapPreview(kind, findSlot(ev.clientX, ev.clientY));
    }
  };

  const onUp = (ev) => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    state.activeDrag = null;
    if (fromElement) fromElement.classList.remove("is-dragging");
    if (ghost) ghost.hidden = true;
    showSnapPreview(kind, null);

    if (!moved) {
      if (!fromPalette) {
        syncAllUI();
        return;
      }
      if (kind === "jumper") toggleJumperByEndpoints("red2-1", nodeId(0, 1), "red");
      else if (kind === "switch") placePluginAtSlot("switch", { r: 2, c: 1 });
      else if (kind === "resistor") placePluginAtSlot("resistor", { r1: 2, c1: 4, r2: 2, c2: 7, orientation: "h" });
      else if (kind === "c1") placePluginAtSlot("c1", { r1: 2, c1: 8, r2: 5, c2: 8, orientation: "v" });
      else if (kind === "c2") placePluginAtSlot("c2", { r1: 2, c1: 10, r2: 5, c2: 10, orientation: "v" });
      return;
    }

    const slot = findSlot(ev.clientX, ev.clientY);
    if (slot) {
      placePluginAtSlot(kind, slot);
    } else if (isOverWorkbench(ev.clientX, ev.clientY) && layer) {
      const cur = layer.getBoundingClientRect();
      const targetX = fromElement ? ev.clientX - cur.left - ox : ev.clientX - cur.left;
      const targetY = fromElement ? ev.clientY - cur.top - oy : ev.clientY - cur.top;
      placePluginFree(kind, targetX, targetY, dragCtx.preferOrient);
    }
  };

  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
}

// Cordons banane (via createCableManager)
function addWire(from, to) {
  if (from === to) return;
  const exists = state.wires.some(
    (w) => (w.from === from && w.to === to) || (w.from === to && w.to === from)
  );
  if (exists) return;
  state.wires.push({ id: state.nextWireId++, from, to, color: chooseWireColor(from, to) });
  evaluateCircuit();
  syncAllUI();
}

function removeWire(wireId) {
  state.wires = state.wires.filter((w) => w.id !== wireId);
  evaluateCircuit();
  syncAllUI();
}

// Appareils déplaçables (Alimentation DC & Oscilloscope)
function clampDevicePos(devId, rawX, rawY) {
  const layer = document.getElementById("platine-modules-layer");
  const el = document.getElementById(`mod-${devId}`);
  if (!layer || !el) return { x: Math.max(10, rawX), y: Math.max(10, rawY) };
  const maxX = Math.max(10, layer.clientWidth - (el.offsetWidth || 244) - 10);
  const maxY = Math.max(10, layer.clientHeight - (el.offsetHeight || 190) - 10);
  return { x: Math.round(clamp(rawX, 10, maxX)), y: Math.round(clamp(rawY, 10, maxY)) };
}

function renderDevices() {
  const boardEl = document.getElementById("ln-panel");
  if (boardEl) {
    boardEl.style.left = `${state.boardPos.x}px`;
    boardEl.style.top = `${state.boardPos.y}px`;
  }

  Object.entries(state.devices).forEach(([devId, dev]) => {
    const el = document.getElementById(`mod-${devId}`);
    if (el) {
      el.hidden = !dev.placed;
      if (dev.placed) {
        const pos = clampDevicePos(devId, dev.x, dev.y);
        dev.x = pos.x;
        dev.y = pos.y;
        el.style.left = `${dev.x}px`;
        el.style.top = `${dev.y}px`;
        el.style.zIndex = String(dev.z);
      }
    }
    const pal = document.getElementById(`palette-${devId}`);
    const st = document.querySelector(`[data-state-for="${devId}"]`);
    if (pal) pal.classList.toggle("is-placed", dev.placed);
    if (st) st.textContent = dev.placed ? "✓" : "+";
  });

  Object.entries(state.plugins).forEach(([key, plug]) => {
    const pal = document.getElementById(`palette-${key}`);
    const st = document.querySelector(`[data-state-for="${key}"]`);
    if (pal) pal.classList.toggle("is-placed", plug.placed);
    if (st) st.textContent = plug.placed ? "✓" : "+";
  });
}

function placeDevice(devId, x = null, y = null) {
  const dev = state.devices[devId];
  if (!dev) return;
  dev.placed = true;
  dev.z = ++state.topZ;
  if (x !== null) dev.x = x;
  if (y !== null) dev.y = y;
  renderDevices();
  evaluateCircuit();
  syncAllUI();
  if (devId === "scope") {
    window.requestAnimationFrame(() => {
      resizeScopeCanvas();
      drawScope();
      cableManager?.render();
    });
  }
}

function removeDevice(devId) {
  const dev = state.devices[devId];
  if (!dev) return;
  const socks = new Set(dev.sockets);
  state.wires = state.wires.filter((w) => !socks.has(w.from) && !socks.has(w.to));
  if (state.pendingSocket && socks.has(state.pendingSocket)) state.pendingSocket = null;
  dev.placed = false;
  if (devId === "scope") setRunning(false);
  evaluateCircuit();
  syncAllUI();
}

function clearWiresAndJumpers() {
  state.wires = [];
  state.jumpers.clear();
  state.freeJumpers = [];
  state.pendingSocket = null;
  evaluateCircuit();
  syncAllUI();
}

function clearBoard() {
  state.wires = [];
  state.jumpers.clear();
  state.freeJumpers = [];
  state.pendingSocket = null;
  state.selectedPlugin = null;
  Object.values(state.plugins).forEach((p) => {
    p.placed = false;
    p.onBoard = true;
  });
  Object.values(state.devices).forEach((d) => { d.placed = false; });
  state.vC1 = 0;
  state.vC2 = 0;
  state.vMaxObserved = 0;
  evaluateCircuit();
  resetTrace({ keepRunning: false });
}

// Physique temps réel & Oscilloscope HiDPI amélioré
function advancePhysics(dtReal) {
  if (!state.running || !Number.isFinite(dtReal) || dtReal <= 1e-6) return;
  const tauRef = getMinTau();
  const simDt = dtReal * state.speed;
  const maxStep = Math.min(0.008, tauRef / 240);
  const steps = Math.max(1, Math.min(120, Math.ceil(simDt / maxStep)));
  const h = simDt / steps;
  const recEvery = Math.max(1, Math.floor(steps / 6));

  for (let i = 0; i < steps; i += 1) {
    solveCircuitStep(h);
    state.simTime += h;
    if (i % recEvery === 0 || i === steps - 1) {
      state.samples.push({ t: state.simTime, u: state.scopeVoltage });
    }
  }

  if (state.samples.length > MAX_HISTORY_POINTS) {
    state.samples.splice(0, state.samples.length - MAX_HISTORY_POINTS);
    const oldest = state.samples[0].t;
    while (state.switchEvents.length > 1 && state.switchEvents[1].t < oldest) {
      state.switchEvents.shift();
    }
  }
}

function sampleVoltageAt(tQuery) {
  const pts = state.samples;
  if (pts.length === 0) return null;
  if (tQuery < pts[0].t - 1e-6 || tQuery > pts[pts.length - 1].t + 1e-6) return null;
  if (pts.length === 1) return pts[0].u;
  let lo = 0;
  let hi = pts.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (pts[mid].t <= tQuery) lo = mid;
    else hi = mid;
  }
  const p0 = pts[lo];
  const p1 = pts[hi];
  const dt = p1.t - p0.t;
  return dt <= 1e-9 ? p0.u : p0.u + (p1.u - p0.u) * clamp((tQuery - p0.t) / dt, 0, 1);
}

function getSwitchEventAt(tQuery) {
  let active = state.switchEvents[0];
  for (let i = 0; i < state.switchEvents.length; i += 1) {
    if (state.switchEvents[i].t <= tQuery + 1e-6) active = state.switchEvents[i];
    else break;
  }
  return active;
}

function getCursorReading() {
  const { tStart, tEnd } = getWindowBounds();
  const tCursor = tStart + state.cursorRatio * (tEnd - tStart);
  const uCursor = sampleVoltageAt(tCursor);
  const ev = getSwitchEventAt(tCursor);
  return {
    tCursor,
    uCursor,
    dtSinceSwitch: uCursor !== null ? Math.max(0, tCursor - ev.t) : null,
    segmentMode: ev.mode,
    segmentU0: ev.u0,
  };
}

function setSwitchMode(nextMode) {
  if (nextMode !== "charge" && nextMode !== "discharge") return;
  const changed = state.switchMode !== nextMode;
  state.switchMode = nextMode;
  if (changed) {
    evaluateCircuit();
    state.samples.push({ t: state.simTime, u: state.scopeVoltage });
    state.switchEvents.push({ t: state.simTime, mode: nextMode, u0: state.scopeVoltage });
  }
  syncAllUI();
}

function resetTrace({ keepRunning = false } = {}) {
  state.vC1 = 0;
  state.vC2 = 0;
  state.vMaxObserved = 0;
  evaluateCircuit();
  state.simTime = 0;
  state.samples = [{ t: 0, u: state.scopeVoltage }];
  state.switchEvents = [{ t: 0, mode: state.switchMode, u0: state.scopeVoltage }];
  if (!keepRunning) setRunning(false);
  syncAllUI();
}

function autoScaleScope() {
  const refV = Math.max(0.5, state.us, state.vMaxObserved);
  const bestV = VDIV_PRESETS.find((v) => refV <= v * 4.8) ?? VDIV_PRESETS[VDIV_PRESETS.length - 1];
  const tau = Math.max(0.05, getActiveTau());
  const bestS = SDIV_PRESETS.find((s) => s * DIVS_X >= tau * 5.5) ?? SDIV_PRESETS[SDIV_PRESETS.length - 1];
  state.vPerDiv = bestV;
  state.sPerDiv = bestS;
  syncAllUI();
}

function setRunning(shouldRun) {
  state.running = Boolean(shouldRun);
  if (state.running) engine.start();
  else engine.pause();
  updateRunButtons();
}

let scopeCanvas = null;
let scopeCtx = null;

function resizeScopeCanvas() {
  if (!scopeCanvas || !state.devices.scope.placed) return;
  const wrap = document.getElementById("scope-viewport");
  if (!wrap) return;
  const rect = wrap.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const tw = Math.round(rect.width * dpr);
  const th = Math.round(rect.height * dpr);
  if (scopeCanvas.width !== tw || scopeCanvas.height !== th) {
    scopeCanvas.width = tw;
    scopeCanvas.height = th;
  }
  if (scopeCtx) scopeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function drawScope() {
  if (!scopeCanvas || !scopeCtx || !state.devices.scope.placed) return;
  const wrap = document.getElementById("scope-viewport");
  if (!wrap || wrap.clientWidth === 0) return;
  resizeScopeCanvas();

  const w = wrap.clientWidth;
  const h = wrap.clientHeight;
  const padL = 40;
  const padR = 12;
  const padT = 12;
  const padB = 24;
  const plotW = Math.max(10, w - padL - padR);
  const plotH = Math.max(10, h - padT - padB);

  const { tStart, tEnd } = getWindowBounds();
  const tSpan = tEnd - tStart;
  const vMax = DIVS_Y * state.vPerDiv;
  const xOfT = (t) => padL + ((t - tStart) / tSpan) * plotW;
  const yOfV = (v) => padT + plotH - (v / vMax) * plotH;

  const ctx = scopeCtx;
  ctx.clearRect(0, 0, w, h);

  const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, w * 0.7);
  bg.addColorStop(0, "#102220");
  bg.addColorStop(1, "#081211");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Graticule principal
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(94, 234, 212, 0.14)";
  ctx.beginPath();
  for (let i = 0; i <= DIVS_X; i += 1) {
    const x = Math.round(padL + (i / DIVS_X) * plotW) + 0.5;
    ctx.moveTo(x, padT);
    ctx.lineTo(x, padT + plotH);
  }
  for (let j = 0; j <= DIVS_Y; j += 1) {
    const y = Math.round(padT + (j / DIVS_Y) * plotH) + 0.5;
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + plotW, y);
  }
  ctx.stroke();

  // Graduations fines sur les axes centraux (5 subdivisions/div façon oscilloscope de labo)
  const midX = Math.round(padL + plotW / 2) + 0.5;
  const midY = Math.round(padT + plotH / 2) + 0.5;
  ctx.strokeStyle = "rgba(94, 234, 212, 0.28)";
  ctx.beginPath();
  for (let i = 0; i <= DIVS_X * 5; i += 1) {
    const x = padL + (i / (DIVS_X * 5)) * plotW;
    ctx.moveTo(x, midY - 2.5);
    ctx.lineTo(x, midY + 2.5);
  }
  for (let j = 0; j <= DIVS_Y * 5; j += 1) {
    const y = padT + (j / (DIVS_Y * 5)) * plotH;
    ctx.moveTo(midX - 2.5, y);
    ctx.lineTo(midX + 2.5, y);
  }
  ctx.stroke();

  ctx.strokeStyle = "rgba(94, 234, 212, 0.36)";
  ctx.strokeRect(padL + 0.5, padT + 0.5, plotW - 1, plotH - 1);

  ctx.fillStyle = "rgba(186, 230, 224, 0.72)";
  ctx.font = '500 9.5px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (let j = 0; j <= DIVS_Y; j += 1) {
    const v = j * state.vPerDiv;
    ctx.fillText(v % 1 === 0 ? `${v.toFixed(0)}V` : `${fmt(v, 1)}V`, padL - 5, yOfV(v));
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  for (let i = 0; i <= DIVS_X; i += 2) {
    const t = tStart + (i / DIVS_X) * tSpan;
    const dec = state.sPerDiv < 1 ? 1 : 0;
    ctx.fillText(`${fmt(t, dec)}s`, padL + (i / DIVS_X) * plotW, padT + plotH + 5);
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(padL, padT, plotW, plotH);
  ctx.clip();

  // Badge discret CH1 couplage + impédance d'entrée sur le CRT
  ctx.fillStyle = state.scopeCoupling === "gnd" ? "rgba(251, 191, 36, 0.85)" : "rgba(94, 234, 212, 0.75)";
  ctx.font = '600 9px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText(`CH1 ${state.scopeCoupling.toUpperCase()} · Zin ${state.scopeZinMOhm} MΩ`, padL + 5, padT + 4);

  const reading = getCursorReading();

  if (state.showGuides) {
    if (state.us <= vMax && state.psuOn) {
      const yUs = yOfV(state.us);
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = "rgba(203, 213, 225, 0.32)";
      ctx.beginPath();
      ctx.moveTo(padL, yUs);
      ctx.lineTo(padL + plotW, yUs);
      ctx.stroke();
      ctx.fillStyle = "rgba(226, 232, 240, 0.72)";
      ctx.textAlign = "right";
      ctx.textBaseline = "bottom";
      ctx.fillText(`Us=${fmt(state.us, 1)}V`, padL + plotW - 5, yUs - 2);
      ctx.restore();
    }

    const refMode = reading.uCursor !== null ? reading.segmentMode : state.switchMode;
    const refU0 = reading.uCursor !== null ? reading.segmentU0 : state.switchEvents[state.switchEvents.length - 1].u0;
    const targetV = refMode === "charge" ? refU0 + EXP_CHARGE_TAU * (state.us - refU0) : refU0 * EXP_DISCHARGE_TAU;
    const lbl = refMode === "charge" ? `63,2% (${fmt(targetV, 2)}V)` : `36,8% (${fmt(targetV, 2)}V)`;
    if (targetV >= 0 && targetV <= vMax && state.psuOn) {
      const yRef = yOfV(targetV);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "rgba(251, 191, 36, 0.48)";
      ctx.beginPath();
      ctx.moveTo(padL, yRef);
      ctx.lineTo(padL + plotW, yRef);
      ctx.stroke();
      ctx.fillStyle = "#fcd34d";
      ctx.textAlign = "left";
      ctx.textBaseline = "bottom";
      ctx.fillText(lbl, padL + 5, yRef - 2);
      ctx.restore();
    }
  }

  state.switchEvents.forEach((ev, idx) => {
    if (idx === 0 && ev.t === 0) return;
    if (ev.t < tStart || ev.t > tEnd) return;
    const xEv = xOfT(ev.t);
    ctx.save();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.45)";
    ctx.beginPath();
    ctx.moveTo(xEv, padT);
    ctx.lineTo(xEv, padT + plotH);
    ctx.stroke();
    ctx.fillStyle = "#fcd34d";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(ev.mode === "charge" ? "t₀ Chg" : "t₀ Déch", xEv + 4, padT + 16);
    ctx.restore();
  });

  const pts = state.samples;
  if (pts.length > 1) {
    const trace = () => {
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < pts.length; i += 1) {
        const pt = pts[i];
        if (pt.t < tStart - 0.5) continue;
        const x = xOfT(pt.t);
        const y = yOfV(pt.u);
        if (!started) { ctx.moveTo(x, y); started = true; }
        else ctx.lineTo(x, y);
        if (pt.t > tEnd + 0.5) break;
      }
      ctx.stroke();
    };
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(45, 212, 191, 0.25)";
    ctx.lineWidth = 5;
    trace();
    ctx.strokeStyle = "#2dd4bf";
    ctx.lineWidth = 2;
    trace();
  }

  const headX = xOfT(state.simTime);
  const headY = yOfV(state.scopeVoltage);
  if (headX >= padL - 4 && headX <= padL + plotW + 4) {
    ctx.fillStyle = "#99f6e4";
    ctx.beginPath();
    ctx.arc(headX, headY, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  if (state.dualCursors) {
    const xT1 = padL + state.cursorT1 * plotW;
    const xT2 = padL + state.cursorT2 * plotW;
    const yU1 = clamp(yOfV(state.cursorU1), padT, padT + plotH);
    const yU2 = clamp(yOfV(state.cursorU2), padT, padT + plotH);

    // Zone ombrée entre T1 et T2
    ctx.save();
    ctx.fillStyle = "rgba(56, 189, 248, 0.06)";
    ctx.fillRect(Math.min(xT1, xT2), padT, Math.abs(xT2 - xT1), plotH);
    ctx.restore();

    const drawVLine = (x, col, tag) => {
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.35;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(x - 10, padT + 2, 20, 13, 3);
      ctx.fill();
      ctx.fillStyle = "#091211";
      ctx.font = '700 8.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(tag, x, padT + 8.5);
      ctx.restore();
    };

    const drawHLine = (y, col, tag) => {
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.25;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(padL + 2, y - 6.5, 20, 13, 3);
      ctx.fill();
      ctx.fillStyle = "#091211";
      ctx.font = '700 8.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(tag, padL + 12, y + 0.5);
      ctx.restore();
    };

    drawHLine(yU1, "#4ade80", "U1");
    drawHLine(yU2, "#fb7185", "U2");
    drawVLine(xT1, "#38bdf8", "T1");
    drawVLine(xT2, "#fbbf24", "T2");

    // Points d'intersection sur la courbe en T1 et T2
    const t1Val = tStart + state.cursorT1 * (tEnd - tStart);
    const t2Val = tStart + state.cursorT2 * (tEnd - tStart);
    const dtVal = Math.abs(t2Val - t1Val);
    const duVal = state.cursorU2 - state.cursorU1;
    const pctUs = state.us > 0.05 ? Math.round((Math.abs(duVal) / state.us) * 100) : 0;

    [
      { x: xT1, u: sampleVoltageAt(t1Val), col: "#38bdf8" },
      { x: xT2, u: sampleVoltageAt(t2Val), col: "#fbbf24" },
    ].forEach(({ x, u, col }) => {
      if (u === null) return;
      const py = yOfV(u);
      ctx.fillStyle = "#0a1514";
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, py, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Bandeau LCD curseurs en haut à droite de l'écran CRT
    const hudTxt = `Δt=${fmt(dtVal, 2)}s · ΔU=${fmt(duVal, 2)}V (${pctUs}%)`;
    ctx.font = '600 9.5px "JetBrains Mono", ui-monospace, monospace';
    const hw = ctx.measureText(hudTxt).width + 14;
    const hx = padL + plotW - hw - 4;
    const hy = padT + 4;
    ctx.fillStyle = "rgba(10, 21, 20, 0.92)";
    ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(hx, hy, hw, 18, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#e0f2fe";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(hudTxt, hx + 7, hy + 9.5);
  } else {
    const cursorX = padL + state.cursorRatio * plotW;
    ctx.save();
    ctx.strokeStyle = "#fb7185";
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(cursorX, padT);
    ctx.lineTo(cursorX, padT + plotH);
    ctx.stroke();
    ctx.restore();

    if (reading.uCursor !== null) {
      const cursorY = yOfV(reading.uCursor);
      ctx.save();
      ctx.strokeStyle = "rgba(251, 113, 133, 0.38)";
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(padL, cursorY);
      ctx.lineTo(cursorX, cursorY);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = "#0a1514";
      ctx.strokeStyle = "#fb7185";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cursorX, cursorY, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const pillText = `Δt = ${fmt(reading.dtSinceSwitch, 2)} s · ${fmt(reading.uCursor, 2)} V`;
      ctx.font = '600 10px "JetBrains Mono", ui-monospace, monospace';
      const pillW = ctx.measureText(pillText).width + 12;
      const pillH = 20;
      let pillX = cursorX + 8;
      if (pillX + pillW > padL + plotW - 4) pillX = cursorX - pillW - 8;
      let pillY = cursorY - pillH - 7;
      if (pillY < padT + 4) pillY = cursorY + 9;

      ctx.fillStyle = "rgba(14, 22, 25, 0.94)";
      ctx.strokeStyle = "rgba(251, 113, 133, 0.7)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 9);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffe4e6";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(pillText, pillX + 6, pillY + pillH / 2 + 0.5);
    }
  }

  ctx.restore();
}

// Schéma IEC en direct sous la platine
function updateLiveSchematic() {
  const svgEl = document.getElementById("live-schematic-svg");
  const statusEl = document.getElementById("live-schematic-status");
  if (!svgEl) return;

  const items = [];
  const iAbs = Math.abs(state.resCurrentA);

  if (state.devices.psu.placed) {
    items.push({
      kind: "source",
      label: "Alim DC",
      valueText: state.psuOn ? `${fmt(state.us, 1)} V` : "OFF",
      detail: state.psuOn ? "ON" : "Arrêt",
      currentA: state.switchMode === "charge" && state.psuOn ? iAbs : 0,
      active: state.psuOn,
    });
  }
  if (state.plugins.switch.placed) {
    const isChg = state.switchMode === "charge";
    items.push({
      kind: "switch",
      label: "Inverseur",
      valueText: isChg ? "Pos 1 (Chg)" : "Pos 2 (Déch)",
      active: isChg,
      currentA: iAbs,
    });
  }
  if (state.plugins.resistor.placed) {
    items.push({
      kind: "resistor",
      label: "R",
      valueText: formatRTag(state.rKOhm, state.rUnit),
      detail: iAbs > 1e-7 ? formatMicroCurrent(state.resCurrentA) : "",
      currentA: state.resCurrentA,
    });
  }
  if (state.plugins.c1.placed) {
    items.push({
      kind: "capacitor",
      label: "C1",
      valueText: formatCapTag(state.c1uF, state.c1Unit),
      detail: `uC = ${fmt(state.vC1, 2)} V`,
      voltageV: state.vC1,
      currentA: iAbs,
    });
  }
  if (state.plugins.c2.placed) {
    items.push({
      kind: "capacitor",
      label: "C2",
      valueText: formatCapTag(state.c2uF, state.c2Unit),
      detail: `uC = ${fmt(state.vC2, 2)} V`,
      voltageV: state.vC2,
      currentA: iAbs,
    });
  }
  if (state.devices.scope.placed) {
    items.push({
      kind: "scope",
      label: "DSO",
      valueText: `${fmt(state.scopeVoltage, 2)} V (${state.scopeZinMOhm}M)`,
    });
  }

  let summaryText = "";
  if (items.length > 0 && !state.shortCircuit) {
    if (iAbs > 5e-7) {
      summaryText = `${state.switchMode === "charge" ? "Charge" : "Décharge"} · i = ${formatMicroCurrent(iAbs)}`;
    } else {
      summaryText = state.switchMode === "charge" ? "Régime permanent / en attente" : "Condensateur déchargé";
    }
  }

  renderLiveSchematic(svgEl, statusEl, {
    items,
    shortCircuit: state.shortCircuit,
    summaryText,
  });
}

// Mises à jour temps réel & UI
function updateRunButtons() {
  const runBtn = document.getElementById("scope-run-btn");
  const runLabel = document.getElementById("scope-run-label");
  const badge = document.getElementById("osc-state-badge");
  if (runBtn) runBtn.setAttribute("aria-pressed", String(state.running));
  if (runLabel) runLabel.textContent = state.running ? "STOP" : "RUN";
  if (badge) {
    badge.textContent = state.running ? "RUN" : "STOP";
    badge.classList.toggle("is-running", state.running);
  }
}

function updateLiveReadouts() {
  [
    { key: "c1", v: state.vC1 },
    { key: "c2", v: state.vC2 },
  ].forEach(({ key, v }) => {
    const p = state.plugins[key];
    const fillEl = document.getElementById(`elo-cap-fill-${key}`);
    const voltEl = document.getElementById(`elo-cap-volt-${key}`);
    if (fillEl && p) {
      const ratio = state.us > 0 ? clamp(Math.abs(v) / state.us, 0, 1) : 0;
      if (p.orientation === "v") {
        const h = ratio * 52;
        fillEl.setAttribute("y", (87 - h).toFixed(1));
        fillEl.setAttribute("height", h.toFixed(1));
      } else {
        fillEl.setAttribute("width", (ratio * 60).toFixed(1));
      }
    }
    if (voltEl) voltEl.textContent = `${fmt(v, 2)} V`;
  });

  const liveV = document.getElementById("osc-live-v");
  if (liveV) liveV.textContent = `${fmt(state.scopeVoltage, 2)} V`;

  const vmaxEl = document.getElementById("osc-vmax");
  if (vmaxEl) vmaxEl.textContent = `${fmt(state.vMaxObserved, 2)} V`;

  const reading = getCursorReading();
  const curDt = document.getElementById("osc-cur-dt");
  const curU = document.getElementById("osc-cur-u");
  if (state.dualCursors) {
    const { tStart, tEnd } = getWindowBounds();
    const dtVal = Math.abs(state.cursorT2 - state.cursorT1) * (tEnd - tStart);
    const duVal = state.cursorU2 - state.cursorU1;
    if (curDt) curDt.textContent = `${fmt(dtVal, 2)} s`;
    if (curU) curU.textContent = `${fmt(duVal, 2)} V`;
  } else {
    if (curDt) curDt.textContent = reading.dtSinceSwitch !== null ? `${fmt(reading.dtSinceSwitch, 2)} s` : "—";
    if (curU) curU.textContent = reading.uCursor !== null ? `${fmt(reading.uCursor, 2)} V` : "—";
  }
}

function updateKnobsVisual() {
  const vIdx = VDIV_PRESETS.indexOf(state.vPerDiv);
  const vAngle = -105 + (vIdx / Math.max(1, VDIV_PRESETS.length - 1)) * 210;
  document.getElementById("knob-vdiv-cap")?.style.setProperty("transform", `rotate(${vAngle.toFixed(0)}deg)`);

  const sIdx = SDIV_PRESETS.indexOf(state.sPerDiv);
  const sAngle = -125 + (sIdx / Math.max(1, SDIV_PRESETS.length - 1)) * 250;
  document.getElementById("knob-sdiv-cap")?.style.setProperty("transform", `rotate(${sAngle.toFixed(0)}deg)`);
}

function syncAllUI() {
  const el = (id) => document.getElementById(id);

  // Alimentation DC-300 partagée
  syncSharedPsuUI({
    us: state.us,
    psuOn: state.psuOn,
    shortCircuit: state.shortCircuit,
    min: 0,
    max: 12,
  });

  // Valeurs & unités inline dans la palette
  if (el("unit-r")) el("unit-r").value = state.rUnit;
  if (el("input-r-number") && document.activeElement !== el("input-r-number")) {
    const valR = state.rUnit === "ohm" ? Math.round(state.rKOhm * 1000) : Number(state.rKOhm.toFixed(3));
    el("input-r-number").value = String(valR);
  }
  [
    { key: "c1", uF: state.c1uF, unit: state.c1Unit },
    { key: "c2", uF: state.c2uF, unit: state.c2Unit },
  ].forEach(({ key, uF, unit }) => {
    if (el(`unit-${key}`)) el(`unit-${key}`).value = unit;
    const inp = el(`input-${key}`);
    if (inp && document.activeElement !== inp) {
      const disp = unit === "nF" ? Number((uF * 1000).toFixed(2)) : unit === "mF" ? Number((uF / 1000).toFixed(4)) : Number(uF.toFixed(2));
      inp.value = String(disp);
    }
  });

  // Oscilloscope HUD
  if (el("osc-hud-scales")) {
    el("osc-hud-scales").textContent = `CH1: ${fmt(state.vPerDiv, state.vPerDiv < 1 ? 1 : 0)} V/div · TIME: ${fmt(state.sPerDiv, state.sPerDiv < 1 ? 1 : 0)} s/div · ${state.scopeZinMOhm} MΩ`;
  }
  if (el("osc-probe-status")) {
    el("osc-probe-status").textContent = state.probeStatus.label;
    el("osc-probe-status").classList.toggle("is-ok", state.probeStatus.connected);
  }
  document.querySelectorAll("[data-vdiv]").forEach((b) => b.classList.toggle("is-selected", Number(b.dataset.vdiv) === state.vPerDiv));
  document.querySelectorAll("[data-sdiv]").forEach((b) => b.classList.toggle("is-selected", Number(b.dataset.sdiv) === state.sPerDiv));
  document.querySelectorAll("[data-speed]").forEach((b) => b.classList.toggle("is-selected", Number(b.dataset.speed) === state.speed));
  document.querySelectorAll("[data-coupling]").forEach((b) => b.classList.toggle("is-selected", b.dataset.coupling === state.scopeCoupling));
  document.querySelectorAll("[data-zin]").forEach((b) => b.classList.toggle("is-selected", Number(b.dataset.zin) === state.scopeZinMOhm));
  updateKnobsVisual();

  // Indicateur discret en barre supérieure
  const pill = el("bench-status-pill");
  const txt = el("bench-status-text");
  if (pill && txt) {
    if (state.shortCircuit) {
      pill.hidden = false;
      pill.classList.add("is-fault");
      txt.textContent = "Court-circuit entre +Us et 0V ! Retirez un jumper ou coupez l'alimentation.";
    } else if (state.pendingSocket) {
      pill.hidden = false;
      pill.classList.remove("is-fault");
      txt.textContent = `Cordon depuis ${formatSocketName(state.pendingSocket)} — cliquez une autre borne (Échap pour annuler).`;
    } else {
      pill.hidden = true;
      pill.classList.remove("is-fault");
      txt.textContent = "";
    }
  }

  const slider = el("cursor-slider");
  if (slider) slider.value = String(Math.round(state.cursorRatio * 1000));

  renderDevices();
  renderJumpers();
  renderPlugins();
  updateRunButtons();
  updateLiveReadouts();
  cableManager?.render();
  drawScope();
  updateLiveSchematic();
}

// Liaisons d'événements
function bindScopePointer() {
  const wrap = document.getElementById("scope-viewport");
  if (!wrap) return;
  let dragTarget = null; // "single" | "T1" | "T2" | "U1" | "U2"
  const padL = 40;
  const padR = 12;
  const padT = 14;
  const padB = 26;

  const pickCursor = (clientX, clientY) => {
    const rect = wrap.getBoundingClientRect();
    const plotW = Math.max(10, rect.width - padL - padR);
    const plotH = Math.max(10, rect.height - padT - padB);
    const lx = clientX - rect.left;
    const ly = clientY - rect.top;
    if (!state.dualCursors) return "single";

    const vMax = state.vPerDiv * DIVS_Y;
    const yOfV = (v) => padT + plotH - clamp(v / Math.max(0.01, vMax), 0, 1) * plotH;
    const candidates = [
      { id: "T1", d: Math.abs(lx - (padL + state.cursorT1 * plotW)) },
      { id: "T2", d: Math.abs(lx - (padL + state.cursorT2 * plotW)) },
      { id: "U1", d: Math.abs(ly - yOfV(state.cursorU1)) },
      { id: "U2", d: Math.abs(ly - yOfV(state.cursorU2)) },
    ].sort((a, b) => a.d - b.d);
    return candidates[0].d <= 18 ? candidates[0].id : "T2";
  };

  const update = (clientX, clientY) => {
    const rect = wrap.getBoundingClientRect();
    const plotW = Math.max(10, rect.width - padL - padR);
    const plotH = Math.max(10, rect.height - padT - padB);
    const ratioX = clamp((clientX - rect.left - padL) / plotW, 0, 1);
    const ratioY = clamp(1 - (clientY - rect.top - padT) / plotH, 0, 1);
    const vVal = ratioY * state.vPerDiv * DIVS_Y;

    if (dragTarget === "T1") {
      state.cursorT1 = ratioX;
    } else if (dragTarget === "T2") {
      state.cursorT2 = ratioX;
      state.cursorRatio = ratioX;
    } else if (dragTarget === "U1") {
      state.cursorU1 = vVal;
    } else if (dragTarget === "U2") {
      state.cursorU2 = vVal;
    } else {
      state.cursorRatio = ratioX;
    }

    const s = document.getElementById("cursor-slider");
    if (s) s.value = String(Math.round((state.dualCursors ? state.cursorT2 : state.cursorRatio) * 1000));
    updateLiveReadouts();
    drawScope();
  };

  wrap.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    dragTarget = pickCursor(e.clientX, e.clientY);
    wrap.setPointerCapture(e.pointerId);
    update(e.clientX, e.clientY);
  });
  wrap.addEventListener("pointermove", (e) => { if (dragTarget) update(e.clientX, e.clientY); });
  const end = () => { dragTarget = null; };
  wrap.addEventListener("pointerup", end);
  wrap.addEventListener("pointercancel", end);
}

function bindPaletteAndDeviceDrag() {
  const bench = document.getElementById("workbench");
  const layer = document.getElementById("platine-modules-layer");
  const ghost = document.getElementById("drag-ghost");
  if (!bench || !layer) return;

  document.querySelectorAll("[data-palette]").forEach((card) => {
    card.addEventListener("pointerdown", (e) => {
      if (e.target.closest("input, select")) return;

      const kind = card.dataset.palette;

      if (kind === "jumper" || state.plugins[kind]) {
        if (kind !== "jumper" && state.plugins[kind].placed) return;
        startPluginDrag(kind, e);
        return;
      }

      const dev = state.devices[kind];
      if (!dev || dev.placed) return;

      e.preventDefault();
      const sx = e.clientX;
      const sy = e.clientY;
      let moved = false;

      const overBench = (cx, cy) => {
        const r = bench.getBoundingClientRect();
        return cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom;
      };

      const onMove = (ev) => {
        if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 5) {
          moved = true;
          if (ghost) {
            ghost.textContent = dev.label;
            ghost.hidden = false;
          }
        }
        if (moved && ghost) {
          ghost.style.left = `${ev.clientX}px`;
          ghost.style.top = `${ev.clientY}px`;
        }
      };

      const onUp = (ev) => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        if (ghost) ghost.hidden = true;

        if (!moved) {
          placeDevice(kind);
        } else if (overBench(ev.clientX, ev.clientY)) {
          const lRect = layer.getBoundingClientRect();
          const estW = kind === "scope" ? 626 : 244;
          const estH = kind === "scope" ? 410 : 225;
          placeDevice(kind, ev.clientX - lRect.left - estW / 2, ev.clientY - lRect.top - estH / 2);
        }
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    });
  });

  document.querySelectorAll(".hw-device[data-module]").forEach((devEl) => {
    devEl.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, input, label, select, textarea, .jack, #scope-viewport")) return;
      const devId = devEl.dataset.module;
      const dev = state.devices[devId];
      if (!dev || !dev.placed) return;

      e.preventDefault();
      dev.z = ++state.topZ;
      devEl.style.zIndex = String(dev.z);
      devEl.classList.add("is-dragging");

      const lRect = layer.getBoundingClientRect();
      const ox = e.clientX - lRect.left - dev.x;
      const oy = e.clientY - lRect.top - dev.y;

      const onMove = (ev) => {
        const cur = layer.getBoundingClientRect();
        const pos = clampDevicePos(devId, ev.clientX - cur.left - ox, ev.clientY - cur.top - oy);
        dev.x = pos.x;
        dev.y = pos.y;
        devEl.style.left = `${dev.x}px`;
        devEl.style.top = `${dev.y}px`;
        cableManager?.render();
      };

      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        devEl.classList.remove("is-dragging");
        cableManager?.render();
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    });
  });

  const boardEl = document.getElementById("ln-panel");
  const boardHandle = document.getElementById("ln-panel-handle");
  if (boardEl && boardHandle) {
    boardHandle.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      const lRect = layer.getBoundingClientRect();
      const ox = e.clientX - lRect.left - state.boardPos.x;
      const oy = e.clientY - lRect.top - state.boardPos.y;

      const onMove = (ev) => {
        const cur = layer.getBoundingClientRect();
        const maxX = Math.max(10, layer.clientWidth - boardEl.offsetWidth - 10);
        const maxY = Math.max(10, layer.clientHeight - boardEl.offsetHeight - 10);
        state.boardPos.x = Math.round(clamp(ev.clientX - cur.left - ox, 10, maxX));
        state.boardPos.y = Math.round(clamp(ev.clientY - cur.top - oy, 10, maxY));
        boardEl.style.left = `${state.boardPos.x}px`;
        boardEl.style.top = `${state.boardPos.y}px`;
        cableManager?.render();
      };

      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        cableManager?.render();
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    });
  }

  document.querySelectorAll("[data-remove-device]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      removeDevice(btn.dataset.removeDevice);
    });
  });

  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(() => {
      renderDevices();
      cableManager?.render();
      resizeScopeCanvas();
      drawScope();
    }).observe(bench);
  }
}

function bindEvents() {
  const el = (id) => document.getElementById(id);

  // Raccourci clavier R / Ctrl+R pour pivoter R, C1 ou C2
  window.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.key === "r" || e.key === "R") {
      const rotKeys = ["resistor", "c1", "c2"];
      const placedRot = rotKeys.filter((k) => state.plugins[k].placed);
      const target =
        (state.activeDrag && rotKeys.includes(state.activeDrag.kind) ? state.activeDrag.kind : null) ||
        (rotKeys.includes(state.hoveredPlugin) ? state.hoveredPlugin : null) ||
        (rotKeys.includes(state.selectedPlugin) ? state.selectedPlugin : null) ||
        (placedRot.length === 1 ? placedRot[0] : null);
      if (!target) return;
      e.preventDefault();
      if (state.activeDrag && state.activeDrag.kind === target) {
        state.activeDrag.preferOrient = state.activeDrag.preferOrient === "h" ? "v" : "h";
        state.activeDrag.strictOrient = true;
        state.activeDrag.refreshPreview();
      } else {
        rotatePlugin(target);
      }
    }
  });

  // Alimentation DC-300 partagée
  const onUs = (val) => {
    state.us = Math.round(clamp(Number(val) || 0, 0, 12) * 10) / 10;
    evaluateCircuit();
    syncAllUI();
  };
  el("input-us-range")?.addEventListener("input", (e) => onUs(e.target.value));
  el("input-us-number")?.addEventListener("change", (e) => onUs(e.target.value));
  document.querySelectorAll("[data-us-preset]").forEach((b) => b.addEventListener("click", () => onUs(b.dataset.usPreset)));
  el("psu-power-btn")?.addEventListener("click", () => {
    state.psuOn = !state.psuOn;
    evaluateCircuit();
    syncAllUI();
  });

  // Résistance R + choix d'unité Ω / kΩ
  el("input-r-number")?.addEventListener("change", (e) => {
    const raw = Number(e.target.value);
    if (!Number.isFinite(raw) || raw <= 0) return;
    const kOhm = state.rUnit === "ohm" ? raw / 1000 : raw;
    state.rKOhm = clamp(kOhm, 0.01, 1000);
    evaluateCircuit();
    syncAllUI();
  });
  el("unit-r")?.addEventListener("change", (e) => {
    state.rUnit = e.target.value;
    syncAllUI();
  });

  // Condensateurs C1 & C2 + choix d'unité nF / µF / mF
  const bindCap = (key) => {
    el(`input-${key}`)?.addEventListener("change", (e) => {
      const raw = Number(e.target.value);
      if (!Number.isFinite(raw) || raw <= 0) return;
      const unit = key === "c1" ? state.c1Unit : state.c2Unit;
      const uF = unit === "nF" ? raw / 1000 : unit === "mF" ? raw * 1000 : raw;
      const clamped = clamp(uF, 0.001, 50000);
      if (key === "c1") state.c1uF = clamped;
      else state.c2uF = clamped;
      evaluateCircuit();
      syncAllUI();
    });
    el(`unit-${key}`)?.addEventListener("change", (e) => {
      if (key === "c1") state.c1Unit = e.target.value;
      else state.c2Unit = e.target.value;
      syncAllUI();
    });
  };
  bindCap("c1");
  bindCap("c2");

  el("btn-clear-wires")?.addEventListener("click", clearWiresAndJumpers);
  el("btn-clear-board")?.addEventListener("click", clearBoard);

  // Oscilloscope DSO-200 amélioré
  el("scope-run-btn")?.addEventListener("click", () => setRunning(!state.running));
  el("scope-auto-btn")?.addEventListener("click", autoScaleScope);
  el("scope-reset-btn")?.addEventListener("click", () => resetTrace({ keepRunning: state.running }));
  document.querySelectorAll("[data-speed]").forEach((b) => b.addEventListener("click", () => {
    state.speed = Number(b.dataset.speed) || 1;
    syncAllUI();
  }));
  document.querySelectorAll("[data-coupling]").forEach((b) => b.addEventListener("click", () => {
    state.scopeCoupling = b.dataset.coupling === "gnd" ? "gnd" : "dc";
    evaluateCircuit();
    syncAllUI();
  }));
  document.querySelectorAll("[data-zin]").forEach((b) => b.addEventListener("click", () => {
    state.scopeZinMOhm = Number(b.dataset.zin) === 1 ? 1 : 10;
    evaluateCircuit();
    syncAllUI();
  }));
  el("scope-guides-toggle")?.addEventListener("change", (e) => {
    state.showGuides = e.target.checked;
    drawScope();
  });

  el("knob-vdiv")?.addEventListener("click", () => {
    state.vPerDiv = VDIV_PRESETS[(VDIV_PRESETS.indexOf(state.vPerDiv) + 1) % VDIV_PRESETS.length];
    syncAllUI();
  });
  el("knob-sdiv")?.addEventListener("click", () => {
    state.sPerDiv = SDIV_PRESETS[(SDIV_PRESETS.indexOf(state.sPerDiv) + 1) % SDIV_PRESETS.length];
    syncAllUI();
  });
  document.querySelectorAll("[data-vdiv]").forEach((b) => b.addEventListener("click", () => {
    state.vPerDiv = Number(b.dataset.vdiv) || 1;
    syncAllUI();
  }));
  document.querySelectorAll("[data-sdiv]").forEach((b) => b.addEventListener("click", () => {
    state.sPerDiv = Number(b.dataset.sdiv) || 1;
    syncAllUI();
  }));

  el("cursor-dual-btn")?.addEventListener("click", (e) => {
    state.dualCursors = !state.dualCursors;
    e.currentTarget.classList.toggle("is-selected", state.dualCursors);
    updateLiveReadouts();
    drawScope();
  });

  el("cursor-tau-btn")?.addEventListener("click", () => {
    state.dualCursors = true;
    el("cursor-dual-btn")?.classList.add("is-selected");
    const { tStart, tEnd } = getWindowBounds();
    const span = Math.max(0.01, tEnd - tStart);
    const tau = Math.max(0.05, getActiveTau());
    const ev = state.switchEvents[state.switchEvents.length - 1] || { t: tStart, mode: state.switchMode, u0: 0 };
    const t1 = clamp(ev.t, tStart, tEnd - 0.05 * span);
    const t2 = clamp(t1 + tau, tStart, tEnd);
    state.cursorT1 = clamp((t1 - tStart) / span, 0.02, 0.96);
    state.cursorT2 = clamp((t2 - tStart) / span, 0.04, 0.98);
    state.cursorRatio = state.cursorT2;
    const u1 = sampleVoltageAt(t1);
    const u2 = sampleVoltageAt(t2);
    const hasCurveDelta = Number.isFinite(u1) && Number.isFinite(u2) && Math.abs(u2 - u1) > 0.05;
    state.cursorU1 = hasCurveDelta ? u1 : (ev.mode === "charge" ? 0 : state.us);
    state.cursorU2 = hasCurveDelta ? u2 : (ev.mode === "charge" ? state.us * 0.632 : state.us * 0.368);
    const s = el("cursor-slider");
    if (s) s.value = String(Math.round(state.cursorT2 * 1000));
    updateLiveReadouts();
    drawScope();
  });

  el("cursor-slider")?.addEventListener("input", (e) => {
    const r = clamp(Number(e.target.value) / 1000, 0, 1);
    if (state.dualCursors) state.cursorT2 = r;
    state.cursorRatio = r;
    updateLiveReadouts();
    drawScope();
  });
  const nudge = (d) => {
    const next = clamp((state.dualCursors ? state.cursorT2 : state.cursorRatio) + d, 0, 1);
    if (state.dualCursors) state.cursorT2 = next;
    state.cursorRatio = next;
    const s = el("cursor-slider");
    if (s) s.value = String(Math.round(next * 1000));
    updateLiveReadouts();
    drawScope();
  };
  el("cursor-nudge-left")?.addEventListener("click", () => nudge(-0.005));
  el("cursor-nudge-right")?.addEventListener("click", () => nudge(0.005));

  bindScopePointer();
  bindPaletteAndDeviceDrag();
}

function initLab06() {
  scopeCanvas = document.getElementById("scope-canvas");
  scopeCtx = scopeCanvas ? scopeCanvas.getContext("2d") : null;

  // Monter la même Alimentation DC-300 partagée que Labos 04 & 05
  renderSharedPsuInto(document.getElementById("mod-psu"), {
    min: 0,
    max: 12,
    step: 0.5,
    defaultUs: 3,
    presets: [1, 3, 5, 10],
  });

  cableManager = createCableManager({
    workbenchEl: document.getElementById("workbench"),
    layerEl: document.getElementById("platine-modules-layer"),
    svgEl: document.getElementById("wires-svg"),
    shadowGroupEl: document.getElementById("wires-shadow-group"),
    wiresGroupEl: document.getElementById("wires-group"),
    previewPathEl: document.getElementById("wire-preview"),
    getWires: () => state.wires,
    getPendingSocket: () => state.pendingSocket,
    setPendingSocket: (s) => { state.pendingSocket = s; },
    onAddWire: addWire,
    onRemoveWire: removeWire,
    onSyncUI: syncAllUI,
    customVerticalChannel: true,
  });

  buildStaticPatchPanel();

  engine.registerManip("platine", {
    label: "Platine RC",
    step: (dt) => {
      advancePhysics(dt);
      updateLiveReadouts();
      drawScope();
      const now = performance.now();
      if (now - lastSchematicTick > 160) {
        lastSchematicTick = now;
        updateLiveSchematic();
      }
    },
  });
  engine.selectManip("platine");

  bindEvents();
  evaluateCircuit();
  syncAllUI();

  initAdminMode({
    labId: "lab06",
    labTitle: "Circuit RC · Charge & Décharge",
    labSubtitle: "Observation à l'oscilloscope MP720781 de la réponse transitoire u_C(t) et mesure de la constante de temps τ = R·C.",
    presets: [
      {
        id: "lab06-rc-simple",
        badge: "Transitoire τ = 1 s",
        badgeTone: "ok",
        title: "Circuit RC simple (100 kΩ · 10 µF · τ = 1,0 s)",
        desc: "Inverseur AOIP + résistance 100 kΩ + condensateur C1 (10 µF) sous 5 V, sonde oscilloscope CH1/COM aux bornes de C1 avec charge lancée automatiquement.",
        tags: ["R = 100 kΩ", "C1 = 10 µF", "τ = 1,0 s", "Oscillo CH1 (1 V/div · 1 s/div)"],
        steps: [
          "Observez la courbe exponentielle u_C(t) grimper sur l'oscilloscope jusqu'à 5,0 V (régime permanent atteint à ~5τ = 5 s).",
          "Basculez l'inverseur sur Décharge pour observer la décroissance vers 0 V.",
          "Activez les curseurs T1/T2 et U1/U2 pour vérifier u_C(τ) = 63 % × 5 V ≈ 3,16 V.",
        ],
        expected: "La courbe atteint 3,16 V après 1 division horizontale (τ = 1,0 s) puis se stabilise à 5,0 V.",
        apply: () => {
          clearBoard();
          state.us = 5.0;
          state.psuOn = true;
          state.rKOhm = 100;
          state.rOhms = 100000;
          state.c1uF = 10;
          state.vPerDiv = 1;
          state.sPerDiv = 1;
          Object.assign(state.plugins.switch, { placed: true, onBoard: true, r: 1, c: 2 });
          Object.assign(state.plugins.resistor, { placed: true, onBoard: true, r1: 2, c1: 4, r2: 2, c2: 7, orientation: "h" });
          Object.assign(state.plugins.c1, { placed: true, onBoard: true, r1: 2, c1: 7, r2: 5, c2: 7, orientation: "v" });
          state.devices.psu.placed = true;
          state.devices.scope.placed = true;
          renderDevices();
          renderPlugins();
          addWire("psu-pos", "n-1-2");
          addWire("psu-neg", "n-3-2");
          addWire("n-5-7", "psu-neg");
          addWire("osc-ch1", "n-2-7");
          addWire("osc-com", "n-5-7");
          evaluateCircuit();
          resetTrace({ keepRunning: true });
          setSwitchMode("charge");
          syncAllUI();
        },
      },
      {
        id: "lab06-rc-double",
        badge: "Association C1 // C2",
        badgeTone: "measure",
        title: "Condensateurs C1 // C2 (57 µF · τ = 5,7 s)",
        desc: "C1 (10 µF) et C2 (47 µF) associés en parallèle (Ceq = 57 µF) avec R = 100 kΩ sous 5 V et base de temps ajustée à 2 s/div pour comparer la constante de temps.",
        tags: ["C1 // C2 = 57 µF", "R = 100 kΩ", "τ = 5,7 s", "Base de temps 2 s/div"],
        steps: [
          "Observez la charge 5,7 fois plus lente que dans le Test 1.",
          "Mesurez avec les curseurs le temps nécessaire pour atteindre 3,16 V (63 % de 5 V).",
          "Basculez en Décharge ou testez l'impédance 1 MΩ pour voir son influence sur la constante de temps.",
        ],
        expected: "La constante de temps mesurée vaut τ = 100 kΩ × 57 µF = 5,7 s (environ 2,85 divisions à 2 s/div).",
        apply: () => {
          clearBoard();
          state.us = 5.0;
          state.psuOn = true;
          state.rKOhm = 100;
          state.rOhms = 100000;
          state.c1uF = 10;
          state.c2uF = 47;
          state.vPerDiv = 1;
          state.sPerDiv = 2;
          Object.assign(state.plugins.switch, { placed: true, onBoard: true, r: 1, c: 2 });
          Object.assign(state.plugins.resistor, { placed: true, onBoard: true, r1: 2, c1: 4, r2: 2, c2: 7, orientation: "h" });
          Object.assign(state.plugins.c1, { placed: true, onBoard: true, r1: 2, c1: 7, r2: 5, c2: 7, orientation: "v" });
          Object.assign(state.plugins.c2, { placed: true, onBoard: true, r1: 2, c1: 9, r2: 5, c2: 9, orientation: "v" });
          state.devices.psu.placed = true;
          state.devices.scope.placed = true;
          renderDevices();
          renderPlugins();
          addWire("psu-pos", "n-1-2");
          addWire("psu-neg", "n-3-2");
          addWire("n-5-7", "psu-neg");
          addWire("n-2-7", "n-2-9");
          addWire("n-5-7", "n-5-9");
          addWire("osc-ch1", "n-2-7");
          addWire("osc-com", "n-5-7");
          evaluateCircuit();
          resetTrace({ keepRunning: true });
          setSwitchMode("charge");
          syncAllUI();
        },
      },
    ],
    onLoadPreset: (preset) => preset.apply(),
    onReset: () => {
      clearBoard();
      resetTrace({ keepRunning: false });
      evaluateCircuit();
      syncAllUI();
    },
  });
}

document.addEventListener("DOMContentLoaded", initLab06);
