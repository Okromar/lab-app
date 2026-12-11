// Labo 05 : groupement de résistances (série, parallèle, mixte) sur platine 120 points.

import {
  DMM_UNITS,
  formatDmmReading,
  renderSharedPsuInto,
  syncSharedPsuUI,
  renderSharedDmmInto,
  syncSharedDmmUI,
  renderLiveSchematic,
  buildResistorSvg,
} from "./assets/images.js";
import {
  createCableManager,
  formatLabSocketName,
  chooseWireColor,
} from "./assets/connectors.js";
import { initAdminMode } from "../../shared/js/admin-mode.js?v=admin2";

const COLS = 12;
const ROWS = 10;
const DX = 40;
const DY = 40;
const X0 = 24;
const RED1_Y = 22;
const RED2_Y = 56;
const GRID_Y0 = 96;
const BLUE_Y = 500;
const DMM_SHUNT_R = 0.01;

const el = (id) => document.getElementById(id);
function colX(c) { return X0 + c * DX; }
function rowY(r) { return GRID_Y0 + r * DY; }
function nodeId(r, c) { return `n-${r}-${c}`; }
function tileNum(r, c) { return r * COLS + c + 1; }
function edgeKey(a, b) { return a < b ? `${a}|${b}` : `${b}|${a}`; }

// Index géométrique de tous les points & bornes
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
  "dmm1-pos", "dmm1-com",
  "dmm2-pos", "dmm2-com",
  "dmm3-pos", "dmm3-com",
  "free-r1-a", "free-r1-b",
  "free-r2-a", "free-r2-b",
  "free-r3-a", "free-r3-b",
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

// État global (Labo 05 — Groupement de résistances R1/R2/R3)
const state = {
  us: 10.0,
  psuOn: true,
  boardPos: { x: 16, y: 14 },
  jumpers: new Map(),
  freeJumpers: [],
  nextFreeJumperId: 1,

  hoveredPlugin: null,
  selectedPlugin: null,
  activeDrag: null,

  resValues: { r1: 100, r2: 330, r3: 1000 },
  resUnits: { r1: "ohm", r2: "ohm", r3: "kohm" },
  resVoltages: { r1: 0, r2: 0, r3: 0 },
  resCurrents: { r1: 0, r2: 0, r3: 0 },

  plugins: {
    r1: { placed: false, onBoard: true, r1: 2, c1: 1, r2: 2, c2: 4, orientation: "h", x: 590, y: 90, label: "R1" },
    r2: { placed: false, onBoard: true, r1: 5, c1: 1, r2: 5, c2: 4, orientation: "h", x: 590, y: 170, label: "R2" },
    r3: { placed: false, onBoard: true, r1: 8, c1: 1, r2: 8, c2: 4, orientation: "h", x: 590, y: 250, label: "R3" },
  },

  devices: {
    psu: { placed: false, x: 528, y: 16, z: 16, label: "Alimentation DC", sockets: ["psu-pos", "psu-neg"] },
    dmm1: { placed: false, x: 784, y: 16, z: 16, label: "Multimètre 1", mode: "ohm", unit: "Ω", sockets: ["dmm1-pos", "dmm1-com"] },
    dmm2: { placed: false, x: 528, y: 310, z: 16, label: "Multimètre 2", mode: "a", unit: "mA", sockets: ["dmm2-pos", "dmm2-com"] },
    dmm3: { placed: false, x: 784, y: 310, z: 16, label: "Multimètre 3", mode: "v", unit: "V", sockets: ["dmm3-pos", "dmm3-com"] },
  },
  topZ: 20,

  wires: [],
  pendingSocket: null,
  nextWireId: 1,

  shortCircuit: false,
  psuCurrentA: 0,
  dmmReadings: {
    dmm1: { text: "OL", warn: false, rawVal: 0, wired: false, liveWarn: false },
    dmm2: { text: "0,00 mA", warn: false, rawVal: 0, wired: false, liveWarn: false },
    dmm3: { text: "0,000 V", warn: false, rawVal: 0, wired: false, liveWarn: false },
  },
};

let cableManager = null;

function fmt(val, dec = 2) {
  if (typeof val !== "number" || Number.isNaN(val) || !Number.isFinite(val)) return "—";
  return val.toFixed(dec).replace(".", ",");
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function formatOhmTag(ohms, unit) {
  if (unit === "kohm" || ohms >= 1000) {
    const k = ohms / 1000;
    return `${Number.isInteger(k) ? k : fmt(k, 2)} kΩ`;
  }
  return `${Math.round(ohms)} Ω`;
}

function getResNodes(key) {
  const p = state.plugins[key];
  if (!p || !p.placed) return null;
  if (!p.onBoard) return { a: `free-${key}-a`, b: `free-${key}-b` };
  return { a: nodeId(p.r1, p.c1), b: nodeId(p.r2, p.c2) };
}

function cleanupFreeWiresFor(key) {
  const socks = new Set([`free-${key}-a`, `free-${key}-b`]);
  state.wires = state.wires.filter((w) => !socks.has(w.from) && !socks.has(w.to));
  if (state.pendingSocket && socks.has(state.pendingSocket)) state.pendingSocket = null;
}

function formatSocketName(id) {
  return formatLabSocketName(id, BOARD_SOCKET_POS);
}

// Solveur électrique DC MNA + Ohmmètre exact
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

function collectActiveTerminals() {
  const terms = [];
  if (state.devices.psu.placed) terms.push("psu-pos", "psu-neg");
  ["dmm1", "dmm2", "dmm3"].forEach((id) => {
    if (state.devices[id].placed) terms.push(`${id}-pos`, `${id}-com`);
  });
  ["r1", "r2", "r3"].forEach((k) => {
    const n = getResNodes(k);
    if (n) terms.push(n.a, n.b);
  });
  return terms;
}

function solveDcSystem({ nets, includeSources, ohmProbe = null }) {
  const terms = collectActiveTerminals();
  if (terms.length === 0) return { V: [], idxOf: () => -1, psuCurrentIdx: -1 };

  const uniqueRoots = Array.from(new Set(terms.map((s) => nets.find(s))));
  const rootToIdx = new Map();
  uniqueRoots.forEach((r, idx) => rootToIdx.set(r, idx));
  const nNodes = uniqueRoots.length;
  const idxOf = (s) => rootToIdx.get(nets.find(s));

  const psuActive = includeSources && state.devices.psu.placed && state.psuOn && !state.shortCircuit;
  const dim = nNodes + (psuActive ? 1 : 0);

  const A = Array.from({ length: dim }, () => new Array(dim).fill(0));
  const b = new Array(dim).fill(0);

  const gmin = ohmProbe ? 1e-12 : 1e-11;
  for (let i = 0; i < nNodes; i += 1) A[i][i] += gmin;

  const stampG = (s1, s2, G) => {
    const i = idxOf(s1);
    const j = idxOf(s2);
    if (i === undefined || j === undefined || i === j) return;
    A[i][i] += G;
    A[j][j] += G;
    A[i][j] -= G;
    A[j][i] -= G;
  };

  ["r1", "r2", "r3"].forEach((k) => {
    const n = getResNodes(k);
    if (n) stampG(n.a, n.b, 1 / Math.max(1, state.resValues[k]));
  });

  ["dmm1", "dmm2", "dmm3"].forEach((id) => {
    const dmm = state.devices[id];
    if (!dmm.placed) return;
    if (ohmProbe && ohmProbe.id === id) return;
    if (dmm.mode === "v") stampG(`${id}-pos`, `${id}-com`, 1e-7);
    else if (dmm.mode === "a") stampG(`${id}-pos`, `${id}-com`, 1 / DMM_SHUNT_R);
    else stampG(`${id}-pos`, `${id}-com`, 1e-9);
  });

  if (psuActive) {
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

  if (ohmProbe) {
    const ip = idxOf(`${ohmProbe.id}-pos`);
    const ic = idxOf(`${ohmProbe.id}-com`);
    if (ip !== undefined && ic !== undefined) {
      for (let c = 0; c < dim; c += 1) A[ic][c] = 0;
      A[ic][ic] = 1;
      b[ic] = 0;
      if (ip !== ic) b[ip] += 1e-3;
    }
  } else if (psuActive) {
    const refIdx = idxOf("psu-neg");
    if (refIdx !== undefined && refIdx >= 0) A[refIdx][refIdx] += 1;
  }

  const V = solveLinearSystem(A, b);
  return { V, idxOf, psuCurrentIdx: psuActive ? nNodes : -1 };
}

function isSocketWired(id) {
  return state.wires.some((w) => w.from === id || w.to === id);
}

function evaluateCircuit() {
  const nets = buildNetMap();
  state.shortCircuit = Boolean(
    state.devices.psu.placed && state.psuOn && nets.same("psu-pos", "psu-neg")
  );

  const sol = solveDcSystem({ nets, includeSources: true });

  if (sol && sol.psuCurrentIdx >= 0 && Number.isFinite(sol.V[sol.psuCurrentIdx])) {
    state.psuCurrentA = Math.abs(sol.V[sol.psuCurrentIdx]);
  } else {
    state.psuCurrentA = 0;
  }

  ["r1", "r2", "r3"].forEach((k) => {
    const n = getResNodes(k);
    if (!n || !sol) {
      state.resVoltages[k] = 0;
      state.resCurrents[k] = 0;
      return;
    }
    const ia = sol.idxOf(n.a);
    const ib = sol.idxOf(n.b);
    const dv = ia !== undefined && ib !== undefined ? Math.abs(sol.V[ia] - sol.V[ib]) : 0;
    state.resVoltages[k] = Number.isFinite(dv) ? dv : 0;
    state.resCurrents[k] = state.resVoltages[k] / Math.max(1, state.resValues[k]);
  });

  ["dmm1", "dmm2", "dmm3"].forEach((id) => {
    const dmm = state.devices[id];
    if (!dmm.placed) return;
    const wiredBoth = isSocketWired(`${id}-pos`) && isSocketWired(`${id}-com`);
    if (!wiredBoth) {
      const formatted = formatDmmReading(dmm.mode, dmm.unit, 0, { wired: false, liveWarn: false });
      state.dmmReadings[id] = { ...formatted, rawVal: 0, wired: false, liveWarn: false };
      return;
    }

    const ip = sol.idxOf(`${id}-pos`);
    const ic = sol.idxOf(`${id}-com`);
    const dv = ip !== undefined && ic !== undefined ? sol.V[ip] - sol.V[ic] : 0;

    if (dmm.mode === "v") {
      const formatted = formatDmmReading("v", dmm.unit, dv, { wired: true });
      state.dmmReadings[id] = { ...formatted, rawVal: dv, wired: true, liveWarn: false };
    } else if (dmm.mode === "a") {
      const amps = dv / DMM_SHUNT_R;
      const formatted = formatDmmReading("a", dmm.unit, amps, { wired: true });
      state.dmmReadings[id] = { ...formatted, rawVal: amps, wired: true, liveWarn: false };
    } else {
      if (Math.abs(dv) > 0.05) {
        const formatted = formatDmmReading("ohm", dmm.unit, 0, { wired: true, liveWarn: true });
        state.dmmReadings[id] = { ...formatted, rawVal: 0, wired: true, liveWarn: true };
      } else {
        const ohmSol = solveDcSystem({ nets, includeSources: false, ohmProbe: { id } });
        const op = ohmSol.idxOf(`${id}-pos`);
        const oc = ohmSol.idxOf(`${id}-com`);
        const vTest = op !== undefined && oc !== undefined ? ohmSol.V[op] - ohmSol.V[oc] : 1e9;
        const rMeas = op === oc ? 0 : vTest / 1e-3;
        const formatted = formatDmmReading("ohm", dmm.unit, rMeas, { wired: true, liveWarn: false });
        state.dmmReadings[id] = { ...formatted, rawVal: rMeas, wired: true, liveWarn: false };
      }
    }
  });
}

// Construction de la platine 120 points & rendu cavaliers / résistances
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

function renderPlugins() {
  const boardLayer = document.getElementById("elo-plugins-layer");
  const freeLayer = document.getElementById("bench-free-layer");
  if (!boardLayer || !freeLayer) return;
  boardLayer.innerHTML = "";
  freeLayer.innerHTML = "";

  ["r1", "r2", "r3"].forEach((key) => {
    const p = state.plugins[key];
    if (!p.placed) return;
    const cx = p.onBoard ? (colX(p.c1) + colX(p.c2)) / 2 : p.x;
    const cy = p.onBoard ? (rowY(p.r1) + rowY(p.r2)) / 2 : p.y;
    const card = document.createElement("div");
    const selCls = state.selectedPlugin === key ? "is-selected-comp" : "";
    card.className = `elo-plugin elo-plugin--real elo-plugin--dipole-${p.orientation} ${p.onBoard ? "" : "elo-plugin--free"} ${selCls}`;
    card.id = `plugin-${key}`;
    card.dataset.pluginDrag = key;
    card.style.left = `${cx}px`;
    card.style.top = `${cy}px`;
    const freeExtras = p.onBoard
      ? ""
      : `
        <button type="button" class="elo-plugin__rotate" data-rotate-free="${key}" title="Pivoter 90° (R)" aria-label="Pivoter ${p.label}">&#8635;</button>
        <button type="button" class="free-pin-jack free-pin-jack--a" data-socket="free-${key}-a" id="socket-free-${key}-a" aria-label="Borne A de ${p.label}"></button>
        <button type="button" class="free-pin-jack free-pin-jack--b" data-socket="free-${key}-b" id="socket-free-${key}-b" aria-label="Borne B de ${p.label}"></button>
      `;
    card.innerHTML = `
      ${freeExtras}
      <button type="button" class="elo-plugin__remove" data-unplug="${key}" aria-label="Retirer ${p.label}">&times;</button>
      ${buildResistorSvg(key, state.resValues[key], p.orientation)}
      <span class="real-comp-tag">${p.label} · ${formatOhmTag(state.resValues[key], state.resUnits[key])}</span>
    `;
    card.addEventListener("pointerenter", () => { state.hoveredPlugin = key; });
    card.addEventListener("pointerleave", () => { if (state.hoveredPlugin === key) state.hoveredPlugin = null; });
    (p.onBoard ? boardLayer : freeLayer).appendChild(card);
  });

  state.freeJumpers.forEach((fj) => {
    const el = document.createElement("div");
    el.className = "free-jumper";
    el.dataset.freeJumperId = String(fj.id);
    el.style.left = `${fj.x}px`;
    el.style.top = `${fj.y}px`;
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
        const k = btn.dataset.unplug;
        cleanupFreeWiresFor(k);
        state.plugins[k].placed = false;
        state.plugins[k].onBoard = true;
        if (state.selectedPlugin === k) state.selectedPlugin = null;
        evaluateCircuit();
        syncAllUI();
      });
    });

    layer.querySelectorAll("[data-rotate-free]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        rotatePlugin(btn.dataset.rotateFree);
      });
    });

    layer.querySelectorAll("[data-plugin-drag]").forEach((card) => {
      card.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button, [data-socket]")) return;
        const k = card.dataset.pluginDrag;
        state.selectedPlugin = k;
        const isFree = state.plugins[k] && !state.plugins[k].onBoard;
        startPluginDrag(k, e, { fromElement: isFree ? card : null, fromPalette: false });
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

// Magnétisme (Snap) sur la platine & dépôt libre hors platine
function getSurfaceCoords(clientX, clientY) {
  const surf = document.getElementById("elo-grid-surface");
  if (!surf) return null;
  const rect = surf.getBoundingClientRect();
  if (clientX < rect.left - 24 || clientX > rect.right + 24 || clientY < rect.top - 24 || clientY > rect.bottom + 24) return null;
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
    if (d < bestDist) { bestDist = d; best = s; }
  }
  return bestDist < 42 ? best : null;
}

function findNearestDipoleSlot(clientX, clientY, preferOrient = null) {
  const pt = getSurfaceCoords(clientX, clientY);
  if (!pt) return null;
  let best = null;
  let bestDist = Infinity;

  if (!preferOrient || preferOrient === "h") {
    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c <= COLS - 4; c += 1) {
        const mx = (colX(c) + colX(c + 3)) / 2;
        const my = rowY(r);
        const d = Math.hypot(pt.lx - mx, pt.ly - my);
        if (d < bestDist) { bestDist = d; best = { r1: r, c1: c, r2: r, c2: c + 3, orientation: "h", cx: mx, cy: my }; }
      }
    }
  }
  if (!preferOrient || preferOrient === "v") {
    for (let r = 0; r <= ROWS - 4; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        const mx = colX(c);
        const my = (rowY(r) + rowY(r + 3)) / 2;
        const d = Math.hypot(pt.lx - mx, pt.ly - my) + (preferOrient ? 0 : 3);
        if (d < bestDist) { bestDist = d; best = { r1: r, c1: c, r2: r + 3, c2: c, orientation: "v", cx: mx, cy: my }; }
      }
    }
  }
  return bestDist < 68 ? best : null;
}

function showSnapPreview(kind, slot) {
  const el = document.getElementById("elo-snap-preview");
  if (!el) return;
  if (!slot) { el.hidden = true; return; }
  el.hidden = false;
  el.style.left = `${slot.cx}px`;
  el.style.top = `${slot.cy}px`;
  if (kind === "jumper") {
    el.style.width = slot.orientation === "h" ? `${slot.len}px` : "13px";
    el.style.height = slot.orientation === "h" ? "13px" : `${slot.len}px`;
  } else {
    el.style.width = slot.orientation === "h" ? "116px" : "58px";
    el.style.height = slot.orientation === "h" ? "48px" : "116px";
  }
}

function clampFreePoint(rawX, rawY, padX = 56, padY = 44) {
  const layer = document.getElementById("platine-modules-layer");
  if (!layer) return { x: Math.max(padX, rawX), y: Math.max(padY, rawY) };
  return {
    x: Math.round(clamp(rawX, padX, Math.max(padX, layer.clientWidth - padX))),
    y: Math.round(clamp(rawY, padY, Math.max(padY, layer.clientHeight - padY))),
  };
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
  } else if (state.plugins[kind]) {
    cleanupFreeWiresFor(kind);
    Object.assign(state.plugins[kind], {
      placed: true, onBoard: true, r1: slot.r1, c1: slot.c1, r2: slot.r2, c2: slot.c2, orientation: slot.orientation,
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
    if (orientation) state.plugins[kind].orientation = orientation;
    state.selectedPlugin = kind;
  }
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
  const sx = e.clientX;
  const sy = e.clientY;
  let moved = false;

  const plug = state.plugins[kind];
  const initRect = layer ? layer.getBoundingClientRect() : { left: 0, top: 0 };
  const ox = fromElement && plug ? e.clientX - initRect.left - plug.x : 0;
  const oy = fromElement && plug ? e.clientY - initRect.top - plug.y : 0;

  const dragCtx = {
    kind,
    preferOrient: plug ? plug.orientation : null,
    lastX: sx,
    lastY: sy,
    refreshPreview() {
      const slot = kind === "jumper"
        ? findNearestJumperSlot(this.lastX, this.lastY)
        : findNearestDipoleSlot(this.lastX, this.lastY, this.preferOrient);
      showSnapPreview(kind, slot);
    },
  };
  state.activeDrag = dragCtx;

  const findSlot = (cx, cy) =>
    kind === "jumper" ? findNearestJumperSlot(cx, cy) : findNearestDipoleSlot(cx, cy, dragCtx.preferOrient);

  const onMove = (ev) => {
    dragCtx.lastX = ev.clientX;
    dragCtx.lastY = ev.clientY;
    if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 5) {
      moved = true;
      if (fromElement) fromElement.classList.add("is-dragging");
      else if (ghost) {
        ghost.textContent = kind === "jumper" ? "Jumper / Cavalier" : `${plug.label} (${formatOhmTag(state.resValues[kind], state.resUnits[kind])}) · R : pivoter`;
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
      else if (kind === "r1") placePluginAtSlot("r1", { r1: 2, c1: 1, r2: 2, c2: 4, orientation: "h" });
      else if (kind === "r2") placePluginAtSlot("r2", { r1: 2, c1: 5, r2: 2, c2: 8, orientation: "h" });
      else if (kind === "r3") placePluginAtSlot("r3", { r1: 5, c1: 5, r2: 5, c2: 8, orientation: "h" });
      return;
    }

    const slot = findSlot(ev.clientX, ev.clientY);
    if (slot) placePluginAtSlot(kind, slot);
    else if (isOverWorkbench(ev.clientX, ev.clientY) && layer) {
      const cur = layer.getBoundingClientRect();
      placePluginFree(
        kind,
        fromElement ? ev.clientX - cur.left - ox : ev.clientX - cur.left,
        fromElement ? ev.clientY - cur.top - oy : ev.clientY - cur.top,
        dragCtx.preferOrient
      );
    }
  };

  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
}

// Cordons banane (via createCableManager)
function addWire(from, to) {
  if (from === to) return;
  if (state.wires.some((w) => (w.from === from && w.to === to) || (w.from === to && w.to === from))) return;
  state.wires.push({ id: state.nextWireId++, from, to, color: chooseWireColor(from, to) });
  evaluateCircuit();
  syncAllUI();
}

function removeWire(wireId) {
  state.wires = state.wires.filter((w) => w.id !== wireId);
  evaluateCircuit();
  syncAllUI();
}

// Appareils déplaçables, schéma en direct & UI
function clampDevicePos(devId, rawX, rawY) {
  const layer = document.getElementById("platine-modules-layer");
  const el = document.getElementById(`mod-${devId}`);
  if (!layer || !el) return { x: Math.max(10, rawX), y: Math.max(10, rawY) };
  return {
    x: Math.round(clamp(rawX, 10, Math.max(10, layer.clientWidth - (el.offsetWidth || 200) - 10))),
    y: Math.round(clamp(rawY, 10, Math.max(10, layer.clientHeight - (el.offsetHeight || 180) - 10))),
  };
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
}

function removeDevice(devId) {
  const dev = state.devices[devId];
  if (!dev) return;
  const socks = new Set(dev.sockets);
  state.wires = state.wires.filter((w) => !socks.has(w.from) && !socks.has(w.to));
  if (state.pendingSocket && socks.has(state.pendingSocket)) state.pendingSocket = null;
  dev.placed = false;
  evaluateCircuit();
  syncAllUI();
}

function updateLiveSchematic() {
  const svgEl = document.getElementById("live-schematic-svg");
  const statusEl = document.getElementById("live-schematic-status");
  if (!svgEl) return;

  const items = [];
  if (state.devices.psu.placed) {
    items.push({
      kind: "source",
      label: "Alim DC",
      valueText: state.psuOn ? `${fmt(state.us, 1)} V` : "OFF",
      detail: state.psuCurrentA > 1e-5 ? `${fmt(state.psuCurrentA * 1000, 1)} mA` : (state.psuOn ? "ON" : "Hors tension"),
      currentA: state.psuCurrentA,
      active: state.psuOn,
    });
  }

  ["r1", "r2", "r3"].forEach((k) => {
    const p = state.plugins[k];
    if (!p.placed) return;
    const iR = state.resCurrents[k];
    const uR = state.resVoltages[k];
    items.push({
      kind: "resistor",
      label: p.label,
      valueText: formatOhmTag(state.resValues[k], state.resUnits[k]),
      detail: iR > 1e-5 ? `${fmt(uR, 2)}V · ${fmt(iR * 1000, 1)}mA` : "",
      currentA: iR,
      voltageV: uR,
    });
  });

  ["dmm1", "dmm2", "dmm3"].forEach((id, idx) => {
    const dmm = state.devices[id];
    if (!dmm.placed) return;
    const read = state.dmmReadings[id];
    items.push({
      kind: dmm.mode === "a" ? "ammeter" : dmm.mode === "ohm" ? "ohmmeter" : "voltmeter",
      label: idx === 2 ? "Volant" : `DMM-${idx + 1}`,
      valueText: read ? read.text : "—",
      currentA: dmm.mode === "a" ? Math.abs(read?.rawVal || 0) : 0,
      warning: Boolean(read?.warn),
    });
  });

  const maxI = Math.max(state.psuCurrentA, state.resCurrents.r1, state.resCurrents.r2, state.resCurrents.r3);
  let summaryText = "";
  if (items.length > 0 && !state.shortCircuit) {
    if (maxI > 1e-5) {
      summaryText = `Courant total : ${maxI >= 1 ? `${fmt(maxI, 3)} A` : `${fmt(maxI * 1000, 2)} mA`}`;
    } else if (!state.psuOn && state.devices.psu.placed) {
      summaryText = "Hors tension (mode Ohmmètre prêt)";
    } else {
      summaryText = "Circuit ouvert / sans courant";
    }
  }

  renderLiveSchematic(svgEl, statusEl, {
    items,
    shortCircuit: state.shortCircuit,
    summaryText,
  });
}

function syncAllUI() {
  const el = (id) => document.getElementById(id);

  // Alimentation DC-300 partagée
  syncSharedPsuUI({
    us: state.us,
    psuOn: state.psuOn,
    shortCircuit: state.shortCircuit,
    min: 0,
    max: 15,
  });

  // Valeurs & unités R1 / R2 / R3 dans la palette
  ["r1", "r2", "r3"].forEach((k) => {
    const inp = el(`input-${k}`);
    const sel = el(`unit-${k}`);
    const unit = state.resUnits[k];
    if (sel) sel.value = unit;
    if (inp && document.activeElement !== inp) {
      const displayVal = unit === "kohm" ? Number((state.resValues[k] / 1000).toFixed(3)) : Math.round(state.resValues[k]);
      inp.value = String(displayVal);
    }
  });

  // Multimètres dessinés DMM-1, DMM-2, DMM-3
  ["dmm1", "dmm2", "dmm3"].forEach((id) => {
    const dmm = state.devices[id];
    const read = state.dmmReadings[id];
    syncSharedDmmUI(id, {
      mode: dmm.mode,
      unit: dmm.unit,
      text: read ? read.text : "0,000 V",
      warn: Boolean(read?.warn),
      onSelectUnit: (newUnit) => {
        dmm.unit = newUnit;
        evaluateCircuit();
        syncAllUI();
      },
    });
  });

  const pill = el("bench-status-pill");
  const txt = el("bench-status-text");
  if (pill && txt) {
    if (state.shortCircuit) {
      pill.hidden = false;
      pill.classList.add("is-fault");
      txt.textContent = "Court-circuit entre +Us et 0V ! Retirez un cordon ou coupez l'alimentation.";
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

  renderDevices();
  renderJumpers();
  renderPlugins();
  cableManager?.render();
  updateLiveSchematic();
}

// Événements
function bindEvents() {
  const bench = document.getElementById("workbench");
  const layer = document.getElementById("platine-modules-layer");
  const ghost = document.getElementById("drag-ghost");

  // Raccourci clavier R / Ctrl+R pour pivoter la résistance survolée, sélectionnée ou en glisser-déposer
  window.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.key === "r" || e.key === "R") {
      const placedKeys = ["r1", "r2", "r3"].filter((k) => state.plugins[k].placed);
      const target = state.activeDrag?.kind || state.hoveredPlugin || state.selectedPlugin || (placedKeys.length === 1 ? placedKeys[0] : null);
      if (!target || target === "jumper") return;
      e.preventDefault();
      if (state.activeDrag && state.activeDrag.kind === target) {
        state.activeDrag.preferOrient = state.activeDrag.preferOrient === "h" ? "v" : "h";
        state.activeDrag.refreshPreview();
      } else {
        rotatePlugin(target);
      }
    }
  });

  document.querySelectorAll("[data-palette]").forEach((card) => {
    card.addEventListener("pointerdown", (e) => {
      if (e.target.closest("input, select")) return;
      const kind = card.dataset.palette;

      if (kind === "jumper" || state.plugins[kind]) {
        if (kind !== "jumper" && state.plugins[kind].placed) return;
        startPluginDrag(kind, e, { fromElement: null, fromPalette: true });
        return;
      }

      const dev = state.devices[kind];
      if (!dev || dev.placed) return;
      e.preventDefault();
      const sx = e.clientX;
      const sy = e.clientY;
      let moved = false;

      const onMove = (ev) => {
        if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 5) {
          moved = true;
          if (ghost) { ghost.textContent = dev.label; ghost.hidden = false; }
        }
        if (moved && ghost) { ghost.style.left = `${ev.clientX}px`; ghost.style.top = `${ev.clientY}px`; }
      };

      const onUp = (ev) => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        if (ghost) ghost.hidden = true;
        if (!moved) placeDevice(kind);
        else if (isOverWorkbench(ev.clientX, ev.clientY) && layer) {
          const lRect = layer.getBoundingClientRect();
          placeDevice(kind, ev.clientX - lRect.left - 110, ev.clientY - lRect.top - 90);
        }
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    });
  });

  document.querySelectorAll(".hw-device[data-module]").forEach((devEl) => {
    devEl.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, input, label, select, .jack, [data-dmm]")) return;
      const devId = devEl.dataset.module;
      const dev = state.devices[devId];
      if (!dev || !dev.placed || !layer) return;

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
  if (boardEl && boardHandle && layer) {
    boardHandle.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      const lRect = layer.getBoundingClientRect();
      const ox = e.clientX - lRect.left - state.boardPos.x;
      const oy = e.clientY - lRect.top - state.boardPos.y;
      const onMove = (ev) => {
        const cur = layer.getBoundingClientRect();
        state.boardPos.x = Math.round(clamp(ev.clientX - cur.left - ox, 10, Math.max(10, layer.clientWidth - boardEl.offsetWidth - 10)));
        state.boardPos.y = Math.round(clamp(ev.clientY - cur.top - oy, 10, Math.max(10, layer.clientHeight - boardEl.offsetHeight - 10)));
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

  const setUs = (val) => {
    state.us = Math.round(clamp(Number(val) || 0, 0, 15) * 10) / 10;
    evaluateCircuit();
    syncAllUI();
  };
  document.getElementById("input-us-range")?.addEventListener("input", (e) => setUs(e.target.value));
  document.getElementById("input-us-number")?.addEventListener("change", (e) => setUs(e.target.value));
  document.querySelectorAll("[data-us-preset]").forEach((b) => b.addEventListener("click", () => setUs(b.dataset.usPreset)));
  document.getElementById("psu-power-btn")?.addEventListener("click", () => {
    state.psuOn = !state.psuOn;
    evaluateCircuit();
    syncAllUI();
  });

  // Valeurs & unités R1, R2, R3
  ["r1", "r2", "r3"].forEach((k) => {
    const inp = document.getElementById(`input-${k}`);
    const sel = document.getElementById(`unit-${k}`);
    inp?.addEventListener("change", (e) => {
      const raw = Number(e.target.value);
      if (!Number.isFinite(raw) || raw <= 0) return;
      const mult = state.resUnits[k] === "kohm" ? 1000 : 1;
      state.resValues[k] = clamp(Math.round(raw * mult), 1, 1e6);
      evaluateCircuit();
      syncAllUI();
    });
    sel?.addEventListener("change", (e) => {
      state.resUnits[k] = e.target.value;
      syncAllUI();
    });
  });

  // Multimètres V / A / Ω (boutons + repères SVG du cadran)
  document.querySelectorAll("[data-dmm][data-mode]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = btn.dataset.dmm;
      const mode = btn.dataset.mode;
      if (state.devices[id]) {
        state.devices[id].mode = mode;
        const allowed = DMM_UNITS[mode] || ["V"];
        if (!allowed.includes(state.devices[id].unit)) {
          state.devices[id].unit = mode === "a" ? "mA" : mode === "ohm" ? "Ω" : "V";
        }
        evaluateCircuit();
        syncAllUI();
      }
    });
  });

  document.getElementById("btn-clear-wires")?.addEventListener("click", () => {
    state.wires = [];
    state.jumpers.clear();
    state.freeJumpers = [];
    state.pendingSocket = null;
    evaluateCircuit();
    syncAllUI();
  });

  document.getElementById("btn-clear-board")?.addEventListener("click", () => {
    state.wires = [];
    state.jumpers.clear();
    state.freeJumpers = [];
    state.pendingSocket = null;
    state.selectedPlugin = null;
    Object.values(state.plugins).forEach((p) => { p.placed = false; p.onBoard = true; });
    Object.values(state.devices).forEach((d) => { d.placed = false; });
    evaluateCircuit();
    syncAllUI();
  });

  if (typeof ResizeObserver !== "undefined" && bench) {
    new ResizeObserver(() => {
      renderDevices();
      cableManager?.render();
    }).observe(bench);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderSharedPsuInto(document.getElementById("mod-psu"), {
    min: 0,
    max: 15,
    step: 0.5,
    defaultUs: 10,
    presets: [5, 10, 12, 15],
  });
  renderSharedDmmInto(document.getElementById("mod-dmm1"), { id: "dmm1", title: "DMM-1", defaultMode: "a", defaultUnit: "mA", variant: "yellow" });
  renderSharedDmmInto(document.getElementById("mod-dmm2"), { id: "dmm2", title: "DMM-2", defaultMode: "v", defaultUnit: "V", variant: "yellow" });
  renderSharedDmmInto(document.getElementById("mod-dmm3"), { id: "dmm3", title: "DMM-3 · VOLANT", defaultMode: "ohm", defaultUnit: "Ω", variant: "amber" });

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
  });

  buildStaticPatchPanel();
  bindEvents();
  evaluateCircuit();
  syncAllUI();

  const clearAllLab05 = () => {
    state.wires = [];
    state.jumpers.clear();
    state.freeJumpers = [];
    state.pendingSocket = null;
    state.selectedPlugin = null;
    Object.values(state.plugins).forEach((p) => { p.placed = false; p.onBoard = true; });
    Object.values(state.devices).forEach((d) => { d.placed = false; });
  };

  initAdminMode({
    labId: "lab05",
    labTitle: "Groupement de résistances",
    labSubtitle: "Platine DC 120 points : associations série, parallèle et mixte mesurées à l'ohmmètre direct ou par méthode voltampèremétrique (10 V).",
    presets: [
      {
        id: "lab05-serie",
        badge: "Voltampèremétrique",
        badgeTone: "ok",
        title: "Groupement Série (R1 + R2 + R3 = 1430 Ω · 10 V)",
        desc: "Trois résistances (100 Ω, 330 Ω, 1 kΩ) montées en série sous 10 V avec ampèremètre DMM-1 en série et voltmètre DMM-2 aux bornes de l'ensemble.",
        tags: ["100 Ω + 330 Ω + 1 kΩ", "Alim 10 V", "DMM-1 (mA)", "DMM-2 (V)"],
        steps: [
          "Lisez le courant total sur DMM-1 (~6,99 mA) et la tension totale sur DMM-2 (10,000 V).",
          "Vérifiez la loi d'Ohm : Req = U / I = 10 / 0,00699 ≈ 1430 Ω.",
          "Déplacez une pointe de DMM-2 sur les nœuds intermédiaires pour vérifier le pont diviseur.",
        ],
        expected: "DMM-1 affiche ≈ 6,99 mA et DMM-2 affiche 10,000 V, confirmant Req = 1430 Ω.",
        apply: () => {
          clearAllLab05();
          state.us = 10.0;
          state.psuOn = true;
          state.resValues = { r1: 100, r2: 330, r3: 1000 };
          Object.assign(state.plugins.r1, { placed: true, onBoard: true, r1: 2, c1: 1, r2: 2, c2: 4, orientation: "h" });
          Object.assign(state.plugins.r2, { placed: true, onBoard: true, r1: 2, c1: 4, r2: 2, c2: 7, orientation: "h" });
          Object.assign(state.plugins.r3, { placed: true, onBoard: true, r1: 2, c1: 7, r2: 2, c2: 10, orientation: "h" });
          state.devices.psu.placed = true;
          state.devices.dmm1.placed = true;
          state.devices.dmm1.mode = "a";
          state.devices.dmm1.unit = "mA";
          state.devices.dmm2.placed = true;
          state.devices.dmm2.mode = "v";
          state.devices.dmm2.unit = "V";
          renderDevices();
          renderPlugins();
          addWire("psu-pos", "dmm1-pos");
          addWire("dmm1-com", "n-2-1");
          addWire("n-2-10", "psu-neg");
          addWire("n-2-1", "dmm2-pos");
          addWire("n-2-10", "dmm2-com");
          evaluateCircuit();
          syncAllUI();
        },
      },
      {
        id: "lab05-parallele-ohm",
        badge: "Ohmmètre direct",
        badgeTone: "measure",
        title: "Groupement Parallèle (R1 // R2 // R3 = 71,3 Ω)",
        desc: "Montage parallèle hors tension de 100 Ω, 330 Ω et 1 kΩ mesuré directement à l'ohmmètre DMM-3 (Ω) aux bornes communes.",
        tags: ["100 Ω // 330 Ω // 1 kΩ", "Hors tension", "DMM-3 (Ω)"],
        steps: [
          "Lisez directement la résistance équivalente sur l'écran de DMM-3.",
          "Vérifiez que Req est inférieure à la plus petite résistance (100 Ω).",
          "Modifiez une valeur de résistance pour voir Req se recalculer instantanément.",
        ],
        expected: "DMM-3 affiche directement Req ≈ 71,3 Ω (1/Req = 1/100 + 1/330 + 1/1000).",
        apply: () => {
          clearAllLab05();
          state.resValues = { r1: 100, r2: 330, r3: 1000 };
          Object.assign(state.plugins.r1, { placed: true, onBoard: true, r1: 2, c1: 2, r2: 2, c2: 6, orientation: "h" });
          Object.assign(state.plugins.r2, { placed: true, onBoard: true, r1: 4, c1: 2, r2: 4, c2: 6, orientation: "h" });
          Object.assign(state.plugins.r3, { placed: true, onBoard: true, r1: 6, c1: 2, r2: 6, c2: 6, orientation: "h" });
          state.devices.dmm3.placed = true;
          state.devices.dmm3.mode = "ohm";
          state.devices.dmm3.unit = "Ω";
          renderDevices();
          renderPlugins();
          addWire("n-2-2", "n-4-2");
          addWire("n-4-2", "n-6-2");
          addWire("n-2-6", "n-4-6");
          addWire("n-4-6", "n-6-6");
          addWire("dmm3-pos", "n-2-2");
          addWire("dmm3-com", "n-2-6");
          evaluateCircuit();
          syncAllUI();
        },
      },
      {
        id: "lab05-mixte",
        badge: "Montage Mixte",
        badgeTone: "info",
        title: "Groupement Mixte R1 + (R2 // R3) · 10 V",
        desc: "R1 (100 Ω) en série avec le bloc parallèle R2 // R3 (330 Ω // 1 kΩ ≈ 248,1 Ω) sous 10 V, avec mesure du courant total I et de la tension partielle sur R2 // R3.",
        tags: ["R1 + (R2 // R3)", "Req ≈ 348,1 Ω", "Alim 10 V", "DMM-1 / DMM-2"],
        steps: [
          "Relevez le courant total sur DMM-1 (~28,72 mA).",
          "Relevez la tension aux bornes du bloc parallèle R2 // R3 sur DMM-2 (~7,13 V).",
          "Vérifiez la loi des mailles : U(R1) ≈ 2,87 V + U(R2//R3) ≈ 7,13 V = 10,00 V.",
        ],
        expected: "DMM-1 affiche ≈ 28,72 mA et DMM-2 affiche ≈ 7,13 V, confirmant Req ≈ 348,1 Ω.",
        apply: () => {
          clearAllLab05();
          state.us = 10.0;
          state.psuOn = true;
          state.resValues = { r1: 100, r2: 330, r3: 1000 };
          Object.assign(state.plugins.r1, { placed: true, onBoard: true, r1: 3, c1: 1, r2: 3, c2: 4, orientation: "h" });
          Object.assign(state.plugins.r2, { placed: true, onBoard: true, r1: 3, c1: 4, r2: 3, c2: 8, orientation: "h" });
          Object.assign(state.plugins.r3, { placed: true, onBoard: true, r1: 6, c1: 4, r2: 6, c2: 8, orientation: "h" });
          state.devices.psu.placed = true;
          state.devices.dmm1.placed = true;
          state.devices.dmm1.mode = "a";
          state.devices.dmm1.unit = "mA";
          state.devices.dmm2.placed = true;
          state.devices.dmm2.mode = "v";
          state.devices.dmm2.unit = "V";
          renderDevices();
          renderPlugins();
          addWire("n-3-4", "n-6-4");
          addWire("n-3-8", "n-6-8");
          addWire("psu-pos", "dmm1-pos");
          addWire("dmm1-com", "n-3-1");
          addWire("n-3-8", "psu-neg");
          addWire("n-3-4", "dmm2-pos");
          addWire("n-3-8", "dmm2-com");
          evaluateCircuit();
          syncAllUI();
        },
      },
    ],
    onLoadPreset: (preset) => preset.apply(),
    onReset: () => {
      clearAllLab05();
      evaluateCircuit();
      syncAllUI();
    },
  });
});
