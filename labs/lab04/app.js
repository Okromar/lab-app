// Labo 04 : résistance interne d'une pile 9 V et ligne de distribution NiCr.

import {
  DMM_UNITS,
  formatDmmReading,
  renderSharedPsuInto,
  syncSharedPsuUI,
  renderSharedDmmInto,
  syncSharedDmmUI,
  renderLiveSchematic,
  buildSpstSwitchSvg,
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

// Constantes physiques réelles du Labo 04
const BATTERY_EMF = 9.0;          // V (pile alcaline 6LR61)
const BATTERY_R_INT = 1.80;       // Ω (résistance interne réaliste)
const NICR_RHO = 1.10e-6;         // Ω·m (résistivité du nichrome)
const NICR_LEN_ONE = 0.50;        // m (50 cm par conducteur)
const NICR_SECTION = 0.5675e-6;   // m² (0,5675 mm²)
const NICR_WIRE_R = (NICR_RHO * NICR_LEN_ONE) / NICR_SECTION; // 0,969163 Ω par fil → 1,9383 Ω total
const LAMP_U_NOM = 6.0;           // V
const LAMP_R_COLD = 3.0;          // Ω
const LAMP_R_HOT = 20.0;          // Ω
const DMM_SHUNT_R = 0.01;         // Ω (ampèremètre quasi-idéal)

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
  "free-switch-a", "free-switch-b",
  "bat-pos", "bat-neg",
  "dec-a", "dec-b",
  "line-in-pos", "line-in-neg", "line-out-pos", "line-out-neg",
  "lamp-a", "lamp-b",
  "psu-pos", "psu-neg",
  "dmm1-pos", "dmm1-com",
  "dmm2-pos", "dmm2-com",
  "dmm3-pos", "dmm3-com",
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

// État global
const state = {
  us: 3.0,
  psuOn: true,
  decadeDigits: { 1000: 0, 100: 1, 10: 0, 1: 0 }, // 100 Ω par défaut
  switchClosed: false,

  boardPos: { x: 16, y: 14 },
  jumpers: new Map(),
  freeJumpers: [],
  nextFreeJumperId: 1,

  hoveredPlugin: null,
  selectedPlugin: null,
  activeDrag: null,

  // Interrupteur sur rail : 2 pas sur la platine ou libre sur le plan de travail
  plugins: {
    switch: { placed: false, onBoard: true, r1: 2, c1: 3, r2: 2, c2: 5, orientation: "h", x: 640, y: 110, label: "Interrupteur" },
  },

  devices: {
    battery: { placed: false, x: 524, y: 14, z: 16, label: "Pile 9 V", sockets: ["bat-pos", "bat-neg"] },
    decade: { placed: false, x: 736, y: 14, z: 16, label: "Boîte à décades", sockets: ["dec-a", "dec-b"] },
    lineboard: { placed: false, x: 524, y: 230, z: 16, label: "Ligne NiCr & Lampe", sockets: ["line-in-pos", "line-in-neg", "line-out-pos", "line-out-neg", "lamp-a", "lamp-b"] },
    psu: { placed: false, x: 524, y: 446, z: 16, label: "Alimentation DC", sockets: ["psu-pos", "psu-neg"] },
    dmm1: { placed: false, x: 988, y: 14, z: 16, label: "Multimètre 1", mode: "v", unit: "V", sockets: ["dmm1-pos", "dmm1-com"] },
    dmm2: { placed: false, x: 780, y: 446, z: 16, label: "Multimètre 2", mode: "a", unit: "mA", sockets: ["dmm2-pos", "dmm2-com"] },
    dmm3: { placed: false, x: 988, y: 446, z: 16, label: "Multimètre 3", mode: "v", unit: "V", sockets: ["dmm3-pos", "dmm3-com"] },
  },
  topZ: 20,

  wires: [],
  pendingSocket: null,
  nextWireId: 1,

  // Grandeurs calculées
  shortCircuit: false,
  batteryVoltage: BATTERY_EMF,
  batteryCurrentA: 0,
  psuCurrentA: 0,
  decadeCurrentA: 0,
  lineDropV: 0,
  lineCurrentA: 0,
  lampVoltage: 0,
  lampCurrent: 0,
  lampPower: 0,
  lampR: LAMP_R_COLD,
  dmmReadings: {
    dmm1: { text: "0,000 V", warn: false, rawVal: 0, wired: false, liveWarn: false },
    dmm2: { text: "0,00 mA", warn: false, rawVal: 0, wired: false, liveWarn: false },
    dmm3: { text: "0,000 V", warn: false, rawVal: 0, wired: false, liveWarn: false },
  },
};

let cableManager = null;

// Utilitaires
function fmt(val, dec = 2) {
  if (typeof val !== "number" || Number.isNaN(val) || !Number.isFinite(val)) return "—";
  return val.toFixed(dec).replace(".", ",");
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function getDecadeOhm() {
  const d = state.decadeDigits;
  return Math.max(1, d[1000] * 1000 + d[100] * 100 + d[10] * 10 + d[1]);
}

function getSwitchNodes() {
  const sw = state.plugins.switch;
  if (!sw.placed) return null;
  if (!sw.onBoard) return { a: "free-switch-a", b: "free-switch-b" };
  return { a: nodeId(sw.r1, sw.c1), b: nodeId(sw.r2, sw.c2) };
}

function cleanupFreeSwitchWires() {
  const socks = new Set(["free-switch-a", "free-switch-b"]);
  state.wires = state.wires.filter((w) => !socks.has(w.from) && !socks.has(w.to));
  if (state.pendingSocket && socks.has(state.pendingSocket)) state.pendingSocket = null;
}

function formatSocketName(id) {
  return formatLabSocketName(id, BOARD_SOCKET_POS);
}

// Solveur électrique DC MNA exact (Pile 9V réelle + Alim DC + NiCr + Lampe + 3 DMM)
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
  if (sw && state.switchClosed) {
    union(sw.a, sw.b);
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

function collectActiveTerminals() {
  const terms = [];
  if (state.devices.battery.placed) terms.push("bat-pos", "bat-neg");
  if (state.devices.decade.placed) terms.push("dec-a", "dec-b");
  if (state.devices.lineboard.placed) {
    terms.push("line-in-pos", "line-in-neg", "line-out-pos", "line-out-neg", "lamp-a", "lamp-b");
  }
  if (state.devices.psu.placed) terms.push("psu-pos", "psu-neg");
  ["dmm1", "dmm2", "dmm3"].forEach((id) => {
    if (state.devices[id].placed) terms.push(`${id}-pos`, `${id}-com`);
  });
  return terms;
}

function solveDcSystem({ nets, lampR, includeSources, ohmProbe = null }) {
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

  if (state.devices.decade.placed) {
    stampG("dec-a", "dec-b", 1 / getDecadeOhm());
  }

  if (state.devices.lineboard.placed) {
    stampG("line-in-pos", "line-out-pos", 1 / NICR_WIRE_R);
    stampG("line-in-neg", "line-out-neg", 1 / NICR_WIRE_R);
    stampG("lamp-a", "lamp-b", 1 / Math.max(0.5, lampR));
  }

  ["dmm1", "dmm2", "dmm3"].forEach((id) => {
    const dmm = state.devices[id];
    if (!dmm.placed) return;
    if (ohmProbe && ohmProbe.id === id) return;
    if (dmm.mode === "v") stampG(`${id}-pos`, `${id}-com`, 1e-7);
    else if (dmm.mode === "a") stampG(`${id}-pos`, `${id}-com`, 1 / DMM_SHUNT_R);
    else stampG(`${id}-pos`, `${id}-com`, 1e-9);
  });

  if (includeSources && state.devices.battery.placed) {
    const gBat = 1 / BATTERY_R_INT;
    stampG("bat-pos", "bat-neg", gBat);
    const iN = BATTERY_EMF * gBat;
    const ip = idxOf("bat-pos");
    const ineg = idxOf("bat-neg");
    if (ip !== undefined && ineg !== undefined && ip !== ineg) {
      b[ip] += iN;
      b[ineg] -= iN;
    }
  }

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
      if (ip !== ic) {
        b[ip] += 1e-3;
      }
    }
  } else {
    let refIdx = -1;
    if (psuActive) refIdx = idxOf("psu-neg");
    else if (includeSources && state.devices.battery.placed) refIdx = idxOf("bat-neg");
    if (refIdx !== undefined && refIdx >= 0) {
      A[refIdx][refIdx] += 1;
    }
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

  let lampR = state.lampR || LAMP_R_COLD;
  let sol = null;
  const iters = state.devices.lineboard.placed ? 12 : 1;

  for (let it = 0; it < iters; it += 1) {
    sol = solveDcSystem({ nets, lampR, includeSources: true });
    if (state.devices.lineboard.placed) {
      const ia = sol.idxOf("lamp-a");
      const ib = sol.idxOf("lamp-b");
      const uLamp = ia !== undefined && ib !== undefined ? Math.abs(sol.V[ia] - sol.V[ib]) : 0;
      const targetR = LAMP_R_COLD + (LAMP_R_HOT - LAMP_R_COLD) * Math.pow(Math.max(0, uLamp) / LAMP_U_NOM, 0.65);
      lampR = 0.5 * lampR + 0.5 * targetR;
    }
  }

  state.lampR = lampR;

  // Pile 9 V : tension aux bornes & courant débité
  if (state.devices.battery.placed && sol) {
    const ip = sol.idxOf("bat-pos");
    const ineg = sol.idxOf("bat-neg");
    const uBat = ip !== undefined && ineg !== undefined ? (sol.V[ip] - sol.V[ineg]) : BATTERY_EMF;
    state.batteryVoltage = Number.isFinite(uBat) ? uBat : BATTERY_EMF;
    state.batteryCurrentA = Math.max(0, (BATTERY_EMF - state.batteryVoltage) / BATTERY_R_INT);
  } else {
    state.batteryVoltage = BATTERY_EMF;
    state.batteryCurrentA = 0;
  }

  // Courant alimentation DC
  if (sol && sol.psuCurrentIdx >= 0 && Number.isFinite(sol.V[sol.psuCurrentIdx])) {
    state.psuCurrentA = Math.abs(sol.V[sol.psuCurrentIdx]);
  } else {
    state.psuCurrentA = 0;
  }

  // Ligne NiCr & Lampe : U, I, P
  if (state.devices.lineboard.placed && sol) {
    const i1 = sol.idxOf("line-in-pos");
    const o1 = sol.idxOf("line-out-pos");
    const i2 = sol.idxOf("line-in-neg");
    const o2 = sol.idxOf("line-out-neg");
    const dv1 = i1 !== undefined && o1 !== undefined ? Math.abs(sol.V[i1] - sol.V[o1]) : 0;
    const dv2 = i2 !== undefined && o2 !== undefined ? Math.abs(sol.V[i2] - sol.V[o2]) : 0;
    state.lineDropV = (Number.isFinite(dv1) ? dv1 : 0) + (Number.isFinite(dv2) ? dv2 : 0);
    state.lineCurrentA = Math.max(dv1, dv2) / NICR_WIRE_R;

    const ia = sol.idxOf("lamp-a");
    const ib = sol.idxOf("lamp-b");
    const uL = ia !== undefined && ib !== undefined ? Math.abs(sol.V[ia] - sol.V[ib]) : 0;
    state.lampVoltage = Number.isFinite(uL) ? uL : 0;
    state.lampCurrent = state.lampVoltage / Math.max(0.5, state.lampR);
    state.lampPower = state.lampVoltage * state.lampCurrent;
  } else {
    state.lineDropV = 0;
    state.lineCurrentA = 0;
    state.lampVoltage = 0;
    state.lampCurrent = 0;
    state.lampPower = 0;
  }

  // Boîte à décades
  if (state.devices.decade.placed && sol) {
    const ia = sol.idxOf("dec-a");
    const ib = sol.idxOf("dec-b");
    const uD = ia !== undefined && ib !== undefined ? Math.abs(sol.V[ia] - sol.V[ib]) : 0;
    state.decadeCurrentA = Number.isFinite(uD) ? uD / getDecadeOhm() : 0;
  } else {
    state.decadeCurrentA = 0;
  }

  // Lectures des 3 multimètres avec choix d'unité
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
        const ohmSol = solveDcSystem({ nets, lampR: LAMP_R_COLD, includeSources: false, ohmProbe: { id } });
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

// Construction de la platine 120 points & rendu cavaliers / interrupteur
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

  const sw = state.plugins.switch;
  if (sw.placed) {
    const cx = sw.onBoard ? (colX(sw.c1) + colX(sw.c2)) / 2 : sw.x;
    const cy = sw.onBoard ? (rowY(sw.r1) + rowY(sw.r2)) / 2 : sw.y;
    const card = document.createElement("div");
    const selCls = state.selectedPlugin === "switch" ? "is-selected-comp" : "";
    card.className = `elo-plugin elo-plugin--spst elo-plugin--spst-${sw.orientation} ${sw.onBoard ? "" : "elo-plugin--free"} ${selCls}`;
    card.id = "plugin-switch";
    card.dataset.pluginDrag = "switch";
    card.style.left = `${cx}px`;
    card.style.top = `${cy}px`;
    const freeExtras = sw.onBoard
      ? ""
      : `
        <button type="button" class="elo-plugin__rotate" data-rotate-free="switch" title="Pivoter 90° (R)" aria-label="Pivoter l'interrupteur">&#8635;</button>
        <button type="button" class="free-pin-jack free-pin-jack--pos free-pin-jack--a" data-socket="free-switch-a" id="socket-free-switch-a" aria-label="Borne A interrupteur"></button>
        <button type="button" class="free-pin-jack free-pin-jack--b" data-socket="free-switch-b" id="socket-free-switch-b" aria-label="Borne B interrupteur"></button>
      `;
    card.innerHTML = `
      ${freeExtras}
      <button type="button" class="elo-plugin__remove" data-unplug="switch" aria-label="Retirer l'interrupteur">&times;</button>
      <button type="button" class="spst-lever-btn" id="spst-toggle-btn" aria-label="Basculer l'interrupteur">
        ${buildSpstSwitchSvg(state.switchClosed)}
      </button>
      <button type="button" class="spst-badge ${state.switchClosed ? "is-closed" : ""}" id="spst-state-btn">
        ${state.switchClosed ? "FERMÉ" : "OUVERT"}
      </button>
    `;
    card.addEventListener("pointerenter", () => { state.hoveredPlugin = "switch"; });
    card.addEventListener("pointerleave", () => { if (state.hoveredPlugin === "switch") state.hoveredPlugin = null; });
    (sw.onBoard ? boardLayer : freeLayer).appendChild(card);
  }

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
        cleanupFreeSwitchWires();
        state.plugins.switch.placed = false;
        state.plugins.switch.onBoard = true;
        if (state.selectedPlugin === "switch") state.selectedPlugin = null;
        evaluateCircuit();
        syncAllUI();
      });
    });

    layer.querySelectorAll("[data-rotate-free]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        rotatePlugin("switch");
      });
    });

    const toggleSw = (e) => {
      e.stopPropagation();
      state.selectedPlugin = "switch";
      state.switchClosed = !state.switchClosed;
      evaluateCircuit();
      syncAllUI();
    };
    layer.querySelector("#spst-toggle-btn")?.addEventListener("click", toggleSw);
    layer.querySelector("#spst-state-btn")?.addEventListener("click", toggleSw);

    layer.querySelectorAll("[data-plugin-drag]").forEach((card) => {
      card.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button, [data-socket]")) return;
        state.selectedPlugin = "switch";
        const isFree = !state.plugins.switch.onBoard;
        startPluginDrag("switch", e, { fromElement: isFree ? card : null, fromPalette: false });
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

  const midR = Math.round((plug.r1 + plug.r2) / 2);
  const midC = Math.round((plug.c1 + plug.c2) / 2);
  if (nextOrient === "v") {
    const r1 = clamp(midR - 1, 0, ROWS - 3);
    const c = clamp(midC, 0, COLS - 1);
    Object.assign(plug, { r1, c1: c, r2: r1 + 2, c2: c, orientation: "v" });
  } else {
    const r = clamp(midR, 0, ROWS - 1);
    const c1 = clamp(midC - 1, 0, COLS - 3);
    Object.assign(plug, { r1: r, c1, r2: r, c2: c1 + 2, orientation: "h" });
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

function findNearest2PitchSlot(clientX, clientY, preferOrient = null) {
  const pt = getSurfaceCoords(clientX, clientY);
  if (!pt) return null;
  let best = null;
  let bestDist = Infinity;

  if (!preferOrient || preferOrient === "h") {
    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c <= COLS - 3; c += 1) {
        const mx = colX(c + 1);
        const my = rowY(r);
        const d = Math.hypot(pt.lx - mx, pt.ly - my);
        if (d < bestDist) { bestDist = d; best = { r1: r, c1: c, r2: r, c2: c + 2, orientation: "h", cx: mx, cy: my }; }
      }
    }
  }
  if (!preferOrient || preferOrient === "v") {
    for (let r = 0; r <= ROWS - 3; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        const mx = colX(c);
        const my = rowY(r + 1);
        const d = Math.hypot(pt.lx - mx, pt.ly - my) + (preferOrient ? 0 : 2);
        if (d < bestDist) { bestDist = d; best = { r1: r, c1: c, r2: r + 2, c2: c, orientation: "v", cx: mx, cy: my }; }
      }
    }
  }
  return bestDist < 62 ? best : null;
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
    el.style.width = slot.orientation === "h" ? "72px" : "66px";
    el.style.height = slot.orientation === "h" ? "66px" : "72px";
  }
}

function clampFreePoint(rawX, rawY, padX = 50, padY = 42) {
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
  } else if (kind === "switch") {
    cleanupFreeSwitchWires();
    Object.assign(state.plugins.switch, {
      placed: true, onBoard: true, r1: slot.r1, c1: slot.c1, r2: slot.r2, c2: slot.c2, orientation: slot.orientation,
    });
    state.selectedPlugin = "switch";
  }
  evaluateCircuit();
  syncAllUI();
}

function placePluginFree(kind, rawX, rawY, orientation = null) {
  const pos = clampFreePoint(rawX, rawY);
  if (kind === "jumper") {
    state.freeJumpers.push({ id: state.nextFreeJumperId++, x: pos.x, y: pos.y });
  } else if (kind === "switch") {
    state.plugins.switch.placed = true;
    state.plugins.switch.onBoard = false;
    state.plugins.switch.x = pos.x;
    state.plugins.switch.y = pos.y;
    if (orientation) state.plugins.switch.orientation = orientation;
    state.selectedPlugin = "switch";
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
        : findNearest2PitchSlot(this.lastX, this.lastY, this.preferOrient);
      showSnapPreview(kind, slot);
    },
  };
  state.activeDrag = dragCtx;

  const findSlot = (cx, cy) =>
    kind === "jumper" ? findNearestJumperSlot(cx, cy) : findNearest2PitchSlot(cx, cy, dragCtx.preferOrient);

  const onMove = (ev) => {
    dragCtx.lastX = ev.clientX;
    dragCtx.lastY = ev.clientY;
    if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 5) {
      moved = true;
      if (fromElement) fromElement.classList.add("is-dragging");
      else if (ghost) {
        ghost.textContent = kind === "jumper" ? "Jumper / Cavalier" : "Interrupteur (R : pivoter)";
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
      else placePluginAtSlot("switch", { r1: 2, c1: 3, r2: 2, c2: 5, orientation: "h" });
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

// Appareils déplaçables, schéma en direct & mise à jour UI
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

  const swPal = document.getElementById("palette-switch");
  const swSt = document.querySelector('[data-state-for="switch"]');
  if (swPal) swPal.classList.toggle("is-placed", state.plugins.switch.placed);
  if (swSt) swSt.textContent = state.plugins.switch.placed ? "✓" : "+";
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

function updateLampVisual() {
  const glow = document.getElementById("lamp-glow");
  const filament = document.getElementById("lamp-filament");
  const glass = document.getElementById("lamp-glass");
  const caption = document.getElementById("lamp-caption");
  const ratio = clamp(state.lampVoltage / LAMP_U_NOM, 0, 1.3);
  const bright = clamp(Math.pow(ratio, 1.35), 0, 1);

  if (glow) glow.setAttribute("opacity", (bright * 0.92).toFixed(2));
  if (filament) {
    let color = "#52525b";
    if (bright > 0.72) color = "#fef9c3";
    else if (bright > 0.35) color = "#fbbf24";
    else if (bright > 0.08) color = "#ea580c";
    else if (bright > 0.02) color = "#b91c1c";
    filament.setAttribute("stroke", color);
    filament.setAttribute("stroke-width", (2.2 + bright * 1.4).toFixed(1));
  }
  if (glass) {
    glass.setAttribute("fill", bright > 0.06 ? `rgba(254, 243, 199, ${(0.65 + bright * 0.3).toFixed(2)})` : "rgba(241, 245, 249, 0.72)");
  }
  if (caption) caption.textContent = `6 V · ${fmt(state.lampPower, 2)} W`;
}

function updateLiveSchematic() {
  const svgEl = document.getElementById("live-schematic-svg");
  const statusEl = document.getElementById("live-schematic-status");
  if (!svgEl) return;

  const items = [];
  const maxI = Math.max(state.batteryCurrentA, state.psuCurrentA, state.decadeCurrentA, state.lineCurrentA, state.lampCurrent);

  if (state.devices.battery.placed) {
    items.push({
      kind: "battery",
      label: "Pile 9 V",
      valueText: `${fmt(state.batteryVoltage, 2)} V`,
      detail: "Rp 1,8 Ω",
      currentA: state.batteryCurrentA,
      active: true,
    });
  }
  if (state.devices.psu.placed) {
    items.push({
      kind: "source",
      label: "Alim DC",
      valueText: state.psuOn ? `${fmt(state.us, 1)} V` : "OFF",
      detail: state.psuCurrentA > 1e-4 ? `${fmt(state.psuCurrentA * 1000, 0)} mA` : (state.psuOn ? "ON" : "Arrêt"),
      currentA: state.psuCurrentA,
      active: state.psuOn,
    });
  }
  if (state.plugins.switch.placed) {
    items.push({
      kind: "switch",
      label: "Inter.",
      valueText: state.switchClosed ? "FERMÉ" : "OUVERT",
      active: state.switchClosed,
      currentA: state.switchClosed ? maxI : 0,
    });
  }
  if (state.devices.decade.placed) {
    items.push({
      kind: "decade",
      label: "Décade",
      valueText: `${getDecadeOhm()} Ω`,
      detail: state.decadeCurrentA > 1e-5 ? `${fmt(state.decadeCurrentA * 1000, 1)} mA` : "",
      currentA: state.decadeCurrentA,
      warning: state.decadeCurrentA > 0.1005,
    });
  }
  if (state.devices.lineboard.placed) {
    items.push({
      kind: "line",
      label: "Ligne NiCr",
      valueText: "1,94 Ω",
      detail: state.lineCurrentA > 1e-4 ? `ΔU=${fmt(state.lineDropV, 2)}V` : "2×50 cm",
      currentA: state.lineCurrentA,
    });
    items.push({
      kind: "lamp",
      label: "Lampe",
      valueText: `${fmt(state.lampVoltage, 2)} V`,
      detail: `${fmt(state.lampPower, 2)} W`,
      voltageV: state.lampVoltage,
      currentA: state.lampCurrent,
    });
  }

  ["dmm1", "dmm2", "dmm3"].forEach((id, idx) => {
    const dmm = state.devices[id];
    if (!dmm.placed) return;
    const read = state.dmmReadings[id];
    items.push({
      kind: dmm.mode === "a" ? "ammeter" : dmm.mode === "ohm" ? "ohmmeter" : "voltmeter",
      label: `DMM-${idx + 1}`,
      valueText: read ? read.text : "—",
      currentA: dmm.mode === "a" ? Math.abs(read?.rawVal || 0) : 0,
      warning: Boolean(read?.warn),
    });
  });

  let summaryText = "";
  if (items.length > 0 && !state.shortCircuit) {
    if (maxI > 1e-4) {
      summaryText = `Courant actif : ${maxI >= 1 ? `${fmt(maxI, 3)} A` : `${fmt(maxI * 1000, 1)} mA`}`;
    } else {
      summaryText = "Circuit ouvert / à vide";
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
    max: 12,
  });

  // Boîte à décades
  const rDec = getDecadeOhm();
  if (el("decade-display")) el("decade-display").textContent = `${rDec} Ω`;
  [1000, 100, 10, 1].forEach((m) => {
    const dEl = el(`dec-val-${m}`);
    if (dEl) dEl.textContent = String(state.decadeDigits[m]);
  });
  if (el("decade-warn")) el("decade-warn").hidden = state.decadeCurrentA <= 0.1005;

  // Lampe NiCr
  updateLampVisual();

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

  // Indicateur discret (court-circuit ou cordon actif)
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

  // Raccourci clavier R / Ctrl+R pour pivoter l'interrupteur
  window.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.key === "r" || e.key === "R") {
      const target = state.activeDrag?.kind || state.hoveredPlugin || state.selectedPlugin || (state.plugins.switch.placed ? "switch" : null);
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

  // Palette drag & click
  document.querySelectorAll("[data-palette]").forEach((card) => {
    card.addEventListener("pointerdown", (e) => {
      if (e.target.closest("input, select")) return;
      const kind = card.dataset.palette;

      if (kind === "jumper" || kind === "switch") {
        if (kind === "switch" && state.plugins.switch.placed) return;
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

  // Déplacement libre des appareils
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

  // Déplacement libre de la Platine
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

  // Alimentation DC-300 partagée
  const setUs = (val) => {
    state.us = Math.round(clamp(Number(val) || 0, 0, 12) * 10) / 10;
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

  // Boîte à décades
  document.querySelectorAll("[data-dec]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const dec = Number(btn.dataset.dec);
      const delta = Number(btn.dataset.delta);
      state.decadeDigits[dec] = (state.decadeDigits[dec] + delta + 10) % 10;
      if (getDecadeOhm() < 1) state.decadeDigits[1] = 1;
      evaluateCircuit();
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
          state.devices[id].unit = mode === "a" ? "mA" : allowed[allowed.length - 1];
          if (mode === "ohm") state.devices[id].unit = "Ω";
        }
        evaluateCircuit();
        syncAllUI();
      }
    });
  });

  // Barre supérieure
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
    state.plugins.switch.placed = false;
    state.plugins.switch.onBoard = true;
    state.selectedPlugin = null;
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
  // Monter le matériel partagé avant bindEvents()
  renderSharedPsuInto(document.getElementById("mod-psu"), {
    min: 0,
    max: 12,
    step: 0.1,
    defaultUs: 3,
    presets: [1, 3, 5, 6],
  });
  renderSharedDmmInto(document.getElementById("mod-dmm1"), { id: "dmm1", title: "DMM-1", defaultMode: "v", defaultUnit: "V", variant: "yellow" });
  renderSharedDmmInto(document.getElementById("mod-dmm2"), { id: "dmm2", title: "DMM-2", defaultMode: "a", defaultUnit: "mA", variant: "yellow" });
  renderSharedDmmInto(document.getElementById("mod-dmm3"), { id: "dmm3", title: "DMM-3", defaultMode: "v", defaultUnit: "V", variant: "amber" });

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

  const clearAllLab04 = () => {
    state.wires = [];
    state.jumpers.clear();
    state.freeJumpers = [];
    state.pendingSocket = null;
    state.plugins.switch.placed = false;
    state.plugins.switch.onBoard = true;
    state.selectedPlugin = null;
    Object.values(state.devices).forEach((d) => { d.placed = false; });
  };

  initAdminMode({
    labId: "lab04",
    labTitle: "Pile 9 V & Ligne de distribution",
    labSubtitle: "Platine DC 120 points : mesure de résistance interne R_pile sur boîte à décades et rendement η d'une ligne NiCr.",
    presets: [
      {
        id: "lab04-pile-rint",
        badge: "Mesure R interne",
        badgeTone: "measure",
        title: "Mesure R_pile (Pile 9 V + Boîte à décades 10 Ω)",
        desc: "Pile 9 V câblée via l'interrupteur (fermé) et DMM-2 en ampèremètre (mA) sur la boîte à décades réglée à 10 Ω, avec DMM-1 en voltmètre aux bornes de la pile.",
        tags: ["Pile 9 V", "Décade 10 Ω", "Interrupteur", "DMM-1 (V) · DMM-2 (mA)"],
        steps: [
          "Relevez la tension en charge sur DMM-1 (~7,63 V) et le courant sur DMM-2 (~763 mA).",
          "Ouvrez l'interrupteur sur la platine pour mesurer la fem à vide E = 9,000 V.",
          "Changez la valeur de la décade (ex. 20 Ω ou 50 Ω) pour vérifier R_pile = (E − U) / I ≈ 1,80 Ω.",
        ],
        expected: "À vide U = 9,000 V ; en charge sur 10 Ω : U ≈ 7,63 V et I ≈ 763 mA, soit une résistance interne R_pile ≈ 1,80 Ω.",
        apply: () => {
          clearAllLab04();
          state.decadeDigits = { 1000: 0, 100: 0, 10: 1, 1: 0 };
          state.switchClosed = true;
          Object.assign(state.plugins.switch, { placed: true, onBoard: true, r1: 2, c1: 3, r2: 2, c2: 5, orientation: "h" });
          state.devices.battery.placed = true;
          state.devices.decade.placed = true;
          state.devices.dmm1.placed = true;
          state.devices.dmm1.mode = "v";
          state.devices.dmm1.unit = "V";
          state.devices.dmm2.placed = true;
          state.devices.dmm2.mode = "a";
          state.devices.dmm2.unit = "mA";
          renderDevices();
          renderPlugins();
          addWire("bat-pos", "n-2-3");
          addWire("n-2-5", "dmm2-pos");
          addWire("dmm2-com", "dec-a");
          addWire("dec-b", "bat-neg");
          addWire("bat-pos", "dmm1-pos");
          addWire("bat-neg", "dmm1-com");
          evaluateCircuit();
          syncAllUI();
        },
      },
      {
        id: "lab04-ligne-nicr",
        badge: "Rendement η",
        badgeTone: "ok",
        title: "Ligne NiCr (2×50 cm) + Lampe 6 V",
        desc: "Alimentation 6 V → DMM-2 (mA) → Ligne résistive Nickel-Chrome → Lampe, avec DMM-1 en entrée et DMM-3 aux bornes de la lampe pour quantifier la chute ΔU et le rendement η.",
        tags: ["Alim 6 V", "Ligne NiCr 2×50 cm", "Lampe 6 V", "DMM-1 / DMM-2 / DMM-3"],
        steps: [
          "Comparez la tension d'entrée DMM-1 (6,00 V) et la tension lampe DMM-3 pour lire la chute de tension ΔU.",
          "Relevez le courant I sur DMM-2 et vérifiez l'éclairement de la lampe.",
          "Faites varier la tension Us sur l'alimentation pour observer l'évolution des pertes Joule en ligne.",
        ],
        expected: "La lampe s'allume ; DMM-3 affiche une tension nettement inférieure à DMM-1 à cause de la résistance de la ligne NiCr (rendement η = U3 / U1).",
        apply: () => {
          clearAllLab04();
          state.us = 6.0;
          state.psuOn = true;
          state.devices.psu.placed = true;
          state.devices.lineboard.placed = true;
          state.devices.dmm1.placed = true;
          state.devices.dmm1.mode = "v";
          state.devices.dmm1.unit = "V";
          state.devices.dmm2.placed = true;
          state.devices.dmm2.mode = "a";
          state.devices.dmm2.unit = "mA";
          state.devices.dmm3.placed = true;
          state.devices.dmm3.mode = "v";
          state.devices.dmm3.unit = "V";
          renderDevices();
          renderPlugins();
          addWire("psu-pos", "dmm2-pos");
          addWire("dmm2-com", "line-in-pos");
          addWire("psu-neg", "line-in-neg");
          addWire("line-out-pos", "lamp-a");
          addWire("line-out-neg", "lamp-b");
          addWire("line-in-pos", "dmm1-pos");
          addWire("line-in-neg", "dmm1-com");
          addWire("lamp-a", "dmm3-pos");
          addWire("lamp-b", "dmm3-com");
          evaluateCircuit();
          syncAllUI();
        },
      },
    ],
    onLoadPreset: (preset) => preset.apply(),
    onReset: () => {
      clearAllLab04();
      evaluateCircuit();
      syncAllUI();
    },
  });
});
