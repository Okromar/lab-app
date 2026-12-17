const NS = "http://www.w3.org/2000/svg";

import {
  C,
  DUCTS,
  INDUS_CATALOG,
  geo as defaultGeo,
  rotatePoint,
  computeDuctRoute as defaultComputeDuctRoute,
  renderTerminalsSvg,
} from "../assets/indus/connectors.js";
import {
  INDUS_SVG_DEFS,
  drawStaticPanelBackdrop as defaultDrawStaticPanelBackdrop,
  buildDrawers as defaultBuildDrawers,
} from "../assets/indus/images.js?v=photo2";

let _audioCtx = null;
function playIndusSound(kind) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!_audioCtx) _audioCtx = new AudioCtx();
    if (_audioCtx.state === "suspended") _audioCtx.resume().catch(() => {});
    const now = _audioCtx.currentTime;
    const osc = _audioCtx.createOscillator();
    const gain = _audioCtx.createGain();
    osc.connect(gain);
    gain.connect(_audioCtx.destination);

    if (kind === "breaker" || kind === "trip") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(kind === "trip" ? 420 : 620, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.048);
      gain.gain.setValueAtTime(kind === "trip" ? 0.14 : 0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.start(now);
      osc.stop(now + 0.06);
    } else if (kind === "contactor_on" || kind === "contactor_off") {
      osc.type = "sawtooth";
      const f0 = kind === "contactor_on" ? 185 : 135;
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.045);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.055);
    } else if (kind === "au") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(70, now + 0.065);
      gain.gain.setValueAtTime(0.13, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.start(now);
      osc.stop(now + 0.075);
    } else if (kind === "dial") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(1150, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.018);
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
      osc.start(now);
      osc.stop(now + 0.025);
    } else if (kind === "beep") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(2350, now);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.start(now);
      osc.stop(now + 0.12);
    } else {

      osc.type = "square";
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.022);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
      osc.start(now);
      osc.stop(now + 0.03);
    }
  } catch {

  }
}
import {
  createHistoryStack,
  createAutoStorage,
  exportJsonFile,
  promptImportJsonFile,
  exportFolioSvg,
  printFolioSheet,
} from "./workbench-tools.js";
import { initAdminMode } from "./admin-mode.js?v=admin9";
import { INDUS_ADMIN_PRESETS } from "./admin-presets.js?v=admin9";

export { DUCTS, INDUS_CATALOG };

class IndusEngine {
  constructor(labKind = "tp1") {
    this.labKind = labKind;
    this.comps = [];
    this.wires = [];
    this.power = false;
    this.tripped = false;
    this.tripReason = "";
    this.motorState = { mode: "ARRÊT", speed: 0, angle: 0, conflict: false };
  }

  load(comps, wires = []) {
    this.comps = comps;
    this.wires = wires;
  }

  buildConductivityUF(includeSupply = false) {
    const par = new Map();
    const find = (x) => {
      if (!par.has(x)) par.set(x, x);
      let r = x;
      while (par.get(r) !== r) r = par.get(r);
      let cur = x;
      while (par.get(cur) !== r) {
        const nxt = par.get(cur);
        par.set(cur, r);
        cur = nxt;
      }
      return r;
    };
    const union = (a, b) => {
      const ra = find(a);
      const rb = find(b);
      if (ra !== rb) par.set(ra, rb);
    };

    for (const w of this.wires) {
      union(w.a, w.b);
    }

    const x22 = this.comps.find((c) => c.id === "X22");
    const p2 = this.comps.find((c) => c.id === "P2_X22");
    if (x22 && p2) {
      for (let i = 1; i <= 10; i += 1) {
        if (!x22.openKnives?.[i] && !p2.openKnives?.[i]) {
          union(`X22.${i}`, `P2_X22.${i}`);
        }
      }
    }

    for (const c of this.comps) {
      if (c.bridges && (c.type.startsWith("tb_") || c.type === "p2_x22")) {
        for (const [k, active] of Object.entries(c.bridges)) {
          if (active) {
            const idx = Number(k);
            union(`${c.id}.${idx}`, `${c.id}.${idx + 1}`);
          }
        }
      }
    }

    if (includeSupply && this.power && !this.tripped) {
      const x21 = this.comps.find((c) => c.id === "X21");
      if (x21) {
        union("L", "X21.1");
        union("N", "X21.4");
      }
    }

    for (const c of this.comps) {
      const T = (t) => `${c.id}.${t}`;
      if (c.type === "diff" || c.type === "mcb") {
        if (c.closed) {
          union(T("1"), T("2"));
          union(T("3"), T("4"));
        }
      } else if (c.type === "btn" || c.type === "au") {
        const closed = c.no ? !!c.pressed : !c.pressed;
        if (closed) union(T(c.terms[0]), T(c.terms[1]));
      } else if (c.type === "contactor") {
        if (c.on || c.manualPush) {
          union(T("13"), T("14"));
          union(T("33"), T("34"));
          if (c.hasAux) {
            union(T("53"), T("54"));
            union(T("83"), T("84"));
          }
        } else {
          union(T("21"), T("22"));
          if (c.hasAux) {
            union(T("61"), T("62"));
            union(T("71"), T("72"));
          }
        }
      } else if (c.type === "timer") {
        if (c.timedOut) {
          union(T("67"), T("68"));
        } else {
          union(T("55"), T("56"));
        }
      } else if (c.type === "thermal") {
        if (c.tripped) {
          union(T("97"), T("98"));
        } else {
          union(T("95"), T("96"));
        }
      }
    }
    return find;
  }

  measureContinuity(termA, termB) {
    if (!termA || !termB) return { status: "WAIT", label: "Cliquer 2 bornes" };
    if (termA === termB) return { status: "BIP", label: "0.0 Ω — BIP" };

    const find = this.buildConductivityUF(false);
    if (find(termA) === find(termB)) {
      return { status: "BIP", label: "0.2 Ω — BIP CONTINUITÉ" };
    }

    const adj = new Map();
    const addEdge = (u, v, r) => {
      if (!adj.has(u)) adj.set(u, []);
      if (!adj.has(v)) adj.set(v, []);
      adj.get(u).push([v, r]);
      adj.get(v).push([u, r]);
    };

    for (const c of this.comps) {
      if (c.coils) {
        const rVal = c.type === "lamp" ? 1200 : 420;
        for (const [a, b] of c.coils) {
          const ra = find(`${c.id}.${a}`);
          const rb = find(`${c.id}.${b}`);
          if (ra !== rb) addEdge(ra, rb, rVal);
        }
      }
    }

    const start = find(termA);
    const goal = find(termB);
    const dist = new Map([[start, 0]]);
    const pq = [[0, start]];
    while (pq.length) {
      pq.sort((a, b) => a[0] - b[0]);
      const [d, u] = pq.shift();
      if (d > (dist.get(u) ?? Infinity)) continue;
      if (u === goal) {
        return {
          status: "LOAD",
          label: d >= 1000 ? `${(d / 1000).toFixed(2)} kΩ (charge)` : `${Math.round(d)} Ω (bobine)`,
        };
      }
      for (const [v, w] of adj.get(u) || []) {
        const nd = d + w;
        if (nd < (dist.get(v) ?? Infinity)) {
          dist.set(v, nd);
          pq.push([nd, v]);
        }
      }
    }
    return { status: "OL", label: "OL — Circuit ouvert" };
  }

  step(dt) {
    const pw = this.power && !this.tripped;
    const find = this.buildConductivityUF(true);

    if (pw && find("L") === find("N")) {
      this.tripped = true;
      this.power = false;
      this.tripReason = "Court-circuit franc détecté entre Phase (L) et Neutre (N) : disjoncteur Q1 déclenché !";
      const q1 = this.comps.find((c) => c.type === "mcb");
      if (q1) q1.closed = false;
      return;
    }

    const isHi = (x) => pw && find(x) === find("L");
    const isLo = (x) => pw && find(x) === find("N");

    for (const c of this.comps) {
      if (c.type === "thermal") {
        if (c.tripped && c.resetMode === "A") {
          c._autoResetT = (c._autoResetT || 0) + dt;
          if (c._autoResetT >= 3.0) {
            c.tripped = false;
            c._autoResetT = 0;
            playIndusSound("breaker");
          }
        } else {
          c._autoResetT = 0;
        }
      }
      if (c.coils) {
        const [a, b] = c.coils[0];
        const Ta = `${c.id}.${a}`;
        const Tb = `${c.id}.${b}`;
        const energized = (isHi(Ta) && isLo(Tb)) || (isHi(Tb) && isLo(Ta));

        if (c.type === "timer") {
          c.on = energized;
          if (energized) {
            c.elapsed = Math.min(c.delay, (c.elapsed || 0) + dt);
            c.timedOut = c.elapsed >= c.delay;
          } else {
            c.elapsed = 0;
            c.timedOut = false;
          }
        } else {
          const prevOn = !!c.on;
          c.on = energized;
          if (c.type === "contactor" && prevOn !== energized) {
            playIndusSound(energized ? "contactor_on" : "contactor_off");
          }
        }
      }
    }

    const km1 = this.comps.find((c) => c.id === "KM1");
    const km2 = this.comps.find((c) => c.id === "KM2");
    const km3 = this.comps.find((c) => c.id === "KM3");
    const f1 = this.comps.find((c) => c.type === "thermal");
    const motor = this.comps.find((c) => c.type === "motor3");

    if (motor) {
      const prevMode = motor._lastMode || "ARRÊT";
      const thermalTrip = !!(f1 && f1.tripped);

      if (this.labKind === "tp2") {
        const ccw = !!(km1 && km1.on) && !thermalTrip;
        const cw = !!(km2 && km2.on) && !thermalTrip;
        if (thermalTrip) {
          motor.mode = "DÉFAUT F1";
          motor.dir = 0;
        } else if (ccw && cw) {
          this.tripped = true;
          this.power = false;
          this.tripReason = "Court-circuit puissance ! KM1 et KM2 excités en même temps : vérifiez le verrouillage électrique (21-22).";
          const q1 = this.comps.find((c) => c.type === "mcb");
          if (q1) q1.closed = false;
          motor.mode = "DÉFAUT";
          motor.dir = 0;
        } else if (ccw) {
          motor.mode = "ANTIHORAIRE ↺";
          motor.dir = -1;
          motor.angle = ((motor.angle || 0) - dt * 360) % 360;
        } else if (cw) {
          motor.mode = "HORAIRE ↻";
          motor.dir = 1;
          motor.angle = ((motor.angle || 0) + dt * 360) % 360;
        } else {
          motor.mode = "ARRÊT";
          motor.dir = 0;
        }
      } else if (this.labKind === "tp3") {
        const line = !!(km1 && km1.on) && !thermalTrip;
        const star = !!(km2 && km2.on) && !thermalTrip;
        const delta = !!(km3 && km3.on) && !thermalTrip;
        if (thermalTrip) {
          motor.mode = "DÉFAUT F1";
          motor.dir = 0;
        } else if (star && delta) {
          this.tripped = true;
          this.power = false;
          this.tripReason = "Court-circuit Étoile + Triangle ! KM2 (Y) et KM3 (Δ) actifs simultanément : câblez le verrouillage 21-22.";
          const q1 = this.comps.find((c) => c.type === "mcb");
          if (q1) q1.closed = false;
          motor.mode = "DÉFAUT Y+Δ";
          motor.dir = 0;
        } else if (line && star) {
          motor.mode = "ÉTOILE (Y)";
          motor.dir = 1;
          motor.angle = ((motor.angle || 0) + dt * 240) % 360;
        } else if (line && delta) {
          motor.mode = "TRIANGLE (Δ)";
          motor.dir = 1;
          motor.angle = ((motor.angle || 0) + dt * 520) % 360;
        } else {
          motor.mode = "ARRÊT";
          motor.dir = 0;
        }
      }

      if (motor.mode !== prevMode) {
        motor._lastMode = motor.mode;
        motor._modeElapsed = 0;
        if (motor.mode === "ARRÊT" || motor.mode.startsWith("DÉFAUT")) {
          if (motor.mode === "ARRÊT") motor.peakA = 0;
        }
      } else {
        motor._modeElapsed = (motor._modeElapsed || 0) + dt;
      }

      const t = motor._modeElapsed || 0;
      if (motor.dir === 0) {
        motor.currentA = 0;
      } else if (motor.mode === "ÉTOILE (Y)") {

        motor.currentA = 3.8 + 10.2 * Math.exp(-t / 0.85);
      } else if (motor.mode === "TRIANGLE (Δ)") {

        motor.currentA = 7.2 + 5.2 * Math.exp(-t / 0.45);
      } else {

        motor.currentA = 7.2 + 34.8 * Math.exp(-t / 0.75);
      }
      motor.peakA = Math.max(motor.peakA || 0, motor.currentA);
    }

    for (const w of this.wires) {
      w.live = isHi(w.a) ? 1 : isLo(w.a) ? 2 : 0;
    }
    const peRoot = find("X21.5");
    for (const c of this.comps) {
      if (c.type.startsWith("tb_") || c.type === "p2_x22") {
        const lm = {};
        for (const t of c.terms || []) {
          const tid = `${c.id}.${t}`;
          if (isHi(tid)) lm[t] = 1;
          else if (isLo(tid)) lm[t] = 2;
          else if (pw && find(tid) === peRoot) lm[t] = 3;
          else lm[t] = 0;
        }
        c.liveMap = lm;
      }
    }
  }
}

export function initIndusWorkbench({
  labKind = "tp1",
  allowedKeys = [],
  categories = [],
  initialComps = [],
  showMotor = false,
  powerLabelOn = "230V / 24V : ON",
  powerLabelOff = "Hors tension",
  assets = null,
}) {
  const eng = new IndusEngine(labKind);
  const geo = assets?.connectors?.geo || defaultGeo;
  const computeDuctRoute = assets?.connectors?.computeDuctRoute || defaultComputeDuctRoute;
  const drawStaticPanelBackdrop = assets?.images?.drawStaticPanelBackdrop || defaultDrawStaticPanelBackdrop;
  const DR = (assets?.images?.buildDrawers || defaultBuildDrawers)(eng);
  const $ = (id) => document.getElementById(id);

  const sv = $("sv");

  if (sv) {
    let defsEl = sv.querySelector("defs");
    if (!defsEl) {
      defsEl = document.createElementNS(NS, "defs");
      sv.insertBefore(defsEl, sv.firstChild);
    }
    const tmpSvg = document.createElementNS(NS, "svg");
    tmpSvg.innerHTML = INDUS_SVG_DEFS;
    const srcDefs = tmpSvg.querySelector("defs");
    if (srcDefs) {
      Array.from(srcDefs.children).forEach((node) => {
        if (node.id && !defsEl.querySelector(`#${CSS.escape(node.id)}`)) {
          defsEl.appendChild(node.cloneNode(true));
        }
      });
    }
  }
  const viewport = $("viewport");
  const bl = $("bl");
  const cl = $("cl");
  const wl = $("wl");
  const hl = $("hl");
  const gh = $("gh");

  const catalog = assets?.connectors?.catalog || INDUS_CATALOG.filter((item) => allowedKeys.includes(item.key));

  let wireCol = "#d92626";
  let selectedWireIdx = -1;
  let snap90 = true;
  let meterMode = false;
  let probeA = null;
  let probeB = null;
  let lastMeterStatus = "";
  let heldPlunger = null;
  let draggingDial = null;

  let dragTerm = null;
  let pendingTerm = null;
  let heldBtn = null;
  let movingComp = null;
  let draggingHandle = null;
  let rightBendPending = null;
  let suppressNextContextMenu = false;
  let palDragging = null;
  let tmpWire = null;
  let pos = {};
  let termDir = {};
  let hoveredCompId = null;
  let selectedCompId = null;

  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let isPanning = false;
  let panStart = { x: 0, y: 0 };
  let spacePressed = false;
  let isSplitFolio = false;
  let savedRightWidth = 385;
  let isLeftCollapsed = false;
  let isRightCollapsed = false;

  function showMsg(txt) {
    const bar = $("msg-bar");
    const el = $("msg-txt");
    if (!bar || !el) return;
    el.textContent = txt;
    bar.hidden = false;
    clearTimeout(showMsg.timer);
    showMsg.timer = setTimeout(() => { bar.hidden = true; }, 4500);
  }

  function isLockedByPower() {
    if (eng.power) {
      showMsg("Câblage interdit sous tension ! Coupez d'abord l'alimentation.");
      return true;
    }
    return false;
  }

  function nextUniqueId(prefix) {
    const existing = new Set(eng.comps.map((c) => c.id));
    if (prefix === "AU" && !existing.has("AU")) return { id: "AU", num: 1 };
    if (prefix === "S" && !existing.has("S0") && !existing.has("S1")) return { id: "S1", num: 1 };
    let n = 1;
    while (existing.has(`${prefix}${n}`)) n += 1;
    return { id: `${prefix}${n}`, num: n };
  }

  function updateViewportTransform() {
    viewport.setAttribute("transform", `translate(${panX.toFixed(2)}, ${panY.toFixed(2)}) scale(${zoom.toFixed(4)})`);
    const lbl = $("z-lbl");
    if (lbl) lbl.textContent = `${Math.round(zoom * 100)}%`;
  }

  function screenToSvgRoot(clientX, clientY) {
    try {
      const ctm = sv.getScreenCTM();
      if (ctm) {
        const p = sv.createSVGPoint();
        p.x = clientX;
        p.y = clientY;
        return p.matrixTransform(ctm.inverse());
      }
    } catch (_) {

    }
    const rect = sv.getBoundingClientRect();
    const scale = Math.min(rect.width / 1180, rect.height / 740) || 1;
    const ox = (rect.width - 1180 * scale) / 2;
    const oy = (rect.height - 740 * scale) / 2;
    return {
      x: (clientX - rect.left - ox) / scale,
      y: (clientY - rect.top - oy) / scale,
    };
  }

  function zoomAt(newZoom, fx, fy) {
    const clamped = Math.min(3.0, Math.max(0.45, newZoom));
    if (Math.abs(clamped - zoom) < 1e-5) return;
    const wx = (fx - panX) / zoom;
    const wy = (fy - panY) / zoom;
    zoom = clamped;
    panX = fx - wx * zoom;
    panY = fy - wy * zoom;
    updateViewportTransform();
  }

  function svgPt(e) {
    const root = screenToSvgRoot(e.clientX, e.clientY);
    return {
      x: (root.x - panX) / zoom,
      y: (root.y - panY) / zoom,
    };
  }

  function syncTermPositions(c) {
    const G = c.G || geo(c);
    const cx = G.w / 2;
    const cy = G.h / 2;
    const rotSteps = (((c.rot || 0) % 360) + 360) % 360 / 90;
    const dirs = ["u", "r", "d", "l"];
    G.t.forEach(([t, tx, ty, dir]) => {
      const [rx, ry] = rotatePoint(tx, ty, cx, cy, c.rot || 0);
      const fid = `${c.id}.${t}`;
      pos[fid] = [c.x + rx, c.y + ry];
      const idx = dirs.indexOf(dir);
      termDir[fid] = idx >= 0 ? dirs[(idx + rotSteps) % 4] : dir;
    });
  }

  function moveComp(c) {
    c.g.setAttribute("transform", `translate(${c.x},${c.y})`);
    const rw = c.g.querySelector(".rot-wrap");
    if (rw && c.G) {
      rw.setAttribute("transform", `rotate(${c.rot || 0} ${c.G.w / 2} ${c.G.h / 2})`);
    }
    syncTermPositions(c);

    eng.wires.forEach((w, i) => {
      if (!w.custom && (w.a.startsWith(`${c.id}.`) || w.b.startsWith(`${c.id}.`))) {
        if (pos[w.a] && pos[w.b]) {
          w.pts = computeDuctRoute(pos[w.a], pos[w.b], termDir[w.a], termDir[w.b], i);
        }
      }
    });
  }

  function getCompVisualSig(c) {
    return [
      c.closed ? 1 : 0,
      c.on ? 1 : 0,
      c.manualPush ? 1 : 0,
      c.pressed ? 1 : 0,
      c.latch ? 1 : 0,
      c.tripped ? 1 : 0,
      c._testTripped ? 1 : 0,
      c.timedOut ? 1 : 0,
      Math.round((c.elapsed || 0) * 10),
      Math.round((c.delay || 0) * 10),
      Math.round((c.irSetting || 3.25) * 100),
      c.resetMode || "H",
      c.dir || 0,
      Math.round(c.angle || 0),
      Math.round((c.currentA || 0) * 10),
      Math.round((c.peakA || 0) * 10),
      c.mode || "",
      c.bridges ? Object.keys(c.bridges).filter((k) => c.bridges[k]).join(",") : "",
      c.openKnives ? Object.keys(c.openKnives).filter((k) => c.openKnives[k]).join(",") : "",
      c.liveMap ? Object.values(c.liveMap).join("") : "",
      c.hasAux ? 1 : 0,
      c.id,
    ].join("|");
  }

  function setTwinHighlight(termId, on) {
    if (!termId) return;
    let twinId = null;
    if (termId.startsWith("X22.")) twinId = `P2_X22.${termId.slice(4)}`;
    else if (termId.startsWith("P2_X22.")) twinId = `X22.${termId.slice(7)}`;
    if (!twinId) return;
    const el = cl.querySelector(`.term-group[data-id="${CSS.escape(twinId)}"]`);
    if (el) el.classList.toggle("is-twin-hl", on);
  }

  function placeComp(c, x, y) {
    c.x = x;
    c.y = y;
    const G = (c.G = geo(c));
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", `c ${selectedCompId === c.id ? "is-selected" : ""}`);
    g.dataset.id = c.id;

    const termsHtml = (assets?.connectors?.renderTerminalsSvg || renderTerminalsSvg)(c, G);

    g.innerHTML = `
      <g class="rot-wrap" transform="rotate(${c.rot || 0} ${G.w / 2} ${G.h / 2})">
        <rect class="sel-box" x="-3" y="-3" width="${G.w + 6}" height="${G.h + 6}" rx="6"/>
        <rect class="comp-body-hit" width="${G.w}" height="${G.h}" fill="transparent"/>
        <g class="gfx"></g>
        ${termsHtml}
      </g>
    `;

    g.addEventListener("pointerenter", () => { hoveredCompId = c.id; });
    g.addEventListener("pointerleave", () => { if (hoveredCompId === c.id) hoveredCompId = null; });
    if (c.id === "X22" || c.id === "P2_X22") {
      g.querySelectorAll(".term-group").forEach((tg) => {
        tg.addEventListener("pointerenter", () => setTwinHighlight(tg.dataset.id, true));
        tg.addEventListener("pointerleave", () => setTwinHighlight(tg.dataset.id, false));
      });
    }

    cl.appendChild(g);
    c.g = g;
    c.f = g.querySelector(".gfx");
    c.f.innerHTML = DR[c.type](c);
    c._visSig = getCompVisualSig(c);
    moveComp(c);
  }

  function removeComp(c) {
    if (isLockedByPower()) return;
    if (c.fixed) {
      showMsg(`L'équipement fixe ${c.id} reste monté sur la platine.`);
      return;
    }
    eng.wires = eng.wires.filter((w) => !w.a.startsWith(`${c.id}.`) && !w.b.startsWith(`${c.id}.`));
    selectedWireIdx = -1;
    if (pendingTerm && pendingTerm.startsWith(`${c.id}.`)) pendingTerm = null;
    if (selectedCompId === c.id) selectedCompId = null;
    if (c.g) c.g.remove();
    eng.comps = eng.comps.filter((item) => item !== c);
    Object.keys(pos).forEach((k) => { if (k.startsWith(`${c.id}.`)) delete pos[k]; });
    drawWires();
  }

  function rotateCompById(id) {
    if (!id || isLockedByPower()) return;
    const c = eng.comps.find((k) => k.id === id);
    if (!c || c.fixed) return;
    c.rot = ((c.rot || 0) + 90) % 360;
    moveComp(c);
    drawWires();
  }

  function wirePolylinePoints(w) {
    const pa = pos[w.a];
    const pb = pos[w.b];
    if (!pa || !pb) return [];
    return [pa, ...(w.pts || []), pb];
  }

  function distToSegment(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy;
    if (len2 < 1e-6) return Math.hypot(px - ax, py - ay);
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }

  function closestSegmentIndex(allPts, px, py) {
    let bestSeg = 0;
    let bestDist = Infinity;
    for (let i = 0; i < allPts.length - 1; i += 1) {
      const d = distToSegment(px, py, allPts[i][0], allPts[i][1], allPts[i + 1][0], allPts[i + 1][1]);
      if (d < bestDist) {
        bestDist = d;
        bestSeg = i;
      }
    }
    return bestSeg;
  }

  function snapBendCoords(px, py, prev, next, shiftKey = false) {
    let nx = Math.round(px / 2) * 2;
    let ny = Math.round(py / 2) * 2;
    if (snap90 && !shiftKey) {
      if (prev && Math.abs(nx - prev[0]) < 12) nx = prev[0];
      if (prev && Math.abs(ny - prev[1]) < 12) ny = prev[1];
      if (next && Math.abs(nx - next[0]) < 12) nx = next[0];
      if (next && Math.abs(ny - next[1]) < 12) ny = next[1];
    }
    return [nx, ny];
  }

  function insertBendAt(wireIdx, p, shiftKey = false) {
    const w = eng.wires[wireIdx];
    if (!w) return -1;
    const allPts = wirePolylinePoints(w);
    if (allPts.length < 2) return -1;
    const segIdx = closestSegmentIndex(allPts, p.x, p.y);
    const pt = snapBendCoords(p.x, p.y, allPts[segIdx], allPts[segIdx + 1], shiftKey);
    w.pts = w.pts || [];
    w.pts.splice(segIdx, 0, pt);
    w.custom = true;
    return segIdx;
  }

  function wireSvgPath(pts) {
    if (pts.length < 2) return "";

    if (pts.length === 2) {
      return `M ${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)} L ${pts[1][0].toFixed(1)},${pts[1][1].toFixed(1)}`;
    }
    let d = `M ${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length - 1; i += 1) {
      const prev = pts[i - 1];
      const cur = pts[i];
      const next = pts[i + 1];
      const d1 = Math.hypot(cur[0] - prev[0], cur[1] - prev[1]);
      const d2 = Math.hypot(next[0] - cur[0], next[1] - cur[1]);
      const r = Math.min(6, d1 * 0.35, d2 * 0.35);
      if (r < 1.5) {
        d += ` L ${cur[0].toFixed(1)},${cur[1].toFixed(1)}`;
      } else {
        const p1x = cur[0] - ((cur[0] - prev[0]) / d1) * r;
        const p1y = cur[1] - ((cur[1] - prev[1]) / d1) * r;
        const p2x = cur[0] + ((next[0] - cur[0]) / d2) * r;
        const p2y = cur[1] + ((next[1] - cur[1]) / d2) * r;
        d += ` L ${p1x.toFixed(1)},${p1y.toFixed(1)} Q ${cur[0].toFixed(1)},${cur[1].toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)}`;
      }
    }
    const last = pts[pts.length - 1];
    d += ` L ${last[0].toFixed(1)},${last[1].toFixed(1)}`;
    return d;
  }

  const INDUS_WIRE_COLORS = [
    { col: "#d92626", title: "Rouge (AC / Phase)" },
    { col: "#2563eb", title: "Bleu (DC / Neutre)" },
    { col: "#1b1a17", title: "Noir (Commande)" },
    { col: "#ea580c", title: "Orange (Navette)" },
    { col: "#7c3aed", title: "Violet (Tempo)" },
    { col: "#16a34a", title: "Vert/Jaune (PE)" },
  ];

  function ensureIndusWireBar() {
    const bar = $("wire-bar");
    if (!bar || bar.dataset.enhanced === "1") return bar;
    bar.dataset.enhanced = "1";
    bar.innerHTML = `
      <span class="indus-wire-bar__tag" id="wire-bar-tag">Fil</span>
      <span class="indus-wire-bar__sep" aria-hidden="true"></span>
      <span class="indus-wire-bar__group" id="wire-color-group" aria-label="Couleur du fil"></span>
      <span class="indus-wire-bar__sep" aria-hidden="true"></span>
      <span class="indus-wire-bar__group" aria-label="Forme du câble">
        <span class="indus-wire-bar__lbl">Forme</span>
        <button type="button" data-wire-shape="duct" id="wire-duct-btn" title="Passer proprement par la goulotte">Goulotte</button>
        <button type="button" data-wire-shape="ortho" title="Angles droits 90°">90°</button>
        <button type="button" data-wire-shape="straight" title="Ligne droite">Droit</button>
        <button type="button" data-wire-shape="curve" title="Courbe souple">Courbe</button>
        <button type="button" id="wire-add-bend-btn" title="Ajouter un coude modifiable">+ Coude</button>
        <button type="button" id="wire-snap-btn" class="is-active" title="Aimantation 90° pour les coudes">Snap 90°</button>
      </span>
      <span class="indus-wire-bar__sep" aria-hidden="true"></span>
      <button type="button" id="wire-del-btn" class="is-danger" title="Supprimer ce câble">Supprimer</button>
    `;
    bar.addEventListener("pointerdown", (e) => e.stopPropagation());
    return bar;
  }

  function computeIndusOrtho(pa, pb) {
    const mx = Math.round((pa[0] + pb[0]) / 2);
    const my = Math.round((pa[1] + pb[1]) / 2);
    if (Math.abs(pb[0] - pa[0]) >= Math.abs(pb[1] - pa[1])) {
      return [
        [mx, Math.round(pa[1])],
        [mx, Math.round(pb[1])],
      ];
    }
    return [
      [Math.round(pa[0]), my],
      [Math.round(pb[0]), my],
    ];
  }

  function wireCurvePath(pa, pb, idx) {
    const dx = pb[0] - pa[0];
    const dy = pb[1] - pa[1];
    const dist = Math.hypot(dx, dy);
    const sag = Math.min(72, Math.max(24, dist * 0.24)) + ((idx % 3) - 1) * 8;
    const c1 = [pa[0] + dx * 0.28, pa[1] + dy * 0.28 + sag];
    const c2 = [pa[0] + dx * 0.72, pa[1] + dy * 0.72 + sag];
    return {
      d: `M ${pa[0].toFixed(1)},${pa[1].toFixed(1)} C ${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${pb[0].toFixed(1)},${pb[1].toFixed(1)}`,
      c1,
      c2,
    };
  }

  function updateWireToolbar() {
    const bar = ensureIndusWireBar();
    if (!bar) return;
    const valid = selectedWireIdx >= 0 && selectedWireIdx < eng.wires.length;
    bar.hidden = !valid;
    if (!valid) return;
    const w = eng.wires[selectedWireIdx];
    const tag = $("wire-bar-tag");
    if (tag) tag.textContent = `${w.a} - ${w.b}`;
    const cg = $("wire-color-group");
    if (cg) {
      const curCol = (w.color || "").toLowerCase();
      cg.innerHTML =
        `<span class="indus-wire-bar__lbl">Couleur</span>` +
        INDUS_WIRE_COLORS.map(
          (p) =>
            `<button type="button" class="wire-swatch${curCol === p.col.toLowerCase() ? " is-active" : ""}" data-wire-col="${p.col}" style="background:${p.col}" title="${p.title}" aria-label="${p.title}"></button>`
        ).join("");
    }
    const shape = w.shape || (w.custom ? "ortho" : "duct");
    bar.querySelectorAll("[data-wire-shape]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.wireShape === shape);
    });
    $("wire-snap-btn")?.classList.toggle("is-active", snap90);
    if ($("wire-snap-btn")) $("wire-snap-btn").textContent = snap90 ? "Snap 90°" : "Libre";
  }

  function drawHandles() {
    if (!hl) return;
    if (selectedWireIdx < 0 || selectedWireIdx >= eng.wires.length) {
      hl.innerHTML = "";
      return;
    }
    const w = eng.wires[selectedWireIdx];
    const allPts = wirePolylinePoints(w);
    if (allPts.length < 2) {
      hl.innerHTML = "";
      return;
    }

    let html = "";

    for (let i = 0; i < allPts.length - 1; i += 1) {
      const mx = (allPts[i][0] + allPts[i + 1][0]) / 2;
      const my = (allPts[i][1] + allPts[i + 1][1]) / 2;
      if (Math.hypot(allPts[i + 1][0] - allPts[i][0], allPts[i + 1][1] - allPts[i][1]) > 26) {
        html += `<circle class="wire-handle-mid" data-seg="${i}" cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="4.8"><title>Glisser pour ajouter un angle</title></circle>`;
      }
    }

    (w.pts || []).forEach((pt, idx) => {
      html += `<circle class="wire-handle-pt" data-pt="${idx}" cx="${pt[0].toFixed(1)}" cy="${pt[1].toFixed(1)}" r="6.2"><title>Glisser pour modifier l'angle — 2×clic pour retirer l'angle</title></circle>`;
    });
    hl.innerHTML = html;
  }

  function ferruleSvg(pt, toward, color) {
    const ang = (Math.atan2(toward[1] - pt[1], toward[0] - pt[0]) * 180) / Math.PI;
    return `<g transform="translate(${pt[0].toFixed(1)},${pt[1].toFixed(1)}) rotate(${ang.toFixed(1)})" pointer-events="none">
      <rect x="2.2" y="-2.5" width="7.2" height="5" rx="1.4" fill="${color}" stroke="#1b1a17" stroke-width="0.8"/>
      <rect x="0.8" y="-1.7" width="2.2" height="3.4" rx="0.6" fill="#d4d4d8" stroke="#3f3f46" stroke-width="0.6"/>
    </g>`;
  }

  function drawWires() {
    wl.innerHTML = eng.wires
      .map((w, i) => {
        const pts = wirePolylinePoints(w);
        if (pts.length < 2) return "";
        const col = w.color || w.col || "#d92626";
        w.color = col;
        let d;
        let fA;
        let fB;
        if (w.shape === "curve" && (!w.pts || w.pts.length === 0)) {
          const cv = wireCurvePath(pts[0], pts[pts.length - 1], i);
          d = cv.d;
          fA = ferruleSvg(pts[0], cv.c1, col);
          fB = ferruleSvg(pts[pts.length - 1], cv.c2, col);
        } else if (w.shape === "straight" && (!w.pts || w.pts.length === 0)) {
          d = `M ${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)} L ${pts[pts.length - 1][0].toFixed(1)},${pts[pts.length - 1][1].toFixed(1)}`;
          fA = ferruleSvg(pts[0], pts[pts.length - 1], col);
          fB = ferruleSvg(pts[pts.length - 1], pts[0], col);
        } else {
          d = wireSvgPath(pts);
          fA = ferruleSvg(pts[0], pts[1], col);
          fB = ferruleSvg(pts[pts.length - 1], pts[pts.length - 2], col);
        }
        const sel = i === selectedWireIdx ? "is-selected" : "";
        const peDash = col === "#16a34a" ? `stroke-dasharray="7 4"` : "";
        return `
          <g class="indus-wire-group ${sel}" data-i="${i}">
            <path class="wire-outline" d="${d}"/>
            <path class="wire-path" d="${d}" stroke="${col}" ${peDash}/>
            <path class="wire-gloss" d="${d}" transform="translate(-0.4,-0.6)"/>
            <path class="wire-hit" d="${d}"><title>Clic gauche : couleur et forme du câble — Clic droit : ajouter un coude</title></path>
            ${fA}
            ${fB}
          </g>
        `;
      })
      .join("");

    document.querySelectorAll(".term-group").forEach((tg) => {
      const tid = tg.dataset.id;
      tg.classList.toggle("is-pending", pendingTerm === tid);
      tg.classList.toggle("is-probe-a", meterMode && probeA === tid);
      tg.classList.toggle("is-probe-b", meterMode && probeB === tid);
      tg.classList.toggle("is-full", countWiresAtTerm(tid) >= MAX_WIRES_PER_TERM);
    });

    const wc = $("wire-count");
    if (wc) wc.textContent = `${eng.wires.length} fil${eng.wires.length > 1 ? "s" : ""}`;

    drawHandles();
    updateWireToolbar();
    lastFolioSig = "";
    renderRightFolio();
  }

  const MAX_WIRES_PER_TERM = 2;

  function countWiresAtTerm(termId) {
    let n = 0;
    for (const w of eng.wires) {
      if (w.a === termId || w.b === termId) n += 1;
    }
    return n;
  }

  function addWireBetween(a, b) {
    if (!a || !b || a === b) return;
    if (isLockedByPower()) return;
    const exists = eng.wires.some((w) => (w.a === a && w.b === b) || (w.a === b && w.b === a));
    if (exists) return;
    if (countWiresAtTerm(a) >= MAX_WIRES_PER_TERM) {
      playIndusSound("click");
      showMsg(`Maximum 2 branchements par borne : ${a} est déjà complet.`);
      return;
    }
    if (countWiresAtTerm(b) >= MAX_WIRES_PER_TERM) {
      playIndusSound("click");
      showMsg(`Maximum 2 branchements par borne : ${b} est déjà complet.`);
      return;
    }
    const idx = eng.wires.length;
    const pts = computeDuctRoute(pos[a], pos[b], termDir[a] || "u", termDir[b] || "u", idx);
    eng.wires.push({ a, b, color: wireCol, pts, custom: false });
    selectedWireIdx = -1;
    drawWires();
  }

  let lastFolioSig = "";

  function extractControlBranches() {

    const par = new Map();
    const find = (x) => {
      if (!par.has(x)) par.set(x, x);
      let r = x;
      while (par.get(r) !== r) r = par.get(r);
      return r;
    };
    const union = (a, b) => {
      const ra = find(a);
      const rb = find(b);
      if (ra !== rb) par.set(ra, rb);
    };

    for (const w of eng.wires) union(w.a, w.b);
    const x22Comp = eng.comps.find((c) => c.id === "X22");
    const p2Comp = eng.comps.find((c) => c.id === "P2_X22");
    for (let i = 1; i <= 10; i += 1) {
      if (!x22Comp?.openKnives?.[i] && !p2Comp?.openKnives?.[i]) {
        union(`X22.${i}`, `P2_X22.${i}`);
      }
    }
    for (const c of eng.comps) {
      if (c.bridges && (c.type.startsWith("tb_") || c.type === "p2_x22")) {
        for (const [k, active] of Object.entries(c.bridges)) {
          if (active) union(`${c.id}.${Number(k)}`, `${c.id}.${Number(k) + 1}`);
        }
      }
      if (c.type === "diff" || c.type === "mcb") {
        union(`${c.id}.1`, `${c.id}.2`);
        union(`${c.id}.3`, `${c.id}.4`);
      }
    }

    const netL = find("X21.1");
    const netN = find("X21.4");

    const netX22Tag = new Map();
    for (let i = 1; i <= 10; i += 1) {
      const isWired = eng.wires.some((w) => w.a === `X22.${i}` || w.b === `X22.${i}` || w.a === `P2_X22.${i}` || w.b === `P2_X22.${i}`);
      if (isWired) {
        const root = find(`X22.${i}`);
        if (!netX22Tag.has(root)) netX22Tag.set(root, `X22:${i}`);
      }
    }

    const edges = [];
    const addContact = (u, v, compId, kind, t1, t2) => {
      const nu = find(u);
      const nv = find(v);
      if (nu === nv) return;
      edges.push({ u: nu, v: nv, compId, kind, t1, t2 });
    };

    for (const c of eng.comps) {
      const T = (t) => `${c.id}.${t}`;
      if (c.type === "btn" || c.type === "au") {
        addContact(T(c.terms[0]), T(c.terms[1]), c.id, c.no ? "NO" : "NF", c.terms[0], c.terms[1]);
      } else if (c.type === "contactor") {
        addContact(T("13"), T("14"), c.id, "NO", "13", "14");
        addContact(T("33"), T("34"), c.id, "NO", "33", "34");
        addContact(T("21"), T("22"), c.id, "NF", "21", "22");
        if (c.hasAux) {
          addContact(T("53"), T("54"), c.id, "NO", "53", "54");
          addContact(T("83"), T("84"), c.id, "NO", "83", "84");
          addContact(T("61"), T("62"), c.id, "NF", "61", "62");
          addContact(T("71"), T("72"), c.id, "NF", "71", "72");
        }
      } else if (c.type === "timer") {
        addContact(T("55"), T("56"), c.id, "TNF", "55", "56");
        addContact(T("67"), T("68"), c.id, "TNO", "67", "68");
      } else if (c.type === "thermal") {
        addContact(T("95"), T("96"), c.id, "FNF", "95", "96");
        addContact(T("97"), T("98"), c.id, "FNO", "97", "98");
      }
    }

    const branches = [];
    const coils = eng.comps.filter((c) => c.coils && c.coils.length > 0);
    for (const c of coils) {
      const [ta, tb] = c.coils[0];
      const na = find(`${c.id}.${ta}`);
      const nb = find(`${c.id}.${tb}`);
      let targetNet = null;
      if (nb === netN) targetNet = na;
      else if (na === netN) targetNet = nb;
      else continue;

      const paths = [];
      const dfs = (cur, visN, visC, steps) => {
        if (paths.length >= 6 || steps.length > 7) return;
        if (cur === netL) {
          paths.push([...steps].reverse());
          return;
        }
        for (const e of edges) {
          let nxt = null;
          if (e.v === cur) nxt = e.u;
          else if (e.u === cur) nxt = e.v;
          else continue;
          const cKey = `${e.compId}:${e.t1}`;
          if (visN.has(nxt) || visC.has(cKey)) continue;
          visN.add(nxt);
          visC.add(cKey);
          steps.push({ ...e, x22: netX22Tag.get(nxt) || netX22Tag.get(cur) || "" });
          dfs(nxt, visN, visC, steps);
          steps.pop();
          visC.delete(cKey);
          visN.delete(nxt);
        }
      };
      dfs(targetNet, new Set([targetNet]), new Set(), []);

      if (paths.length > 0) {
        branches.push({ comp: c, paths, x22Coil: netX22Tag.get(targetNet) || "" });
      }
    }
    return { branches, netX22Tag };
  }

  let rightFolioTab = "cmd";

  function renderPowerFolio(folio) {
    const W = 468;
    const H = 356;
    folio.setAttribute("viewBox", `0 0 ${W} ${H}`);

    const pw = eng.power && !eng.tripped;
    const q1 = eng.comps.find((c) => c.type === "mcb");
    const q1On = !q1 || q1.closed;
    const km1 = eng.comps.find((c) => c.id === "KM1");
    const km2 = eng.comps.find((c) => c.id === "KM2");
    const km3 = eng.comps.find((c) => c.id === "KM3");
    const f1 = eng.comps.find((c) => c.type === "thermal");
    const motor = eng.comps.find((c) => c.type === "motor3");

    const km1On = !!(pw && q1On && km1 && km1.on);
    const km2On = !!(pw && q1On && km2 && km2.on);
    const km3On = !!(pw && q1On && km3 && km3.on);
    const f1Trip = !!(f1 && f1.tripped);
    const curA = Number(motor?.currentA || 0);
    const peakA = Number(motor?.peakA || 0);

    const pCols = ["#b91c1c", "#1b1a17", "#7c2d12"];
    const offCol = "#94a3b8";
    const onCol = "#0f6b5e";

    let svg = `
      <defs>
        <pattern id="indusPwrGrid" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.6" fill="#d6d0c4" opacity="0.65"/>
        </pattern>
      </defs>
      <rect x="0" y="0" width="${W}" height="${H}" fill="#fbfaf6"/>
      <rect x="4" y="22" width="${W - 8}" height="${H - 26}" rx="4" fill="url(#indusPwrGrid)" stroke="#e2ddd2" stroke-width="1"/>
      <rect x="0" y="0" width="${W}" height="20" fill="#f3f0e8" stroke="#e3ded3" stroke-width="1"/>
      <text x="10" y="13.5" fill="#0f6b5e" font-size="9" font-weight="700" font-family="monospace">SCHÉMA DE PUISSANCE TRIPHASÉ 400 V — ${labKind === "tp2" ? "2 SENS (KM1/KM2)" : "ÉTOILE-TRIANGLE (Y → Δ)"}</text>
    `;

    const busY = [36, 46, 56, 66];
    const busLbl = ["L1", "L2", "L3", "PE"];
    const busCol = [pw ? "#b91c1c" : "#94a3b8", pw ? "#1b1a17" : "#94a3b8", pw ? "#7c2d12" : "#94a3b8", "#16a34a"];
    busY.forEach((by, i) => {
      svg += `<line x1="34" y1="${by}" x2="${W - 18}" y2="${by}" stroke="${busCol[i]}" stroke-width="${i === 3 ? 1.5 : 2}" ${i === 3 ? 'stroke-dasharray="6 3"' : ""}/>`;
      svg += `<text x="10" y="${by + 3.2}" fill="${busCol[i]}" font-size="8.2" font-family="monospace" font-weight="800">${busLbl[i]}</text>`;
    });

    const draw3PoleContact = (xs, y, closed, label, active) => {
      const col = active ? onCol : "#1b1a17";
      let s = `<line x1="${xs[0] - 8}" y1="${y + 9}" x2="${xs[2] + 4}" y2="${y + 9}" stroke="#64748b" stroke-width="1" stroke-dasharray="3 2"/>`;
      xs.forEach((px) => {
        s += `<line x1="${px}" y1="${y + 18}" x2="${closed ? px - 1 : px - 7}" y2="${y + 1}" stroke="${col}" stroke-width="2.1" stroke-linecap="round"/>`;
      });
      s += `<text x="${xs[0] - 12}" y="${y + 13}" text-anchor="end" fill="${active ? onCol : "#1b1a17"}" font-size="9" font-weight="800">${label}</text>`;
      return s;
    };

    const drawThermal3 = (xs, y, tripped) => {
      const col = tripped ? "#dc2626" : "#b45309";
      let s = `<line x1="${xs[0] - 8}" y1="${y + 10}" x2="${xs[2] + 4}" y2="${y + 10}" stroke="#94a3b8" stroke-width="0.9" stroke-dasharray="2 2"/>`;
      xs.forEach((px) => {
        s += `<path d="M ${px},${y} v4 h5 v10 h-5 v4" fill="none" stroke="${col}" stroke-width="1.8"/>`;
      });
      s += `<text x="${xs[0] - 12}" y="${y + 13}" text-anchor="end" fill="${col}" font-size="9" font-weight="800">F1</text>`;
      return s;
    };

    if (labKind === "tp2") {

      const x1 = [110, 146, 182];
      const x2 = [258, 294, 330];
      const mActive = (km1On || km2On) && !f1Trip;

      x1.forEach((px, i) => {
        svg += `<circle cx="${px}" cy="${busY[i]}" r="2.6" fill="${busCol[i]}"/>`;
        svg += `<line x1="${px}" y1="${busY[i]}" x2="${px}" y2="86" stroke="${pw ? pCols[i] : offCol}" stroke-width="1.8"/>`;
        svg += `<line x1="${px}" y1="104" x2="${px}" y2="146" stroke="${pw && q1On ? pCols[i] : offCol}" stroke-width="1.8"/>`;
      });
      svg += draw3PoleContact(x1, 86, q1On, "Q1", pw && q1On);

      x1.forEach((px, i) => {
        const ty = 114 + i * 7;
        svg += `<circle cx="${px}" cy="${ty}" r="2.3" fill="${pw && q1On ? pCols[i] : offCol}"/>`;
        svg += `<path d="M ${px},${ty} H ${x2[i]} V 146" fill="none" stroke="${pw && q1On ? pCols[i] : offCol}" stroke-width="1.55"/>`;
      });

      svg += draw3PoleContact(x1, 146, km1On, "KM1", km1On);
      svg += draw3PoleContact(x2, 146, km2On, "KM2", km2On);

      const mapKm2 = [2, 1, 0];
      x1.forEach((px, i) => {
        const col1 = km1On ? onCol : offCol;
        svg += `<line x1="${px}" y1="164" x2="${px}" y2="216" stroke="${col1}" stroke-width="${km1On ? 2.1 : 1.5}"/>`;
        const col2 = km2On ? "#d97706" : offCol;
        const dstX = x1[mapKm2[i]];
        const jy = 180 + i * 8;
        svg += `<path d="M ${x2[i]},164 V ${jy} H ${dstX}" fill="none" stroke="${col2}" stroke-width="${km2On ? 2.1 : 1.45}"/>`;
        svg += `<circle cx="${dstX}" cy="${jy}" r="2.3" fill="${km2On ? "#d97706" : offCol}"/>`;
      });

      svg += drawThermal3(x1, 216, f1Trip);
      x1.forEach((px, i) => {
        const col = mActive ? (km2On ? "#d97706" : onCol) : offCol;
        svg += `<line x1="${px}" y1="234" x2="${px}" y2="274" stroke="${col}" stroke-width="${mActive ? 2.2 : 1.6}"/>`;
        svg += `<text x="${px - 4}" y="264" text-anchor="end" fill="#64748b" font-size="7" font-family="monospace">${["U1", "V1", "W1"][i]}</text>`;
      });

      const mCol = f1Trip ? "#dc2626" : mActive ? (km2On ? "#d97706" : onCol) : "#475569";
      svg += `
        <path d="M 380,66 V 298 H 176" fill="none" stroke="#16a34a" stroke-width="1.4" stroke-dasharray="5 3"/>
        <circle cx="146" cy="298" r="24" fill="${mActive ? "#eaf4f2" : "#ffffff"}" stroke="${mCol}" stroke-width="2.2"/>
        <text x="146" y="295" text-anchor="middle" fill="#1b1a17" font-size="11" font-weight="800">M</text>
        <text x="146" y="308" text-anchor="middle" fill="${mCol}" font-size="8.5" font-family="monospace" font-weight="700">3~</text>
      `;
    } else {

      const xL = [92, 128, 164];
      const xD = [234, 270, 306];
      const xY = [358, 390, 422];
      const runY = km1On && km2On && !km3On && !f1Trip;
      const runD = km1On && km3On && !km2On && !f1Trip;
      const mActive = runY || runD;

      xL.forEach((px, i) => {
        svg += `<circle cx="${px}" cy="${busY[i]}" r="2.6" fill="${busCol[i]}"/>`;
        svg += `<line x1="${px}" y1="${busY[i]}" x2="${px}" y2="82" stroke="${pw ? pCols[i] : offCol}" stroke-width="1.8"/>`;
        svg += `<line x1="${px}" y1="100" x2="${px}" y2="128" stroke="${pw && q1On ? pCols[i] : offCol}" stroke-width="1.8"/>`;
      });
      svg += draw3PoleContact(xL, 82, q1On, "Q1", pw && q1On);
      svg += draw3PoleContact(xL, 128, km1On, "KM1", km1On);

      xL.forEach((px, i) => {
        svg += `<line x1="${px}" y1="146" x2="${px}" y2="170" stroke="${km1On ? onCol : offCol}" stroke-width="${km1On ? 2 : 1.5}"/>`;
        svg += `<line x1="${px}" y1="188" x2="${px}" y2="220" stroke="${km1On && !f1Trip ? onCol : offCol}" stroke-width="${km1On && !f1Trip ? 2.1 : 1.5}"/>`;
        svg += `<text x="${px - 4}" y="212" text-anchor="end" fill="#64748b" font-size="6.8" font-family="monospace">${["U1", "V1", "W1"][i]}</text>`;
      });
      svg += drawThermal3(xL, 170, f1Trip);

      xL.forEach((px, i) => {
        const ty = 104 + i * 6;
        svg += `<circle cx="${px}" cy="${ty}" r="2.2" fill="${pw && q1On ? pCols[i] : offCol}"/>`;
        svg += `<path d="M ${px},${ty} H ${xD[i]} V 128" fill="none" stroke="${pw && q1On ? pCols[i] : offCol}" stroke-width="1.5"/>`;
      });
      svg += draw3PoleContact(xD, 128, km3On, "KM3(Δ)", km3On);

      const yCol = runY ? "#0284c7" : offCol;
      svg += `<line x1="${xY[0]}" y1="118" x2="${xY[2]}" y2="118" stroke="${yCol}" stroke-width="2.4"/>`;
      xY.forEach((px) => {
        svg += `<line x1="${px}" y1="118" x2="${px}" y2="128" stroke="${yCol}" stroke-width="1.8"/>`;
      });
      svg += draw3PoleContact(xY, 128, km2On, "KM2(Y)", km2On);

      xL.forEach((px, i) => {
        const by = 278 + i * 9;
        const cBot = runY ? "#0284c7" : runD ? "#d97706" : offCol;
        svg += `<line x1="${px}" y1="264" x2="${px}" y2="${by}" stroke="${cBot}" stroke-width="${mActive ? 2 : 1.45}"/>`;
        svg += `<text x="${px - 4}" y="274" text-anchor="end" fill="#64748b" font-size="6.8" font-family="monospace">${["W2", "U2", "V2"][i]}</text>`;
        svg += `<path d="M ${px},${by} H ${xY[i]} V 146" fill="none" stroke="${runY ? "#0284c7" : offCol}" stroke-width="${runY ? 2 : 1.35}"/>`;
        svg += `<path d="M ${xD[i]},146 V ${by}" fill="none" stroke="${runD ? "#d97706" : offCol}" stroke-width="${runD ? 2.1 : 1.4}"/>`;
        svg += `<circle cx="${xD[i]}" cy="${by}" r="2.3" fill="${runD ? "#d97706" : offCol}"/>`;
      });

      const mCol = f1Trip ? "#dc2626" : runY ? "#0284c7" : runD ? "#d97706" : "#475569";
      svg += `
        <circle cx="128" cy="242" r="22" fill="${mActive ? "#eaf4f2" : "#ffffff"}" stroke="${mCol}" stroke-width="2.2"/>
        <text x="128" y="240" text-anchor="middle" fill="#1b1a17" font-size="10.5" font-weight="800">M</text>
        <text x="128" y="252" text-anchor="middle" fill="${mCol}" font-size="8" font-family="monospace" font-weight="700">3~ ${runY ? "Y" : runD ? "Δ" : ""}</text>
      `;
    }

    svg += `
      <rect x="242" y="306" width="212" height="38" rx="6" fill="#181715" stroke="#334155" stroke-width="1.1"/>
      <text x="252" y="321" fill="#94a3b8" font-size="7.5" font-family="monospace" font-weight="700">M3~ : ${motor?.mode || "ARRÊT"}</text>
      <text x="444" y="321" text-anchor="end" fill="${curA > 20 ? "#fca5a5" : "#6ee7b7"}" font-size="8.6" font-family="monospace" font-weight="800">I = ${curA.toFixed(1)} A</text>
      <text x="252" y="336" fill="#fbbf24" font-size="7.2" font-family="monospace">Pic mesuré : ${peakA.toFixed(1)} A</text>
      <text x="444" y="336" text-anchor="end" fill="#cbd5e1" font-size="7.2" font-family="monospace">${labKind === "tp3" ? "Y: ~14A (÷3) vs Dir: 42A" : "In = 7.2 A — Direct"}</text>
    `;

    folio.innerHTML = svg;
  }

  function renderRightFolio() {
    const folio = $("folio-svg");
    const xrefBox = $("eq-readonly");
    if (!folio) return;

    if (showMotor && rightFolioTab === "pwr") {
      renderPowerFolio(folio);
      return;
    }

    const { branches } = extractControlBranches();
    const totalCols = Math.max(1, branches.reduce((acc, b) => acc + b.paths.length, 0));
    const colW = 96;
    const W = Math.max(468, 92 + totalCols * colW);
    const H = 356;
    folio.setAttribute("viewBox", `0 0 ${W} ${H}`);

    const pw = eng.power && !eng.tripped;
    const topY = 44;
    const botY = 282;

    let svg = `
      <defs>
        <pattern id="indusFolioGrid" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.6" fill="#d6d0c4" opacity="0.65"/>
        </pattern>
      </defs>
      <rect x="0" y="0" width="${W}" height="${H}" fill="#fbfaf6"/>
      <rect x="4" y="22" width="${W - 8}" height="${H - 26}" rx="4" fill="url(#indusFolioGrid)" stroke="#e2ddd2" stroke-width="1"/>
      <rect x="0" y="0" width="${W}" height="20" fill="#f3f0e8" stroke="#e3ded3" stroke-width="1"/>
      <text x="10" y="13.5" fill="#0f6b5e" font-size="9" font-weight="700" font-family="monospace">SCHÉMA DE COMMANDE — BORNES &amp; BORNIERS</text>
      <line x1="38" y1="${topY}" x2="${W - 16}" y2="${topY}" stroke="${pw ? "#dc2626" : "#b91c1c"}" stroke-width="2.4"/>
      <text x="8" y="${topY + 4}" fill="#b91c1c" font-size="9.5" font-family="monospace" font-weight="800">L / +</text>
      <line x1="38" y1="${botY}" x2="${W - 16}" y2="${botY}" stroke="#1d4ed8" stroke-width="2.4"/>
      <text x="8" y="${botY + 4}" fill="#1d4ed8" font-size="9.5" font-family="monospace" font-weight="800">N / −</text>
    `;

    if (!branches.length) {
      svg += `
        <rect x="34" y="122" width="${W - 68}" height="82" rx="8" fill="#ffffff" stroke="#cfd5dd" stroke-width="1.2" stroke-dasharray="5 5"/>
        <text x="${W / 2}" y="156" text-anchor="middle" fill="#57534c" font-size="11.5" font-weight="700">
          Câblez depuis X21 (1:L, 4:N) via Q0/Q1, boutons et contacteurs.
        </text>
        <text x="${W / 2}" y="176" text-anchor="middle" fill="#868077" font-size="9.4" font-family="monospace">
          Les colonnes et borniers X22 apparaîtront automatiquement ici.
        </text>
      `;
      folio.innerHTML = svg;
      if (xrefBox) xrefBox.textContent = "En attente d'une branche complète L → commande → bobine/voyant → N.";
      return;
    }

    const xrefs = new Map();
    let colNum = 1;
    const renderedCols = [];
    branches.forEach((b) => {
      b.paths.forEach((steps, pIdx) => {
        const colTag = String(colNum).padStart(2, "0");
        steps.forEach((st) => {
          if (!xrefs.has(st.compId)) xrefs.set(st.compId, { no: [], nf: [] });
          const rec = xrefs.get(st.compId);
          const isNF = st.kind === "NF" || st.kind === "TNF" || st.kind === "FNF";
          const entry = `${st.t1}-${st.t2} (col.${colTag})`;
          if (isNF) {
            if (!rec.nf.includes(entry)) rec.nf.push(entry);
          } else if (!rec.no.includes(entry)) {
            rec.no.push(entry);
          }
        });
        renderedCols.push({ branch: b, steps, pIdx, colNum, colTag });
        colNum += 1;
      });
    });

    let curX = 76;
    const branchStartX = new Map();

    renderedCols.forEach(({ branch, steps, pIdx, colTag }) => {
      const x = curX;
      if (pIdx === 0) branchStartX.set(branch, x);
      const isCoilOn = pw && !!branch.comp.on;
      const lineCol = isCoilOn ? "#0f6b5e" : "#1b1a17";

      svg += `
        <line x1="${x + colW / 2}" y1="22" x2="${x + colW / 2}" y2="${H - 4}" stroke="#ece7dc" stroke-width="0.9"/>
        <rect x="${x - 11}" y="24" width="22" height="12" rx="3" fill="#f3f0e8" stroke="#dcd7cb" stroke-width="0.8"/>
        <text x="${x}" y="33" text-anchor="middle" fill="#57534c" font-size="8" font-family="monospace" font-weight="700">${colTag}</text>
        <circle cx="${x}" cy="${topY}" r="2.7" fill="${pw ? "#dc2626" : "#b91c1c"}"/>
      `;

      let y = topY;
      const avail = 182;
      const stepH = steps.length ? Math.min(50, avail / Math.max(1, steps.length)) : 44;
      let pathAlive = pw;

      steps.forEach((st) => {
        const ny = y + 15;
        const srcComp = eng.comps.find((k) => k.id === st.compId);
        const isNF = st.kind === "NF" || st.kind === "TNF" || st.kind === "FNF";
        const isTempo = st.kind === "TNF" || st.kind === "TNO";
        const isThermal = st.kind === "FNF" || st.kind === "FNO";
        let closed = false;
        if (srcComp) {
          if (srcComp.type === "btn" || srcComp.type === "au") closed = srcComp.no ? !!srcComp.pressed : !srcComp.pressed;
          else if (srcComp.type === "contactor") closed = isNF ? !(srcComp.on || srcComp.manualPush) : !!(srcComp.on || srcComp.manualPush);
          else if (srcComp.type === "timer") closed = isNF ? !srcComp.timedOut : !!srcComp.timedOut;
          else if (srcComp.type === "thermal") closed = isNF ? !srcComp.tripped : !!srcComp.tripped;
        }
        const preCol = pathAlive ? "#dc2626" : "#1b1a17";
        const afterAlive = pathAlive && closed;
        const cCol = afterAlive ? "#0f6b5e" : "#1b1a17";

        svg += `<line x1="${x}" y1="${y}" x2="${x}" y2="${ny}" stroke="${preCol}" stroke-width="${pathAlive ? 2 : 1.55}"/>`;
        if (st.x22) {
          svg += `<circle cx="${x}" cy="${y + 7}" r="2.7" fill="#ffffff" stroke="#0f6b5e" stroke-width="1.35"/>
                  <text x="${x + 6}" y="${y + 9.5}" text-anchor="start" fill="#0f6b5e" font-size="6.8" font-family="monospace" font-weight="700">${st.x22}</text>`;
        }

        let actuatorSvg = "";
        if (srcComp?.type === "au") {
          actuatorSvg = `<line x1="${x - 16}" y1="${ny + 9}" x2="${x - 5}" y2="${ny + 9}" stroke="#475569" stroke-width="1.1" stroke-dasharray="2,1.5"/>
                         <path d="M${x - 16},${ny + 4} A5,5 0 0,0 ${x - 16},${ny + 14} Z" fill="#fee2e2" stroke="#dc2626" stroke-width="1.2"/>`;
        } else if (srcComp?.type === "btn") {
          actuatorSvg = `<line x1="${x - 15}" y1="${ny + 9}" x2="${x - 5}" y2="${ny + 9}" stroke="#475569" stroke-width="1.1" stroke-dasharray="2,1.5"/>
                         <path d="M${x - 18},${ny + 5} H${x - 15} V${ny + 13} H${x - 18}" fill="none" stroke="#334155" stroke-width="1.4"/>`;
        } else if (isTempo) {

          actuatorSvg = `<line x1="${x - 13}" y1="${ny + 9}" x2="${x - 5}" y2="${ny + 9}" stroke="#b45309" stroke-width="1.1"/>
                         <path d="M${x - 13},${ny + 4} A5.5,5.5 0 0,0 ${x - 13},${ny + 14}" fill="none" stroke="#b45309" stroke-width="1.5"/>`;
        } else if (isThermal) {

          actuatorSvg = `<path d="M${x - 16},${ny + 6} h4 v6 h4 v-3 h3" fill="none" stroke="#b45309" stroke-width="1.25"/>`;
        }

        svg += `
          <text x="${x - 6}" y="${ny + 2.5}" text-anchor="end" fill="#64748b" font-size="6.8" font-family="monospace">${st.t1}</text>
          <text x="${x - 6}" y="${ny + 21}" text-anchor="end" fill="#64748b" font-size="6.8" font-family="monospace">${st.t2}</text>
          ${isNF ? `<line x1="${x}" y1="${ny}" x2="${x + 5.5}" y2="${ny}" stroke="${cCol}" stroke-width="1.7"/>` : ""}
          <line x1="${x}" y1="${ny + 18}" x2="${closed ? x + (isNF ? 3.2 : -1.2) : x - 8}" y2="${ny + 1}" stroke="${cCol}" stroke-width="2.1" stroke-linecap="round"/>
          ${actuatorSvg}
          <text x="${x + 9}" y="${ny + 12.5}" fill="#1b1a17" font-size="8.8" font-weight="800">${st.compId}</text>
        `;
        pathAlive = afterAlive;
        y = ny + stepH - 15;
      });

      const coilTopY = botY - 52;
      const tailCol = pathAlive ? "#0f6b5e" : "#1b1a17";
      if (pIdx === 0) {
        svg += `<line x1="${x}" y1="${y}" x2="${x}" y2="${coilTopY}" stroke="${isCoilOn ? "#0f6b5e" : tailCol}" stroke-width="${isCoilOn ? 2 : 1.6}"/>`;
        if (branch.comp.type === "lamp") {
          svg += `
            <text x="${x - 16}" y="${coilTopY + 7}" text-anchor="end" fill="#64748b" font-size="6.8" font-family="monospace">X1</text>
            <text x="${x - 16}" y="${coilTopY + 26}" text-anchor="end" fill="#64748b" font-size="6.8" font-family="monospace">X2</text>
            <circle cx="${x}" cy="${coilTopY + 14}" r="13.5" fill="${isCoilOn ? branch.comp.color : "#ffffff"}" stroke="#1b1a17" stroke-width="1.8"/>
            <line x1="${x - 9.5}" y1="${coilTopY + 4.5}" x2="${x + 9.5}" y2="${coilTopY + 23.5}" stroke="#1b1a17" stroke-width="1.4"/>
            <line x1="${x + 9.5}" y1="${coilTopY + 4.5}" x2="${x - 9.5}" y2="${coilTopY + 23.5}" stroke="#1b1a17" stroke-width="1.4"/>
            <text x="${x + 18}" y="${coilTopY + 17}" fill="#1b1a17" font-size="9.2" font-weight="800">${branch.comp.id}</text>
            <line x1="${x}" y1="${coilTopY + 27.5}" x2="${x}" y2="${botY}" stroke="#1d4ed8" stroke-width="1.7"/>
            <circle cx="${x}" cy="${botY}" r="2.7" fill="#1d4ed8"/>
          `;
        } else {
          const isT = branch.comp.type === "timer";
          svg += `
            <rect x="${x - 17}" y="${coilTopY + 2}" width="34" height="23" fill="${isCoilOn ? "#fef08a" : "#ffffff"}" stroke="#1b1a17" stroke-width="1.8"/>
            ${isT ? `<line x1="${x - 17}" y1="${coilTopY + 2}" x2="${x - 6}" y2="${coilTopY + 25}" stroke="#1b1a17" stroke-width="1.15"/><line x1="${x - 6}" y1="${coilTopY + 2}" x2="${x - 17}" y2="${coilTopY + 25}" stroke="#1b1a17" stroke-width="1.15"/><line x1="${x - 6}" y1="${coilTopY + 2}" x2="${x - 6}" y2="${coilTopY + 25}" stroke="#1b1a17" stroke-width="1.15"/>` : ""}
            <text x="${x - 21}" y="${coilTopY + 8}" text-anchor="end" fill="#64748b" font-size="6.8" font-family="monospace">A1</text>
            <text x="${x - 21}" y="${coilTopY + 25}" text-anchor="end" fill="#64748b" font-size="6.8" font-family="monospace">A2</text>
            <text x="${x + 21}" y="${coilTopY + 15}" fill="#1b1a17" font-size="9.2" font-weight="800">${branch.comp.id}</text>
            ${isT ? `<text x="${x + 21}" y="${coilTopY + 25}" fill="#b45309" font-size="7.2" font-family="monospace" font-weight="700">${branch.comp.delay}s</text>` : ""}
            <line x1="${x}" y1="${coilTopY + 25}" x2="${x}" y2="${botY}" stroke="#1d4ed8" stroke-width="1.7"/>
            <circle cx="${x}" cy="${botY}" r="2.7" fill="#1d4ed8"/>
          `;

          const ref = xrefs.get(branch.comp.id);
          if (ref && (ref.no.length || ref.nf.length)) {
            const py = botY + 14;
            const fmtRef = (s) => s.replace(" (col.", " / ").replace(")", "");
            const noList = ref.no.slice(0, 3).map(fmtRef);
            const nfList = ref.nf.slice(0, 3).map(fmtRef);
            const rows = Math.max(1, noList.length, nfList.length);
            const pH = 14 + rows * 10;
            svg += `
              <line x1="${x - 36}" y1="${py}" x2="${x + 36}" y2="${py}" stroke="#0f6b5e" stroke-width="1.3"/>
              <line x1="${x}" y1="${py}" x2="${x}" y2="${py + pH}" stroke="#0f6b5e" stroke-width="1.3"/>
              <text x="${x - 5}" y="${py + 10}" text-anchor="end" fill="#0f6b5e" font-size="7.2" font-family="monospace" font-weight="800">NO</text>
              <text x="${x + 5}" y="${py + 10}" text-anchor="start" fill="#b45309" font-size="7.2" font-family="monospace" font-weight="800">NF</text>
              ${(noList.length ? noList : ["—"]).map((txt, ri) => `<text x="${x - 5}" y="${py + 21 + ri * 10}" text-anchor="end" fill="#1b1a17" font-size="6.8" font-family="monospace">${txt}</text>`).join("")}
              ${(nfList.length ? nfList : ["—"]).map((txt, ri) => `<text x="${x + 5}" y="${py + 21 + ri * 10}" text-anchor="start" fill="#1b1a17" font-size="6.8" font-family="monospace">${txt}</text>`).join("")}
            `;
          }
        }
      } else {
        const sx = branchStartX.get(branch);
        svg += `<line x1="${x}" y1="${y}" x2="${x}" y2="${coilTopY - 8}" stroke="${tailCol}" stroke-width="${pathAlive ? 2 : 1.6}"/>
                <line x1="${x}" y1="${coilTopY - 8}" x2="${sx}" y2="${coilTopY - 8}" stroke="${lineCol}" stroke-width="${isCoilOn ? 2 : 1.6}"/>
                <circle cx="${sx}" cy="${coilTopY - 8}" r="2.8" fill="${lineCol}"/>`;
      }

      curX += colW;
    });

    folio.innerHTML = svg;

    if (xrefBox) {
      const lines = [];
      for (const [cid, rec] of xrefs.entries()) {
        if (cid.startsWith("KM") || cid.startsWith("KT")) {
          lines.push(`Contacts ${cid} → NO: ${rec.no.join(", ") || "—"} | NF: ${rec.nf.join(", ") || "—"}`);
        }
      }
      const usedX22 = [];
      for (let i = 1; i <= 10; i += 1) {
        if (eng.wires.some((w) => w.a === `X22.${i}` || w.b === `X22.${i}` || w.a === `P2_X22.${i}` || w.b === `P2_X22.${i}`)) {
          usedX22.push(`X22:${i}`);
        }
      }
      if (usedX22.length) lines.push(`Bornier utilisé : ${usedX22.join(" — ")}`);
      const activeBridges = [];
      const openKnivesList = [];
      for (const c of eng.comps) {
        if (c.type.startsWith("tb_") || c.type === "p2_x22") {
          for (const [k, on] of Object.entries(c.bridges || {})) {
            if (on) activeBridges.push(`${c.id}:${k}-${Number(k) + 1}`);
          }
          for (const [k, open] of Object.entries(c.openKnives || {})) {
            if (open) openKnivesList.push(`${c.id}:${k}`);
          }
        }
      }
      if (activeBridges.length) lines.push(`Pontages : ${activeBridges.join(" — ")}`);
      if (openKnivesList.length) lines.push(`Sectionneurs ouverts : ${openKnivesList.join(" — ")}`);
      xrefBox.textContent = lines.length ? lines.join("\n") : "Aucune bobine avec contacts croisés détectée pour l'instant.";
    }
  }

  let activeCat = "all";
  let autoCount = 0;

  const AUX_TERM_LIST = ["53", "61", "71", "83", "54", "62", "72", "84"];

  function refreshCompNode(comp) {
    if (comp.g) comp.g.remove();
    for (const t of AUX_TERM_LIST) {
      delete pos[`${comp.id}.${t}`];
      delete termDir[`${comp.id}.${t}`];
    }
    placeComp(comp, comp.x, comp.y);
  }

  function findContactorAtPoint(px, py) {
    for (const k of eng.comps) {
      if (k.type !== "contactor") continue;
      const G = k.G || geo(k);
      if (px >= k.x - 18 && px <= k.x + G.w + 18 && py >= k.y - 18 && py <= k.y + G.h + 18) {
        return k;
      }
    }
    return null;
  }

  function attachAuxToContactor(comp) {
    if (isLockedByPower()) return;
    if (!comp || comp.type !== "contactor") return;
    if (comp.hasAux) {
      showMsg(`${comp.id} possède déjà un bloc auxiliaire.`);
      return;
    }
    comp.hasAux = true;
    comp.terms = ["A1", "13", "21", "33", "A2", "14", "22", "34", ...AUX_TERM_LIST];
    selectedCompId = comp.id;
    refreshCompNode(comp);
    playIndusSound("contactor_on");
    showMsg(`Bloc auxiliaire clipsé sur ${comp.id} (53-54, 61-62, 71-72, 83-84).`);
    drawWires();
  }

  function detachAuxFromContactor(comp) {
    if (isLockedByPower()) return;
    if (!comp || comp.type !== "contactor" || !comp.hasAux) return;
    comp.hasAux = false;
    comp.terms = ["A1", "13", "21", "33", "A2", "14", "22", "34"];
    const auxIds = new Set(AUX_TERM_LIST.map((t) => `${comp.id}.${t}`));
    eng.wires = eng.wires.filter((w) => !auxIds.has(w.a) && !auxIds.has(w.b));
    if (pendingTerm && auxIds.has(pendingTerm)) pendingTerm = null;
    refreshCompNode(comp);
    playIndusSound("contactor_off");
    showMsg(`Bloc auxiliaire retiré de ${comp.id}.`);
    drawWires();
  }

  function smartPlaceFromPalette(item) {
    if (isLockedByPower()) return;
    if (item.attachTo === "contactor") {
      const sel = eng.comps.find((k) => k.id === selectedCompId && k.type === "contactor" && !k.hasAux);
      const target = sel || eng.comps.find((k) => k.type === "contactor" && !k.hasAux);
      if (target) {
        attachAuxToContactor(target);
      } else if (eng.comps.some((k) => k.type === "contactor")) {
        showMsg("Tous les contacteurs ont déjà un bloc auxiliaire.");
      } else {
        showMsg("Placez d'abord un contacteur (KM) sur le rail.");
      }
      return;
    }
    const { id, num } = nextUniqueId(item.prefix);
    const comp = item.create(id, num);
    const G = geo(comp);
    let x;
    let y;
    if (comp.type === "btn" || comp.type === "au" || comp.type === "lamp") {

      const idx = eng.comps.filter((k) => k.type === "btn" || k.type === "au" || k.type === "lamp").length;
      x = 56 + (idx % 2) * 118;
      y = 92 + Math.floor(idx / 2) * 76;
    } else if (comp.type === "diff" || comp.type === "mcb") {
      x = 420 + (autoCount % 4) * 125;
      y = 117;
    } else {

      const din2 = eng.comps.filter((k) => k.type === "contactor" || k.type === "timer" || k.type === "thermal").length;
      x = 412 + (din2 % 4) * 155;
      y = 327;
    }
    autoCount += 1;
    eng.comps.push(comp);
    selectedCompId = comp.id;
    placeComp(comp, Math.round(x / 4) * 4, Math.round(y / 4) * 4);
    drawWires();
  }

  function renderCategories() {
    const wrap = $("pal-cats");
    if (!wrap) return;
    wrap.innerHTML = categories
      .map((cat) => `<button type="button" class="cat-btn ${cat.id === activeCat ? "is-active" : ""}" data-cat="${cat.id}">${cat.label}</button>`)
      .join("");
    wrap.querySelectorAll(".cat-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCat = btn.dataset.cat;
        renderCategories();
        renderPalette();
      });
    });
  }

  function renderPalette() {
    const pl = $("pl");
    if (!pl) return;
    const items = catalog.filter((item) => activeCat === "all" || item.cat === activeCat);
    pl.innerHTML = items
      .map((item) => {
        const sample = item.create(`${item.prefix}1`, 1);
        const G = geo(sample);
        const pad = 12;
        return `
          <div class="pal-card" data-key="${item.key}" title="Glisser ou cliquer : ${item.name}">
            <div class="pal-card__preview">
              <svg viewBox="${-pad} ${-pad} ${G.w + pad * 2} ${G.h + pad * 2}" aria-hidden="true">${DR[sample.type](sample)}</svg>
            </div>
            <div class="pal-card__name">${item.name}</div>
            <div class="pal-card__desc">${item.desc}</div>
          </div>
        `;
      })
      .join("");
  }

  $("pl")?.addEventListener("pointerdown", (e) => {
    const card = e.target.closest(".pal-card");
    if (!card || e.button !== 0) return;
    e.preventDefault();
    const item = catalog.find((k) => k.key === card.dataset.key);
    if (!item) return;
    const { id, num } = nextUniqueId(item.prefix);
    const comp = item.create(id, num);
    const G = geo(comp);
    palDragging = { item, comp, G, startX: e.clientX, startY: e.clientY, moved: false };
  });

  function termAtPoint(clientX, clientY) {
    const els = document.elementsFromPoint(clientX, clientY);
    for (const el of els) {
      const tg = el.closest && el.closest(".term-group");
      if (tg) return tg;
    }
    return null;
  }

  function updateMeterReadout() {
    const lcd = $("meter-lcd");
    const info = $("meter-info");
    if (!lcd || !info) return;
    if (!probeA) {
      info.textContent = "Pointe 1 : cliquez une borne";
      lcd.textContent = "— Ω";
      lcd.classList.remove("is-short");
      return;
    }
    if (!probeB) {
      info.textContent = `Pointe 1 : ${probeA} — cliquez pointe 2`;
      lcd.textContent = "Attente…";
      lcd.classList.remove("is-short");
      return;
    }
    const res = eng.measureContinuity(probeA, probeB);
    info.textContent = `${probeA} ↔ ${probeB}`;
    lcd.textContent = res.label;
    lcd.classList.toggle("is-short", res.status === "BIP" && ((probeA === "X21.1" && probeB === "X21.4") || (probeA === "X21.4" && probeB === "X21.1")));
    if (res.status === "BIP" && lastMeterStatus !== "BIP") {
      playIndusSound("beep");
    }
    lastMeterStatus = res.status;
  }

  let pointerDownPos = { x: 0, y: 0 };
  let hasMovedComp = false;
  let dragTermMoved = false;

  sv.addEventListener("pointerdown", (e) => {
    if (e.button === 1 || spacePressed) {
      e.preventDefault();
      isPanning = true;
      const sp = screenToSvgRoot(e.clientX, e.clientY);
      panStart = { x: sp.x - panX, y: sp.y - panY };
      return;
    }

    if (e.button === 2) {
      const hPt = e.target.closest(".wire-handle-pt");
      if (hPt && selectedWireIdx >= 0) {
        suppressNextContextMenu = true;
        if (isLockedByPower()) return;
        e.preventDefault();
        e.stopPropagation();
        draggingHandle = { wireIdx: selectedWireIdx, ptIdx: Number(hPt.dataset.pt) };
        return;
      }

      const hMid = e.target.closest(".wire-handle-mid");
      if (hMid && selectedWireIdx >= 0) {
        suppressNextContextMenu = true;
        if (isLockedByPower()) return;
        e.preventDefault();
        e.stopPropagation();
        const segIdx = Number(hMid.dataset.seg);
        const w = eng.wires[selectedWireIdx];
        const p = svgPt(e);
        const allPts = wirePolylinePoints(w);
        const snapped = snapBendCoords(p.x, p.y, allPts[segIdx], allPts[segIdx + 1], e.shiftKey);
        w.pts = w.pts || [];
        w.pts.splice(segIdx, 0, snapped);
        w.custom = true;
        draggingHandle = { wireIdx: selectedWireIdx, ptIdx: segIdx };
        drawWires();
        return;
      }

      const wg = e.target.closest(".indus-wire-group");
      if (wg) {
        suppressNextContextMenu = true;
        if (isLockedByPower()) return;
        e.preventDefault();
        e.stopPropagation();
        const wireIdx = Number(wg.dataset.i);
        const wasSelected = selectedWireIdx === wireIdx;
        selectedWireIdx = wireIdx;
        selectedCompId = null;
        document.querySelectorAll(".c").forEach((el) => el.classList.remove("is-selected"));
        rightBendPending = {
          wireIdx,
          wasSelected,
          startClientX: e.clientX,
          startClientY: e.clientY,
          startSvg: svgPt(e),
          shiftKey: e.shiftKey,
        };
        drawWires();
        return;
      }
      return;
    }

    if (e.button !== 0) return;
    pointerDownPos = { x: e.clientX, y: e.clientY };
    hasMovedComp = false;

    const hPt = e.target.closest(".wire-handle-pt");
    if (hPt && selectedWireIdx >= 0) {
      if (isLockedByPower()) return;
      e.stopPropagation();
      draggingHandle = { wireIdx: selectedWireIdx, ptIdx: Number(hPt.dataset.pt) };
      return;
    }

    const hMid = e.target.closest(".wire-handle-mid");
    if (hMid && selectedWireIdx >= 0) {
      if (isLockedByPower()) return;
      e.stopPropagation();
      const segIdx = Number(hMid.dataset.seg);
      const w = eng.wires[selectedWireIdx];
      const p = svgPt(e);
      const allPts = wirePolylinePoints(w);
      const snapped = snapBendCoords(p.x, p.y, allPts[segIdx], allPts[segIdx + 1], e.shiftKey);
      w.pts = w.pts || [];
      w.pts.splice(segIdx, 0, snapped);
      w.custom = true;
      draggingHandle = { wireIdx: selectedWireIdx, ptIdx: segIdx };
      drawWires();
      return;
    }

    const stackEls = document.elementsFromPoint(e.clientX, e.clientY);
    const actBtn = stackEls.map((el) => el.closest && el.closest(".comp-action-btn")).find(Boolean);
    if (actBtn) {
      e.stopPropagation();
      const comp = eng.comps.find((k) => k.id === actBtn.dataset.comp);
      if (!comp) return;
      const action = actBtn.dataset.action;

      if (action === "diff-test") {
        if (comp.closed) {
          comp.closed = false;
          comp._testTripped = true;
          playIndusSound("trip");
          showMsg(`Test différentiel 30 mA (T) : ${comp.id} déclenché ! Réarmez la manette.`);
        } else {
          playIndusSound("btn");
          showMsg(`${comp.id} est déjà ouvert — réarmez d'abord la manette pour tester.`);
        }
      } else if (action === "breaker-toggle") {
        comp.closed = !comp.closed;
        if (comp.closed) comp._testTripped = false;
        playIndusSound("breaker");
      } else if (action === "aux-remove") {
        detachAuxFromContactor(comp);
      } else if (action === "contactor-test") {
        if (e.shiftKey) {
          comp.manualPush = !comp.manualPush;
          comp._manualLatch = comp.manualPush;
          playIndusSound(comp.manualPush ? "contactor_on" : "contactor_off");
          showMsg(comp.manualPush ? `Plongeur ${comp.id} maintenu (test manuel contacts)` : `Plongeur ${comp.id} relâché`);
        } else {
          comp.manualPush = true;
          comp._manualLatch = false;
          heldPlunger = comp;
          playIndusSound("contactor_on");
        }
      } else if (action === "timer-dial") {
        draggingDial = { comp, startX: e.clientX, startY: e.clientY, startDelay: comp.delay || 3.0 };
        playIndusSound("dial");
      } else if (action === "timer-minus") {
        comp.delay = Math.max(0.3, Math.round((comp.delay - 0.5) * 10) / 10);
        playIndusSound("dial");
      } else if (action === "timer-plus") {
        comp.delay = Math.min(10, Math.round((comp.delay + 0.5) * 10) / 10);
        playIndusSound("dial");
      } else if (action === "thermal-stop") {
        comp.tripped = true;
        comp._autoResetT = 0;
        playIndusSound("trip");
        showMsg(
          comp.resetMode === "A"
            ? `Défaut thermique ${comp.id} simulé (95-96 ouvert — 97-98 fermé) — réarmement auto dans 3 s.`
            : `Défaut thermique ${comp.id} simulé (95-96 ouvert — 97-98 fermé) — appuyez sur RESET bleu.`
        );
      } else if (action === "thermal-reset") {
        if (comp.tripped) {
          comp.tripped = false;
          comp._autoResetT = 0;
          playIndusSound("breaker");
          showMsg(`Relais thermique ${comp.id} réarmé (95-96 fermé — 97-98 ouvert).`);
        } else {
          playIndusSound("btn");
        }
      } else if (action === "thermal-dial") {
        const cur = Number(comp.irSetting || 3.25);
        const next = cur >= 4.0 ? 2.5 : Math.round((cur + 0.25) * 100) / 100;
        comp.irSetting = next;
        playIndusSound("dial");
        showMsg(`Calibre thermique ${comp.id} réglé sur Ir = ${next.toFixed(2)} A.`);
      } else if (action === "thermal-mode") {
        comp.resetMode = comp.resetMode === "A" ? "H" : "A";
        playIndusSound("btn");
        showMsg(
          comp.resetMode === "A"
            ? `${comp.id} en mode A (Auto) : réarmement automatique 3 s après déclenchement.`
            : `${comp.id} en mode H (Manuel) : réarmement par le bouton RESET bleu.`
        );
      } else if (action === "thermal-toggle") {
        comp.tripped = !comp.tripped;
        playIndusSound(comp.tripped ? "trip" : "breaker");
      } else if (action === "btn-press") {
        if (e.shiftKey || comp.latch) {
          comp.latch = !comp.latch;
          comp.pressed = comp.latch;
        } else {
          comp.pressed = true;
          heldBtn = comp;
        }
        playIndusSound("btn");
      } else if (action === "au-toggle") {
        comp.pressed = !comp.pressed;
        playIndusSound("au");
        showMsg(comp.pressed ? `Arrêt d'urgence ${comp.id} verrouillé (11-12 ouvert)` : `Arrêt d'urgence ${comp.id} déverrouillé (1/4 de tour)`);
      } else if (action === "tb-knife") {
        const idx = Number(actBtn.dataset.idx);
        comp.openKnives = comp.openKnives || {};
        comp.openKnives[idx] = !comp.openKnives[idx];
        playIndusSound("btn");
        showMsg(
          comp.openKnives[idx]
            ? `Sectionneur ${comp.id}:${idx} OUVERT — liaison gaine verte isolée.`
            : `Sectionneur ${comp.id}:${idx} FERMÉ — liaison gaine verte rétablie.`
        );
        lastFolioSig = "";
      } else if (action === "tb-bridge") {
        if (isLockedByPower()) return;
        const idx = Number(actBtn.dataset.idx);
        comp.bridges = comp.bridges || {};
        comp.bridges[idx] = !comp.bridges[idx];
        playIndusSound("dial");
        showMsg(
          comp.bridges[idx]
            ? `Pontage posé entre ${comp.id}:${idx} et ${comp.id}:${idx + 1}.`
            : `Peigne de pontage retiré entre ${comp.id}:${idx} et ${comp.id}:${idx + 1}.`
        );
        lastFolioSig = "";
      }

      if (meterMode) updateMeterReadout();
      return;
    }

    const tg = termAtPoint(e.clientX, e.clientY);
    if (tg) {
      e.stopPropagation();
      if (meterMode) {
        if (!probeA || (probeA && probeB)) {
          probeA = tg.dataset.id;
          probeB = null;
        } else {
          probeB = tg.dataset.id;
        }
        updateMeterReadout();
        drawWires();
        return;
      }
      if (isLockedByPower()) return;
      if (countWiresAtTerm(tg.dataset.id) >= MAX_WIRES_PER_TERM) {
        pendingTerm = null;
        playIndusSound("click");
        showMsg(`Maximum 2 branchements par borne : ${tg.dataset.id} est déjà complet.`);
        drawWires();
        return;
      }
      dragTerm = tg.dataset.id;
      dragTermMoved = false;
      tmpWire = document.createElementNS(NS, "path");
      tmpWire.setAttribute("class", "wire-path");
      tmpWire.setAttribute("stroke", wireCol);
      tmpWire.style.opacity = "0.82";
      tmpWire.style.pointerEvents = "none";
      wl.appendChild(tmpWire);
      return;
    }

    if (pendingTerm) {
      pendingTerm = null;
      drawWires();
    }

    if (eng.power) {
      const compUnder = stackEls.map((el) => el.closest && el.closest(".c")).find(Boolean);
      if (compUnder) {
        const c = eng.comps.find((k) => k.id === compUnder.dataset.id);
        if (c && (c.type === "btn" || c.type === "au" || c.type === "diff" || c.type === "mcb")) {
          if (c.type === "diff" || c.type === "mcb") {
            c.closed = !c.closed;
          } else if (c.type === "au") {
            c.pressed = !c.pressed;
          } else if (e.shiftKey || c.latch) {
            c.latch = !c.latch;
            c.pressed = c.latch;
          } else {
            c.pressed = true;
            heldBtn = c;
          }
          return;
        }
      }
    }

    const wg = e.target.closest(".indus-wire-group");
    if (wg) {
      e.stopPropagation();
      if (isLockedByPower()) return;
      const wireIdx = Number(wg.dataset.i);
      selectedWireIdx = selectedWireIdx === wireIdx ? -1 : wireIdx;
      selectedCompId = null;
      document.querySelectorAll(".c").forEach((el) => el.classList.remove("is-selected"));
      drawWires();
      return;
    }

    const compEl = e.target.closest(".c");
    if (compEl) {
      selectedWireIdx = -1;
      const c = eng.comps.find((k) => k.id === compEl.dataset.id);
      if (!c) return;
      selectedCompId = c.id;
      document.querySelectorAll(".c").forEach((el) => el.classList.toggle("is-selected", el.dataset.id === selectedCompId));
      drawWires();

      if (eng.power && (c.type === "diff" || c.type === "mcb")) {
        c.closed = !c.closed;
        if (c.closed) c._testTripped = false;
        playIndusSound("breaker");
        return;
      }
      if (eng.power && (c.type === "btn" || c.type === "au")) {
        if (c.type === "au") {
          c.pressed = !c.pressed;
        } else if (e.shiftKey || c.latch) {
          c.latch = !c.latch;
          c.pressed = c.latch;
        } else {
          c.pressed = true;
          heldBtn = c;
        }
        return;
      }

      if (!c.fixed) {
        const p = svgPt(e);
        movingComp = { c, dx: p.x - c.x, dy: p.y - c.y };
      }
      return;
    }

    selectedWireIdx = -1;
    selectedCompId = null;
    document.querySelectorAll(".c").forEach((el) => el.classList.remove("is-selected"));
    drawWires();
    isPanning = true;
    const sp = screenToSvgRoot(e.clientX, e.clientY);
    panStart = { x: sp.x - panX, y: sp.y - panY };
  });

  sv.addEventListener("dblclick", (e) => {
    const hPt = e.target.closest(".wire-handle-pt");
    if (hPt && selectedWireIdx >= 0 && !isLockedByPower()) {
      e.stopPropagation();
      const w = eng.wires[selectedWireIdx];
      if (w && w.pts) {
        w.pts.splice(Number(hPt.dataset.pt), 1);
        w.custom = true;
        drawWires();
      }
      return;
    }

    if (e.target.closest(".term-group")) return;
    const actBtn = e.target.closest(".comp-action-btn");
    if (actBtn && ["timer-minus", "timer-plus", "aux-remove"].includes(actBtn.dataset.action)) return;

    const compEl = e.target.closest(".c");
    if (compEl) {
      const c = eng.comps.find((k) => k.id === compEl.dataset.id);
      if (c) openCompModal(c);
    }
  });

  window.addEventListener("pointermove", (e) => {
    if (draggingDial) {
      const dx = e.clientX - draggingDial.startX;
      const dy = draggingDial.startY - e.clientY;
      const delta = (dx + dy * 0.6) * 0.04;
      const next = Math.min(10, Math.max(0.3, Math.round((draggingDial.startDelay + delta) * 10) / 10));
      if (next !== draggingDial.comp.delay) {
        draggingDial.comp.delay = next;
        if (Math.round(next * 10) % 5 === 0) playIndusSound("dial");
      }
      return;
    }

    if (rightBendPending) {
      if (Math.hypot(e.clientX - rightBendPending.startClientX, e.clientY - rightBendPending.startClientY) > 4) {
        const { wireIdx, startSvg, shiftKey } = rightBendPending;
        rightBendPending = null;
        const ptIdx = insertBendAt(wireIdx, startSvg, shiftKey);
        if (ptIdx >= 0) {
          draggingHandle = { wireIdx, ptIdx };
          const w = eng.wires[wireIdx];
          const p = svgPt(e);
          const all = wirePolylinePoints(w);
          w.pts[ptIdx] = snapBendCoords(p.x, p.y, all[ptIdx], all[ptIdx + 2], e.shiftKey);
          drawWires();
        }
      }
      return;
    }

    if (draggingHandle) {
      const { wireIdx, ptIdx } = draggingHandle;
      const w = eng.wires[wireIdx];
      if (!w || !w.pts || !w.pts[ptIdx]) return;
      const p = svgPt(e);
      const all = wirePolylinePoints(w);
      w.pts[ptIdx] = snapBendCoords(p.x, p.y, all[ptIdx], all[ptIdx + 2], e.shiftKey);
      w.custom = true;
      drawWires();
      return;
    }

    if (palDragging) {
      if (!palDragging.moved && Math.hypot(e.clientX - palDragging.startX, e.clientY - palDragging.startY) > 6) {
        palDragging.moved = true;
        const { item, comp, G } = palDragging;
        gh.innerHTML = `
          <div class="gh-head">+ ${comp.id} (${item.name})</div>
          <div class="gh-body">
            <svg width="${Math.min(130, G.w * 0.7)}" height="${Math.min(90, G.h * 0.7)}" viewBox="0 0 ${G.w} ${G.h}">
              ${INDUS_SVG_DEFS}
              ${DR[comp.type](comp)}
            </svg>
          </div>
        `;
        gh.style.display = "block";
      }
      if (palDragging.moved) {
        gh.style.left = `${e.clientX}px`;
        gh.style.top = `${e.clientY}px`;
      }
    }

    if (movingComp) {
      if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 5) hasMovedComp = true;
      if (hasMovedComp) {
        const p = svgPt(e);
        movingComp.c.x = Math.round((p.x - movingComp.dx) / 4) * 4;
        movingComp.c.y = Math.round((p.y - movingComp.dy) / 4) * 4;
        moveComp(movingComp.c);
        drawWires();
      }
    }

    if (dragTerm && tmpWire) {
      if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 7) dragTermMoved = true;
      if (dragTermMoved) {
        const p = svgPt(e);
        const start = pos[dragTerm];
        const preview = computeDuctRoute(start, [p.x, p.y], termDir[dragTerm] || "u", "u", eng.wires.length);
        tmpWire.setAttribute("d", wireSvgPath([start, ...preview, [p.x, p.y]]));
      }
    }

    if (isPanning) {
      const sp = screenToSvgRoot(e.clientX, e.clientY);
      panX = sp.x - panStart.x;
      panY = sp.y - panStart.y;
      updateViewportTransform();
    }
  });

  window.addEventListener("pointerup", (e) => {
    isPanning = false;
    draggingHandle = null;
    if (draggingDial) {
      showMsg(`Temporisation ${draggingDial.comp.id} réglée sur ${draggingDial.comp.delay.toFixed(1)} s.`);
      draggingDial = null;
    }

    if (rightBendPending) {
      const { wireIdx, wasSelected, startSvg, shiftKey } = rightBendPending;
      rightBendPending = null;
      const w = eng.wires[wireIdx];

      if (w && (wasSelected || !w.pts || w.pts.length === 0)) {
        insertBendAt(wireIdx, startSvg, shiftKey);
        drawWires();
      }
    }

    if (suppressNextContextMenu) {
      setTimeout(() => { suppressNextContextMenu = false; }, 0);
    }

    if (heldBtn && !heldBtn.latch) {
      heldBtn.pressed = false;
      heldBtn = null;
      if (meterMode) updateMeterReadout();
    }

    if (heldPlunger) {
      if (!heldPlunger._manualLatch) {
        heldPlunger.manualPush = false;
        playIndusSound("contactor_off");
      }
      heldPlunger = null;
      if (meterMode) updateMeterReadout();
    }

    if (palDragging) {
      gh.style.display = "none";
      const { item, comp, G, moved } = palDragging;
      palDragging = null;
      if (!moved) {
        smartPlaceFromPalette(item);
      } else {
        const rect = sv.getBoundingClientRect();
        const inside = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
        if (inside && !isLockedByPower()) {
          const p = svgPt(e);
          if (item.attachTo === "contactor") {
            const target = findContactorAtPoint(p.x, p.y);
            if (target) {
              attachAuxToContactor(target);
            } else {
              showMsg("Déposez le bloc auxiliaire directement sur un contacteur (KM).");
            }
          } else {
            let x = Math.round((p.x - G.w / 2) / 4) * 4;
            let y = Math.round((p.y - G.h / 2) / 4) * 4;

            if ((comp.type === "diff" || comp.type === "mcb") && Math.abs(y + G.h / 2 - 178) < 48) y = 117;
            if ((comp.type === "contactor" || comp.type === "timer" || comp.type === "thermal") && Math.abs(y + G.h / 2 - 390) < 55) y = 327;
            eng.comps.push(comp);
            selectedCompId = comp.id;
            placeComp(comp, x, y);
            drawWires();
          }
        }
      }
    }

    if (movingComp) {
      const c = movingComp.c;
      movingComp = null;
      if (hasMovedComp) {
        const under = document.elementsFromPoint(e.clientX, e.clientY);
        if (under.some((n) => n.id === "pal")) removeComp(c);
      }
    }

    if (dragTerm) {
      const from = dragTerm;
      const wasDragged = dragTermMoved;
      if (tmpWire) tmpWire.remove();
      tmpWire = null;
      dragTerm = null;
      dragTermMoved = false;

      const tg = termAtPoint(e.clientX, e.clientY);
      if (wasDragged) {
        pendingTerm = null;
        if (tg && tg.dataset.id !== from) addWireBetween(from, tg.dataset.id);
        else drawWires();
      } else {
        if (!pendingTerm) {
          pendingTerm = from;
          drawWires();
        } else if (pendingTerm === from) {
          pendingTerm = null;
          drawWires();
        } else {
          const first = pendingTerm;
          pendingTerm = null;
          addWireBetween(first, from);
        }
      }
    }
  });

  sv.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    if (suppressNextContextMenu) return;
    if (e.target.closest(".indus-wire-group, .wire-handle-pt, .wire-handle-mid")) return;
    const compEl = e.target.closest(".c");
    if (compEl) {
      const c = eng.comps.find((k) => k.id === compEl.dataset.id);
      if (c) removeComp(c);
    }
  });

  window.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.code === "Space") spacePressed = true;
    if (e.key === "Escape") {
      pendingTerm = null;
      selectedWireIdx = -1;
      drawWires();
    }
    if ((e.key === "Delete" || e.key === "Backspace") && selectedWireIdx >= 0 && !isLockedByPower()) {
      eng.wires.splice(selectedWireIdx, 1);
      selectedWireIdx = -1;
      drawWires();
    }
    if (e.key === "r" || e.key === "R") {
      const targetId = hoveredCompId || selectedCompId;
      if (!targetId) return;
      e.preventDefault();
      rotateCompById(targetId);
    }
  });
  window.addEventListener("keyup", (e) => {
    if (e.code === "Space") spacePressed = false;
  });

  const PHOTO_BASE = "../../shared/assets/indus/photos";

  function getCompRealPhotos(c) {
    if (!c) return [];
    switch (c.type) {
      case "diff":
        return [{ src: `${PHOTO_BASE}/diff.jpg`, label: "Interrupteur différentiel" }];
      case "mcb":
        return [{ src: `${PHOTO_BASE}/mcb.jpg`, label: "Disjoncteur 2P" }];
      case "contactor":
        return c.hasAux
          ? [
              { src: `${PHOTO_BASE}/contactor.jpg`, label: "Contacteur" },
              { src: `${PHOTO_BASE}/aux_block.jpg`, label: "Bloc auxiliaire frontal" },
            ]
          : [{ src: `${PHOTO_BASE}/contactor.jpg`, label: "Contacteur" }];
      case "aux_block":
        return [{ src: `${PHOTO_BASE}/aux_block.jpg`, label: "Bloc auxiliaire frontal" }];
      case "timer":
        return [{ src: `${PHOTO_BASE}/timer.jpg`, label: "Temporisateur travail" }];
      case "thermal":
        return [{ src: `${PHOTO_BASE}/thermal.jpg`, label: "Relais thermique" }];
      case "btn":
        return [
          {
            src: `${PHOTO_BASE}/${c.no ? "btn_no" : "btn_nc"}.jpg`,
            label: c.no ? "Bouton poussoir vert (NO)" : "Bouton poussoir rouge (NF)",
          },
        ];
      case "au":
        return [{ src: `${PHOTO_BASE}/au.jpg`, label: "Arrêt d'urgence" }];
      case "lamp": {
        const key = c.color === "#16a34a" ? "led_g" : c.color === "#dc2626" ? "led_r" : "led_o";
        const lbl = c.color === "#16a34a" ? "Voyant vert" : c.color === "#dc2626" ? "Voyant rouge" : "Voyant orange";
        return [{ src: `${PHOTO_BASE}/${key}.jpg`, label: lbl }];
      }
      case "tb_x21":
      case "tb_x23":
        return [{ src: `${PHOTO_BASE}/tb_power.jpg`, label: "Bornier de distribution" }];
      case "tb_x22":
      case "p2_x22":
        return [{ src: `${PHOTO_BASE}/tb_cmd.jpg`, label: "Bornier sectionnable" }];
      default:
        return [];
    }
  }

  let editingComp = null;

  function closeCompModal() {
    const backdrop = $("rename-modal");
    if (backdrop) backdrop.hidden = true;
    editingComp = null;
  }

  function getTermConnections(compId, term) {
    const tid = `${compId}.${term}`;
    const list = [];
    for (const w of eng.wires) {
      if (w.a === tid) list.push({ other: w.b, color: w.color || "#d92626" });
      else if (w.b === tid) list.push({ other: w.a, color: w.color || "#d92626" });
    }
    return list;
  }

  function renderTopViewCageRow(compId, terms, yBase, labelTop, isPushIn) {
    const count = terms.length;
    if (!count) return { svg: "", rows: [] };
    const slotW = count > 6 ? 34 : 58;
    const gap = count > 6 ? 4 : 8;
    const totalW = count * slotW + (count - 1) * gap;
    const startX = (380 - totalW) / 2;
    const rows = [];
    let svg = "";

    terms.forEach((term, idx) => {
      const x = startX + idx * (slotW + gap);
      const cx = x + slotW / 2;
      const conns = getTermConnections(compId, term);
      const n = conns.length;
      const full = n >= MAX_WIRES_PER_TERM;
      if (n > 0) rows.push({ term, conns, full });

      const cageY = yBase;
      const cageH = 34;
      const rimStroke = full ? "#d97706" : n > 0 ? "#0f6b5e" : "#94a3b8";
      const holeW = count > 6 ? 11 : 17;
      const holeH = 16;
      const leftHoleX = x + (count > 6 ? 4 : 6);
      const rightHoleX = x + slotW - holeW - (count > 6 ? 4 : 6);
      const holeY = cageY + 9;

      const drawHole = (hx, conn, slotNum) => {
        if (!conn) {
          return `
            <rect x="${hx}" y="${holeY}" width="${holeW}" height="${holeH}" rx="2.5" fill="#1e242b" stroke="#475569" stroke-width="0.8" stroke-dasharray="2 1.5">
              <title>${compId}.${term} — Emplacement ${slotNum} : libre</title>
            </rect>`;
        }
        const cxH = hx + holeW / 2;
        const cyH = holeY + holeH / 2;
        const wireY1 = labelTop ? cageY - 12 : cageY + cageH;
        const wireY2 = labelTop ? holeY + 5 : holeY + holeH - 5;
        return `
          <g>
            <title>${compId}.${term} — Emplacement ${slotNum} : relié à ${conn.other}</title>
            <rect x="${hx}" y="${holeY}" width="${holeW}" height="${holeH}" rx="2.5" fill="#181c20" stroke="#334155" stroke-width="0.8"/>
            <line x1="${cxH}" y1="${wireY1}" x2="${cxH}" y2="${wireY2}" stroke="#181715" stroke-width="${count > 6 ? 6 : 8}" stroke-linecap="round"/>
            <line x1="${cxH}" y1="${wireY1}" x2="${cxH}" y2="${wireY2}" stroke="${conn.color}" stroke-width="${count > 6 ? 4.2 : 6}" stroke-linecap="round"/>
            <circle cx="${cxH}" cy="${cyH}" r="${count > 6 ? 3.2 : 4.4}" fill="${conn.color}" stroke="#181715" stroke-width="0.9"/>
            <circle cx="${cxH}" cy="${cyH}" r="${count > 6 ? 1.4 : 2}" fill="#e2e8f0"/>
          </g>`;
      };

      const screwR = count > 6 ? 3.5 : 5.4;
      const screwSvg = isPushIn
        ? `<rect x="${cx - 2.2}" y="${cageY + 12}" width="4.4" height="10" rx="1" fill="#ea580c" stroke="#9a3412" stroke-width="0.6"/>`
        : `<circle cx="${cx}" cy="${cageY + 17}" r="${screwR}" fill="#cbd5e1" stroke="#475569" stroke-width="0.8"/>
           <line x1="${cx - screwR * 0.6}" y1="${cageY + 17}" x2="${cx + screwR * 0.6}" y2="${cageY + 17}" stroke="#334155" stroke-width="1"/>
           <line x1="${cx}" y1="${cageY + 17 - screwR * 0.6}" x2="${cx}" y2="${cageY + 17 + screwR * 0.6}" stroke="#334155" stroke-width="1"/>`;

      const lblY = labelTop ? cageY - 16 : cageY + cageH + 13;
      const badgeY = labelTop ? cageY + cageH + 12 : cageY - 5;
      const badgeCol = full ? "#b45309" : n > 0 ? "#0f6b5e" : "#64748b";

      svg += `
        <g>
          <rect x="${x}" y="${cageY}" width="${slotW}" height="${cageH}" rx="4" fill="#eef2f6" stroke="${rimStroke}" stroke-width="${full ? 1.6 : 1.1}"/>
          ${drawHole(leftHoleX, conns[0], 1)}
          ${drawHole(rightHoleX, conns[1], 2)}
          ${screwSvg}
          <text x="${cx}" y="${lblY}" text-anchor="middle" fill="#1b1a17" font-size="${count > 6 ? 8.5 : 10}" font-family="monospace" font-weight="800">${term}</text>
          <text x="${cx}" y="${badgeY}" text-anchor="middle" fill="${badgeCol}" font-size="${count > 6 ? 7.2 : 8.2}" font-family="monospace" font-weight="700">${n}/${MAX_WIRES_PER_TERM}</text>
        </g>`;
    });

    return { svg, rows };
  }

  function buildCompTopView(c) {
    const G = geo(c);
    if (!G || !Array.isArray(G.t) || G.t.length === 0) return null;

    const isPushIn = c.type.startsWith("tb_") || c.type === "p2_x22";
    const auxSet = new Set(AUX_TERM_LIST);
    const sections = [];

    if (c.type === "contactor" && c.hasAux) {
      const baseTop = G.t.filter(([t, , , d]) => !auxSet.has(t) && d === "u").map(([t]) => t);
      const baseBot = G.t.filter(([t, , , d]) => !auxSet.has(t) && d === "d").map(([t]) => t);
      const auxTop = G.t.filter(([t, , , d]) => auxSet.has(t) && d === "u").map(([t]) => t);
      const auxBot = G.t.filter(([t, , , d]) => auxSet.has(t) && d === "d").map(([t]) => t);
      sections.push({ title: `${c.id} — Bornes principales`, top: baseTop, bot: baseBot });
      sections.push({ title: `AUX ${c.id} — Bloc auxiliaire frontal`, top: auxTop, bot: auxBot });
    } else {
      const topTerms = G.t.filter(([, , , d]) => d === "u" || d === "l").map(([t]) => t);
      const botTerms = G.t.filter(([, , , d]) => d === "d" || d === "r").map(([t]) => t);
      sections.push({ title: `${c.id} — Vue des cages à vis`, top: topTerms, bot: botTerms });
    }

    let y = 14;
    let bodySvg = "";
    const occupiedRows = [];

    sections.forEach((sec, sIdx) => {
      if (sections.length > 1) {
        bodySvg += `<text x="12" y="${y + 8}" fill="#475569" font-size="9" font-family="sans-serif" font-weight="700">${sec.title}</text>`;
        y += 16;
      }
      const hasTop = sec.top.length > 0;
      const hasBot = sec.bot.length > 0;
      const boxTopY = y + (hasTop ? 24 : 8);
      const boxH = (hasTop ? 48 : 0) + (hasBot ? 48 : 0) + (hasTop && hasBot ? 18 : 12);

      bodySvg += `<rect x="14" y="${boxTopY - 4}" width="352" height="${boxH}" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>`;

      if (hasTop) {
        const res = renderTopViewCageRow(c.id, sec.top, boxTopY + 2, true, isPushIn);
        bodySvg += res.svg;
        occupiedRows.push(...res.rows);
      }
      if (hasTop && hasBot) {
        const midLineY = boxTopY + 52;
        bodySvg += `<line x1="28" y1="${midLineY}" x2="352" y2="${midLineY}" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="4 3"/>`;
      }
      if (hasBot) {
        const botY = hasTop ? boxTopY + 62 : boxTopY + 12;
        const res = renderTopViewCageRow(c.id, sec.bot, botY, false, isPushIn);
        bodySvg += res.svg;
        occupiedRows.push(...res.rows);
      }

      y = boxTopY + boxH + (hasBot ? 24 : 10) + (sIdx < sections.length - 1 ? 6 : 0);
    });

    const card = document.createElement("div");
    card.className = "comp-topview-card";
    card.innerHTML = `
      <div class="comp-topview-hdr">
        <span>Vue du dessus — Bornes</span>
        <span class="comp-topview-sub">2 fils max / borne</span>
      </div>
      <svg class="comp-topview-svg" viewBox="0 0 380 ${Math.max(108, y)}" role="img" aria-label="Vue du dessus des bornes de ${c.id}">
        ${bodySvg}
      </svg>
    `;

    const listEl = document.createElement("div");
    listEl.className = "comp-topview-list";
    if (occupiedRows.length === 0) {
      listEl.innerHTML = `<div class="comp-topview-empty">Tous les trous de bornes sont libres (0/${MAX_WIRES_PER_TERM}).</div>`;
    } else {
      listEl.innerHTML = occupiedRows
        .map(
          (r) => `
          <div class="comp-topview-row${r.full ? " is-full" : ""}">
            <strong>${r.term} (${r.conns.length}/${MAX_WIRES_PER_TERM})</strong>
            <span class="comp-topview-wires">
              ${r.conns
                .map(
                  (cn) =>
                    `<span class="comp-topview-chip"><span class="comp-topview-swatch" style="background:${cn.color}"></span>${cn.other}</span>`
                )
                .join("")}
            </span>
          </div>`
        )
        .join("");
    }
    card.appendChild(listEl);
    return card;
  }

  function openCompModal(c) {
    const backdrop = $("rename-modal");
    const box = backdrop?.querySelector(".erea-modal");
    const titleEl = box?.querySelector("h4");
    const inp = $("rename-inp");
    const inpWrap = inp?.parentElement;
    const okBtn = $("rename-ok");
    const cancelBtn = $("rename-cancel");
    if (!backdrop || !box || !inp || !inpWrap) return;

    const photos = getCompRealPhotos(c);
    const topViewCard = buildCompTopView(c);
    const canRename = !c.fixed && !eng.power;
    if (!canRename && !photos.length && !topViewCard) return;

    let splitWrap = box.querySelector(".comp-visual-split");
    if (!splitWrap) {
      splitWrap = document.createElement("div");
      splitWrap.className = "comp-visual-split";
      titleEl?.insertAdjacentElement("afterend", splitWrap);
    }
    let noteEl = box.querySelector(".comp-modal-note");
    if (!noteEl) {
      noteEl = document.createElement("p");
      noteEl.className = "comp-modal-note";
      inpWrap.insertAdjacentElement("afterend", noteEl);
    }

    splitWrap.innerHTML = "";
    splitWrap.hidden = true;
    splitWrap.classList.remove("is-single");
    box.classList.remove("has-photo", "has-photo-pair");

    const photoGrid = document.createElement("div");
    photoGrid.className = "comp-photo-grid";
    photoGrid.hidden = true;
    splitWrap.appendChild(photoGrid);

    if (topViewCard) {
      splitWrap.appendChild(topViewCard);
      splitWrap.hidden = false;
      splitWrap.classList.add("is-single");
      box.classList.add("has-photo");
    }

    let loadedCount = 0;
    photos.forEach((ph) => {
      const fig = document.createElement("figure");
      fig.className = "comp-photo-card";
      fig.hidden = true;
      const img = document.createElement("img");
      img.alt = ph.label;
      const cap = document.createElement("figcaption");
      cap.textContent = ph.label;
      img.addEventListener("load", () => {
        fig.hidden = false;
        loadedCount += 1;
        photoGrid.hidden = false;
        splitWrap.hidden = false;
        splitWrap.classList.toggle("is-single", !topViewCard);
        box.classList.add("has-photo");
        if (loadedCount > 1) {
          photoGrid.classList.add("is-pair");
          box.classList.add("has-photo-pair");
        }
      });
      img.addEventListener("error", () => {
        fig.remove();
        if (!photoGrid.querySelector("figure")) {
          photoGrid.hidden = true;
          splitWrap.classList.toggle("is-single", !!topViewCard);
          if (!topViewCard) {
            splitWrap.hidden = true;
            box.classList.remove("has-photo", "has-photo-pair");
          }
        }
      });
      img.src = ph.src;
      fig.append(img, cap);
      photoGrid.appendChild(fig);
    });

    if (titleEl) {
      titleEl.textContent = photos.length
        ? `${c.id} — ${photos[0].label}${c.hasAux ? " + Auxiliaire" : ""}`
        : `Renommer ${c.id}`;
    }

    editingComp = canRename ? c : null;
    inpWrap.hidden = !canRename;
    if (okBtn) okBtn.hidden = !canRename;
    if (cancelBtn) cancelBtn.textContent = canRename ? "Annuler" : "Fermer";
    if (noteEl) {
      noteEl.hidden = !(!c.fixed && eng.power);
      noteEl.textContent = "Coupez l'alimentation pour renommer le composant.";
    }

    backdrop.hidden = false;
    if (canRename) {
      inp.value = c.id;
      inp.focus();
      inp.select();
    }
  }

  $("rename-cancel")?.addEventListener("click", closeCompModal);
  $("rename-modal")?.addEventListener("click", (e) => {
    if (e.target === $("rename-modal")) closeCompModal();
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && $("rename-modal") && !$("rename-modal").hidden) {
      closeCompModal();
    }
  });
  $("rename-inp")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      $("rename-ok")?.click();
    }
  });
  $("rename-ok")?.addEventListener("click", () => {
    if (!editingComp) return;
    const newId = $("rename-inp").value.trim();
    if (newId && newId !== editingComp.id) {
      if (eng.comps.some((k) => k !== editingComp && k.id === newId)) {
        showMsg(`Le repère "${newId}" existe déjà.`);
        return;
      }
      const oldPrefix = `${editingComp.id}.`;
      eng.wires.forEach((w) => {
        if (w.a.startsWith(oldPrefix)) w.a = `${newId}.${w.a.slice(oldPrefix.length)}`;
        if (w.b.startsWith(oldPrefix)) w.b = `${newId}.${w.b.slice(oldPrefix.length)}`;
      });
      Object.keys(pos).forEach((k) => { if (k.startsWith(oldPrefix)) delete pos[k]; });
      editingComp.id = newId;
    }
    if (editingComp.g) editingComp.g.remove();
    placeComp(editingComp, editingComp.x, editingComp.y);
    drawWires();
    closeCompModal();
  });

  document.querySelectorAll(".swatch").forEach((sw) => {
    sw.addEventListener("click", () => {
      document.querySelectorAll(".swatch").forEach((s) => s.classList.remove("active"));
      sw.classList.add("active");
      wireCol = sw.dataset.col;
      if (selectedWireIdx >= 0 && !isLockedByPower()) {
        eng.wires[selectedWireIdx].color = wireCol;
        drawWires();
      }
    });
  });

  ensureIndusWireBar()?.addEventListener("click", (e) => {
    const sw = e.target.closest("[data-wire-col]");
    if (sw && selectedWireIdx >= 0 && !isLockedByPower()) {
      eng.wires[selectedWireIdx].color = sw.dataset.wireCol;
      drawWires();
      return;
    }
    const sh = e.target.closest("[data-wire-shape]");
    if (sh && selectedWireIdx >= 0 && !isLockedByPower()) {
      const w = eng.wires[selectedWireIdx];
      const pa = w && pos[w.a];
      const pb = w && pos[w.b];
      if (!w || !pa || !pb) return;
      const modeShape = sh.dataset.wireShape;
      w.shape = modeShape;
      if (modeShape === "duct") {
        w.pts = computeDuctRoute(pa, pb, termDir[w.a] || "u", termDir[w.b] || "u", selectedWireIdx);
        w.custom = false;
      } else if (modeShape === "ortho") {
        w.pts = computeIndusOrtho(pa, pb);
        w.custom = true;
      } else if (modeShape === "straight" || modeShape === "curve") {
        w.pts = [];
        w.custom = true;
      }
      drawWires();
      return;
    }
    if (e.target.closest("#wire-snap-btn")) {
      snap90 = !snap90;
      updateWireToolbar();
      return;
    }
    if (e.target.closest("#wire-add-bend-btn")) {
      if (selectedWireIdx < 0 || isLockedByPower()) return;
      const w = eng.wires[selectedWireIdx];
      const all = wirePolylinePoints(w);
      let bestSeg = 0;
      let maxLen = 0;
      for (let i = 0; i < all.length - 1; i += 1) {
        const len = Math.hypot(all[i + 1][0] - all[i][0], all[i + 1][1] - all[i][1]);
        if (len > maxLen) {
          maxLen = len;
          bestSeg = i;
        }
      }
      const mx = Math.round((all[bestSeg][0] + all[bestSeg + 1][0]) / 2);
      const my = Math.round((all[bestSeg][1] + all[bestSeg + 1][1]) / 2);
      w.pts = w.pts || [];
      w.pts.splice(bestSeg, 0, [mx, my]);
      w.shape = "ortho";
      w.custom = true;
      drawWires();
      return;
    }
    if (e.target.closest("#wire-del-btn")) {
      if (selectedWireIdx < 0 || isLockedByPower()) return;
      eng.wires.splice(selectedWireIdx, 1);
      selectedWireIdx = -1;
      drawWires();
    }
  });

  $("meter-toggle")?.addEventListener("click", () => {
    if (eng.power) {
      showMsg("Coupez l'alimentation avant d'utiliser le testeur de continuité Ω !");
      return;
    }
    meterMode = !meterMode;
    probeA = null;
    probeB = null;
    $("meter-toggle").classList.toggle("erea-btn--active", meterMode);
    $("meter-bar").hidden = !meterMode;
    updateMeterReadout();
    drawWires();
  });

  $("meter-reset")?.addEventListener("click", () => {
    probeA = null;
    probeB = null;
    updateMeterReadout();
    drawWires();
  });

  function updatePowerUI() {
    const btn = $("pw");
    const txt = $("pw-txt");
    if (btn) btn.classList.toggle("is-on", eng.power);
    if (txt) txt.textContent = eng.power ? powerLabelOn : powerLabelOff;
  }

  $("pw")?.addEventListener("click", () => {
    if (!eng.power && meterMode) {
      meterMode = false;
      $("meter-toggle")?.classList.remove("erea-btn--active");
      $("meter-bar").hidden = true;
    }
    eng.tripped = false;
    eng.tripReason = "";
    eng.power = !eng.power;
    updatePowerUI();
    drawWires();
  });

  $("clr-wires")?.addEventListener("click", () => {
    if (isLockedByPower()) return;
    eng.wires = [];
    selectedWireIdx = -1;
    pendingTerm = null;
    drawWires();
  });

  $("clr-all")?.addEventListener("click", () => {
    if (isLockedByPower()) return;
    eng.power = false;
    eng.tripped = false;
    eng.wires = [];
    selectedWireIdx = -1;
    pendingTerm = null;
    loadInitialEmptyBoard();
    updatePowerUI();
  });

  $("msg-close")?.addEventListener("click", () => { $("msg-bar").hidden = true; });

  function toggleLeftPanel(force) {
    isLeftCollapsed = typeof force === "boolean" ? force : !isLeftCollapsed;
    $("pal").hidden = isLeftCollapsed;
    $("left-collapsed-tab").hidden = !isLeftCollapsed;
  }

  function toggleRightPanel(force) {
    isRightCollapsed = typeof force === "boolean" ? force : !isRightCollapsed;
    $("right-panel").hidden = isRightCollapsed;
    $("right-splitter").hidden = isRightCollapsed;
    $("right-collapsed-tab").hidden = !isRightCollapsed;
  }

  $("btn-collapse-left")?.addEventListener("click", () => toggleLeftPanel(true));
  $("left-collapsed-tab")?.addEventListener("click", () => toggleLeftPanel(false));
  $("hdr-toggle-left")?.addEventListener("click", () => toggleLeftPanel());
  $("btn-collapse-right")?.addEventListener("click", () => toggleRightPanel(true));
  $("right-collapsed-tab")?.addEventListener("click", () => toggleRightPanel(false));
  $("hdr-toggle-right")?.addEventListener("click", () => toggleRightPanel());

  let isResizingRight = false;
  $("right-splitter")?.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    isResizingRight = true;
    $("right-splitter").classList.add("active");
  });
  window.addEventListener("pointermove", (e) => {
    if (!isResizingRight) return;
    const newW = Math.min(window.innerWidth * 0.6, Math.max(260, window.innerWidth - e.clientX));
    savedRightWidth = newW;
    isSplitFolio = false;
    $("right-panel").style.width = `${Math.round(newW)}px`;
  });
  window.addEventListener("pointerup", () => {
    if (isResizingRight) {
      isResizingRight = false;
      $("right-splitter").classList.remove("active");
    }
  });

  const toggle5050 = () => {
    if (isRightCollapsed) toggleRightPanel(false);
    isSplitFolio = !isSplitFolio;
    $("right-panel").style.width = isSplitFolio ? "46vw" : `${savedRightWidth}px`;
  };
  $("btn-5050-right")?.addEventListener("click", toggle5050);

  sv.addEventListener(
    "wheel",
    (e) => {
      const dialEl = e.target.closest && e.target.closest(".comp-dial-btn");
      if (dialEl) {
        e.preventDefault();
        const comp = eng.comps.find((k) => k.id === dialEl.dataset.comp);
        if (!comp) return;
        const dir = e.deltaY < 0 ? 1 : -1;
        if (dialEl.dataset.action === "timer-dial") {
          comp.delay = Math.min(10, Math.max(0.3, Math.round((comp.delay + dir * 0.2) * 10) / 10));
          playIndusSound("dial");
        } else if (dialEl.dataset.action === "thermal-dial") {
          const cur = Number(comp.irSetting || 3.25);
          comp.irSetting = Math.min(4.0, Math.max(2.5, Math.round((cur + dir * 0.25) * 100) / 100));
          playIndusSound("dial");
        }
        return;
      }
      e.preventDefault();
      const rawFactor = Math.exp(-e.deltaY * 0.0018);
      const factor = Math.min(1.22, Math.max(0.82, rawFactor));
      const rootPt = screenToSvgRoot(e.clientX, e.clientY);
      zoomAt(zoom * factor, rootPt.x, rootPt.y);
    },
    { passive: false }
  );
  $("z-in")?.addEventListener("click", () => zoomAt(zoom * 1.18, 590, 370));
  $("z-out")?.addEventListener("click", () => zoomAt(zoom / 1.18, 590, 370));
  $("z-fit")?.addEventListener("click", () => { zoom = 1; panX = 0; panY = 0; updateViewportTransform(); });

  function loadInitialEmptyBoard() {
    bl.innerHTML = drawStaticPanelBackdrop(showMotor);
    cl.innerHTML = "";
    wl.innerHTML = "";
    if (hl) hl.innerHTML = "";
    pos = {};
    termDir = {};
    eng.load([], []);

    const fixedItems = [
      { comp: C("X21", "tb_x21", ["1", "2", "3", "4", "5"], { fixed: true }), x: 424, y: 566 },
      { comp: C("X23", "tb_x23", ["1", "2", "3", "4", "5", "6"], { fixed: true }), x: 626, y: 566 },
      { comp: C("X22", "tb_x22", ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"], { fixed: true }), x: 850, y: 566 },
      { comp: C("P2_X22", "p2_x22", ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"], { fixed: true }), x: 46, y: 356 },
    ];
    if (showMotor) {
      fixedItems.push({ comp: C("M1", "motor3", [], { fixed: true, mode: "ARRÊT", dir: 0, angle: 0 }), x: 34, y: 464 });
    }

    fixedItems.forEach(({ comp, x, y }) => {
      eng.comps.push(comp);
      placeComp(comp, x, y);
    });

    initialComps.forEach(({ key, id, x, y }) => {
      const def = INDUS_CATALOG.find((k) => k.key === key);
      if (!def) return;
      const comp = def.create(id, 1);
      eng.comps.push(comp);
      placeComp(comp, x, y);
    });

    drawWires();
  }

  let lastDiagSig = "";

  function renderFrame(dt) {
    for (const c of eng.comps) {
      if (!c.g) continue;
      const sig = getCompVisualSig(c);
      if (sig !== c._visSig) {
        c._visSig = sig;
        c.f.innerHTML = DR[c.type](c);
      }
    }

    const showFlux = $("flux")?.checked ?? true;
    eng.wires.forEach((w, i) => {
      const g = wl.children[i];
      if (!g) return;
      const path = g.querySelector(".wire-path");
      if (!path) return;
      path.classList.toggle("flux-elec", showFlux && w.live === 1);
    });

    const mini = $("power-status-mini");
    if (mini) mini.textContent = eng.power ? powerLabelOn : "HORS TENSION";

    const folioSig = [
      rightFolioTab,
      eng.power ? 1 : 0,
      eng.wires.length,
      ...eng.comps.map((c) => `${c.id}:${c.closed ? 1 : 0}:${c.on ? 1 : 0}:${c.manualPush ? 1 : 0}:${c.pressed ? 1 : 0}:${c.tripped ? 1 : 0}:${c.timedOut ? 1 : 0}:${Math.round((c.elapsed || 0) * 10)}:${Math.round((c.currentA || 0) * 10)}:${c.mode || ""}:${c.bridges ? Object.keys(c.bridges).filter((k) => c.bridges[k]).join(",") : ""}:${c.openKnives ? Object.keys(c.openKnives).filter((k) => c.openKnives[k]).join(",") : ""}`),
    ].join(";");

    if (folioSig !== lastFolioSig) {
      lastFolioSig = folioSig;
      renderRightFolio();
    }

    if (folioSig !== lastDiagSig) {
      lastDiagSig = folioSig;
      const log = $("log");
      if (log) {
        const items = [];
        for (const c of eng.comps) {
          if (c.type.startsWith("tb_") || c.type === "p2_x22") continue;
          if (c.type === "diff" || c.type === "mcb") {
            items.push(`<div class="erea-diag-item ${c.closed ? "is-active" : ""}"><b>${c.id}</b><span>${c.closed ? "ON" : "OFF"}</span></div>`);
          } else if (c.type === "timer") {
            const st = c.timedOut ? "FIN" : c.on ? `${(c.elapsed || 0).toFixed(1)}s` : `${c.delay.toFixed(1)}s`;
            items.push(`<div class="erea-diag-item ${c.on ? "is-active" : ""}"><b>${c.id}</b><span>${st}</span></div>`);
          } else if (c.type === "thermal") {
            items.push(`<div class="erea-diag-item ${c.tripped ? "" : "is-active"}"><b>${c.id}</b><span>${c.tripped ? "DÉFAUT" : `OK (${c.resetMode || "H"})`}</span></div>`);
          } else if (c.type === "motor3") {
            const iTxt = c.currentA > 0.05 ? ` — ${c.currentA.toFixed(1)} A` : "";
            items.push(`<div class="erea-diag-item ${c.dir ? "is-active" : ""}"><b>${c.id}</b><span>${c.mode || "ARRÊT"}${iTxt}</span></div>`);
          } else if (c.on || c.manualPush) {
            items.push(`<div class="erea-diag-item is-active"><b>${c.id}</b><span>${c.on ? "ON" : "TEST"}</span></div>`);
          } else if (c.pressed) {
            items.push(`<div class="erea-diag-item is-active"><b>${c.id}</b><span>Appuyé</span></div>`);
          } else {
            items.push(`<div class="erea-diag-item"><b>${c.id}</b><span>0</span></div>`);
          }
        }
        log.innerHTML = items.join("");
      }
    }

    if (!movingComp && !draggingHandle && !rightBendPending && !draggingDial && !history.isApplying()) {
      const snapStr = JSON.stringify(captureSnapshot());
      if (snapStr !== lastPersistedSig) {
        lastPersistedSig = snapStr;
        history.push(snapStr);
        storage.save(JSON.parse(snapStr));
      }
    }
  }

  const labId = labKind === "tp1" ? "lab07" : labKind === "tp2" ? "lab08" : "lab09";
  const labBadge = labKind === "tp1" ? "LAB 07 — TP 1" : labKind === "tp2" ? "LAB 08 — TP 2" : "LAB 09 — TP 3";
  const storage = createAutoStorage(`laboapp_indus_${labKind}`);
  let lastPersistedSig = "";

  function captureSnapshot() {
    return {
      labKind,
      comps: eng.comps
        .filter((c) => !c.fixed)
        .map((c) => ({
          id: c.id,
          type: c.type,
          terms: [...(c.terms || [])],
          x: c.x,
          y: c.y,
          rot: c.rot || 0,
          no: c.no,
          color: c.color,
          sym: c.sym,
          coils: c.coils,
          delay: c.delay,
          closed: c.closed,
          irSetting: c.irSetting,
          resetMode: c.resetMode,
          hasAux: !!c.hasAux,
        })),
      borniers: Object.fromEntries(
        eng.comps
          .filter((c) => c.fixed && (c.type.startsWith("tb_") || c.type === "p2_x22"))
          .map((c) => [c.id, { bridges: { ...(c.bridges || {}) }, openKnives: { ...(c.openKnives || {}) } }])
      ),
      wires: eng.wires.map((w) => ({
        a: w.a,
        b: w.b,
        color: w.color || w.col || "#d92626",
        shape: w.shape || (w.custom ? "ortho" : "duct"),
        custom: !!w.custom,
        pts: (w.pts || []).map((pt) => [Math.round(pt[0]), Math.round(pt[1])]),
      })),
    };
  }

  function applySnapshot(snap) {
    if (!snap || !Array.isArray(snap.comps) || !Array.isArray(snap.wires)) return;
    bl.innerHTML = drawStaticPanelBackdrop(showMotor);
    cl.innerHTML = "";
    wl.innerHTML = "";
    if (hl) hl.innerHTML = "";
    pos = {};
    termDir = {};
    selectedWireIdx = -1;
    pendingTerm = null;
    eng.load([], []);

    const savedBorniers = snap.borniers || {};
    const fixedItems = [
      { comp: C("X21", "tb_x21", ["1", "2", "3", "4", "5"], { fixed: true, bridges: { ...(savedBorniers.X21?.bridges || {}) } }), x: 424, y: 566 },
      { comp: C("X23", "tb_x23", ["1", "2", "3", "4", "5", "6"], { fixed: true, bridges: { ...(savedBorniers.X23?.bridges || {}) } }), x: 626, y: 566 },
      { comp: C("X22", "tb_x22", ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"], { fixed: true, bridges: { ...(savedBorniers.X22?.bridges || {}) }, openKnives: { ...(savedBorniers.X22?.openKnives || {}) } }), x: 850, y: 566 },
      { comp: C("P2_X22", "p2_x22", ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"], { fixed: true, bridges: { ...(savedBorniers.P2_X22?.bridges || {}) }, openKnives: { ...(savedBorniers.P2_X22?.openKnives || {}) } }), x: 46, y: 356 },
    ];
    if (showMotor) {
      fixedItems.push({ comp: C("M1", "motor3", [], { fixed: true, mode: "ARRÊT", dir: 0, angle: 0, currentA: 0, peakA: 0 }), x: 34, y: 464 });
    }
    fixedItems.forEach(({ comp, x, y }) => {
      eng.comps.push(comp);
      placeComp(comp, x, y);
    });

    snap.comps.forEach((sc) => {
      const comp = C(sc.id, sc.type, sc.terms || [], {
        rot: sc.rot || 0,
        no: sc.no,
        color: sc.color,
        sym: sc.sym,
        coils: sc.coils,
        delay: sc.delay ?? 3.0,
        elapsed: 0,
        timedOut: false,
        closed: sc.closed ?? true,
        irSetting: sc.irSetting,
        resetMode: sc.resetMode,
        hasAux: !!sc.hasAux,
        on: false,
        pressed: false,
        tripped: false,
      });
      eng.comps.push(comp);
      placeComp(comp, sc.x ?? 420, sc.y ?? 327);
    });

    eng.wires = snap.wires
      .filter((w) => pos[w.a] && pos[w.b])
      .map((w, idx) => {
        const shape = w.shape || (w.custom ? "ortho" : "duct");
        const hasPts = Array.isArray(w.pts) && w.pts.length > 0;
        const pts =
          shape === "straight" || shape === "curve"
            ? []
            : hasPts
              ? w.pts.map((pt) => [pt[0], pt[1]])
              : computeDuctRoute(pos[w.a], pos[w.b], termDir[w.a] || "u", termDir[w.b] || "u", idx);
        return {
          a: w.a,
          b: w.b,
          color: w.color || w.col || "#d92626",
          shape,
          custom: shape !== "duct" ? true : hasPts ? !!w.custom : false,
          pts,
          live: 0,
        };
      });

    lastPersistedSig = JSON.stringify(captureSnapshot());
    lastFolioSig = "";
    drawWires();
  }

  let undoBtn = null;
  let redoBtn = null;
  const history = createHistoryStack({
    max: 50,
    onApply: (snap) => {
      applySnapshot(snap);
      storage.save(snap);
    },
    onUpdate: ({ canUndo, canRedo }) => {
      if (undoBtn) undoBtn.disabled = !canUndo;
      if (redoBtn) redoBtn.disabled = !canRedo;
    },
  });
  history.bindShortcuts(() => eng.power);

  function mountPresentationToolbar() {
    const topRight = document.querySelector(".erea-topbar__right");
    const clrWiresBtn = $("clr-wires");
    if (topRight && clrWiresBtn) {
      const grp = document.createElement("div");
      grp.className = "wb-tool-group";
      grp.innerHTML = `
        <button type="button" class="wb-mini-btn" id="btn-undo" title="Annuler (Ctrl+Z)" disabled>Annuler</button>
        <button type="button" class="wb-mini-btn" id="btn-redo" title="Rétablir (Ctrl+Y)" disabled>Rétablir</button>
        <button type="button" class="wb-mini-btn" id="btn-save-json" title="Sauvegarder le câblage (.json)">Exporter</button>
        <button type="button" class="wb-mini-btn" id="btn-load-json" title="Charger un câblage (.json)">Importer</button>
      `;
      topRight.insertBefore(grp, clrWiresBtn);
      undoBtn = $("btn-undo");
      redoBtn = $("btn-redo");
      undoBtn?.addEventListener("click", () => { if (!isLockedByPower()) history.undo(); });
      redoBtn?.addEventListener("click", () => { if (!isLockedByPower()) history.redo(); });
      $("btn-save-json")?.addEventListener("click", () => {
        exportJsonFile(captureSnapshot(), `${labId}-cablage.json`);
        showMsg("Câblage sauvegardé en fichier JSON.");
      });
      $("btn-load-json")?.addEventListener("click", () => {
        if (isLockedByPower()) return;
        promptImportJsonFile(
          (data) => {
            applySnapshot(data);
            history.push(captureSnapshot());
            storage.save(captureSnapshot());
            showMsg("Câblage JSON importé avec succès.");
          },
          () => showMsg("Fichier JSON invalide.")
        );
      });
    }

    const folioSectionHdr = document.querySelector("#right-panel .erea-section--grow .erea-section__hdr");
    if (folioSectionHdr) {
      const rightControls = document.createElement("div");
      rightControls.className = "wb-tool-group";

      if (showMotor) {
        const tabs = document.createElement("div");
        tabs.className = "wb-seg-tabs";
        tabs.innerHTML = `
          <button type="button" class="wb-seg-tab is-active" data-tab="cmd">Commande</button>
          <button type="button" class="wb-seg-tab" data-tab="pwr">Puissance 3~</button>
        `;
        tabs.querySelectorAll(".wb-seg-tab").forEach((btn) => {
          btn.addEventListener("click", () => {
            rightFolioTab = btn.dataset.tab;
            tabs.querySelectorAll(".wb-seg-tab").forEach((b) => b.classList.toggle("is-active", b === btn));
            lastFolioSig = "";
            renderRightFolio();
          });
        });
        rightControls.appendChild(tabs);
      }

      const expSvg = document.createElement("button");
      expSvg.type = "button";
      expSvg.className = "wb-mini-btn";
      expSvg.id = "btn-export-svg";
      expSvg.title = "Télécharger le schéma avec cartouche (.svg)";
      expSvg.textContent = "SVG";

      const expPdf = document.createElement("button");
      expPdf.type = "button";
      expPdf.className = "wb-mini-btn";
      expPdf.id = "btn-export-pdf";
      expPdf.title = "Imprimer / Enregistrer en PDF avec cartouche";
      expPdf.textContent = "PDF";

      const buildExportOpts = () => ({
        svgEl: $("folio-svg"),
        labBadge,
        title: document.querySelector(".erea-topbar__title")?.textContent?.trim() || "Schéma industriel",
        subtitle: rightFolioTab === "pwr" ? "Schéma de puissance triphasé 400 V" : "Schéma de commande développé — Bornes & Borniers X22",
        notesText: $("eq-readonly")?.textContent || "",
        filename: `${labId}-${rightFolioTab === "pwr" ? "puissance" : "commande"}.svg`,
      });
      expSvg.addEventListener("click", () => exportFolioSvg(buildExportOpts()));
      expPdf.addEventListener("click", () => printFolioSheet(buildExportOpts()));

      rightControls.appendChild(expSvg);
      rightControls.appendChild(expPdf);

      const oldSub = folioSectionHdr.querySelector(".erea-section__sub");
      if (oldSub) oldSub.replaceWith(rightControls);
      else folioSectionHdr.appendChild(rightControls);
    }

    const tips = document.querySelector(".erea-palette__tips");
    if (tips) {
      tips.innerHTML = `
        <div><b>Bornes</b> : 2 fils max / borne — <b>2×clic</b> photo &amp; vue du dessus</div>
        <div><b>Câble</b> : clic gauche couleur &amp; forme — clic droit ajouter un coude</div>
        <div><b>R</b> pivoter — <b>Ctrl+Z / Ctrl+Y</b> annuler / rétablir</div>
      `;
    }
  }

  $("clr-all")?.addEventListener("click", () => {
    storage.clear();
    const s = captureSnapshot();
    lastPersistedSig = JSON.stringify(s);
    history.reset(s);
  });

  let lastTime = performance.now();
  function mainLoop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    eng.step(dt);

    if (eng.tripReason) {
      const msg = eng.tripReason;
      eng.tripReason = "";
      updatePowerUI();
      showMsg(msg);
      sv.classList.add("spark");
      setTimeout(() => sv.classList.remove("spark"), 900);
    }

    renderFrame(dt);
    requestAnimationFrame(mainLoop);
  }

  renderCategories();
  renderPalette();
  mountPresentationToolbar();

  const saved = storage.load();
  if (saved && Array.isArray(saved.comps) && saved.comps.length > 0 && Array.isArray(saved.wires) && saved.wires.length > 0) {
    try {
      applySnapshot(saved);
    } catch (err) {
      console.warn("Restauration sauvegarde industrielle impossible, réinitialisation :", err);
      loadInitialEmptyBoard();
    }
  } else {
    loadInitialEmptyBoard();
  }
  const initSnap = captureSnapshot();
  lastPersistedSig = JSON.stringify(initSnap);
  history.reset(initSnap);

  updatePowerUI();

  initAdminMode({
    labId,
    labTitle:
      labKind === "tp1"
        ? "Contacteur, Voyant & Tempo"
        : labKind === "tp2"
          ? "Moteur 2 sens & Thermique F1"
          : "Démarrage Étoile-Triangle (Y → Δ)",
    labSubtitle:
      labKind === "tp1"
        ? "Goulottes et borniers X21/X22 : auto-maintien KM1, temporisation KT1 et test des sectionneurs."
        : labKind === "tp2"
          ? "Inversion de sens triphasée KM1/KM2, verrouillage électrique croisé 21-22 et relais thermique F1."
          : "Commutation temporisée Y → Δ (KM1/KM2/KM3 + KT1), réduction du courant d'appel et protection thermique F1.",
    presets: INDUS_ADMIN_PRESETS[labKind] || [],
    supportsAutoPower: true,
    onLoadPreset: (preset, { autoPower } = {}) => {
      eng.power = false;
      eng.tripped = false;
      eng.tripReason = "";
      meterMode = false;
      $("meter-toggle")?.classList.remove("erea-btn--active");
      if ($("meter-bar")) $("meter-bar").hidden = true;
      const snap = preset.build();
      applySnapshot(snap);
      if (autoPower) {
        eng.power = true;
        eng.step(0.016);
      }
      updatePowerUI();
      drawWires();
      renderRightFolio();
      const loadedSnap = captureSnapshot();
      history.push(loadedSnap);
      storage.save(loadedSnap);
    },
    onReset: () => {
      eng.power = false;
      eng.tripped = false;
      eng.tripReason = "";
      loadInitialEmptyBoard();
      updatePowerUI();
      const emptySnap = captureSnapshot();
      history.reset(emptySnap);
      storage.clear();
    },
  });

  requestAnimationFrame(mainLoop);
}
