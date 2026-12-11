import {
  EREA_CATALOG,
  geo as defaultGeo,
  rotatePoint,
  isPneuTerm,
  termLabel,
  plugSvg,
  renderTerminalsSvg,
  parseSensorDefaults,
} from "../assets/erea/connectors.js";
import { buildDrawers as defaultBuildDrawers } from "../assets/erea/images.js";
import {
  createHistoryStack,
  createAutoStorage,
  exportJsonFile,
  promptImportJsonFile,
  exportFolioSvg,
  printFolioSheet,
} from "./workbench-tools.js";
import { initAdminMode } from "./admin-mode.js?v=admin2";
import { EREA_ADMIN_PRESETS } from "./admin-presets.js?v=admin2";

export { EREA_CATALOG };

// Moteur partagé pour les bancs EREA : logique câblée 24 V, pneumatique 6 bar et électropneumatique.

const NS = "http://www.w3.org/2000/svg";

// 1. MOTEUR DE SIMULATION TEMPS RÉEL (ÉLECTRIQUE 24V + PNEUMATIQUE DIRIGÉE 6 BAR)


class EreaEngine {
  constructor() {
    this.comps = [];
    this.wires = [];
    this.power = false;
    this.tripped = false;
    this.short = false;
    this.airLeak = false;
  }

  load(comps, wires = []) {
    this.comps = comps;
    this.wires = wires;
    this.airLeak = false;
  }

  step(dt) {
    const pw = this.power && !this.tripped;
    const isPneuTerm = (fullId) => (fullId.split(".")[1] || "").startsWith("p");
    const findCyl = (name) =>
      this.comps.find((c) => c.type === "cyl" && c.id.toUpperCase() === (name || "").toUpperCase());

    // 1) Mise à jour des capteurs fins de course (automatique par le vérin + test manuel au clic)
    for (const c of this.comps) {
      if (c.type === "sens" || c.type === "v32s") {
        const cyl = findCyl(c.cyl);
        const autoPressed = cyl ? (Number(c.end) === 1 ? cyl.pos >= 0.95 : cyl.pos <= 0.05) : false;
        c.autoPressed = autoPressed;
        c.pressed = autoPressed || !!c.manualPressed || !!c.latch;
      }
    }

    // 2) Résolution ÉLECTRIQUE 24V DC (Union-Find sur les conducteurs électriques)
    const ePar = new Map();
    const eFind = (x) => {
      if (!ePar.has(x)) ePar.set(x, x);
      let r = x;
      while (ePar.get(r) !== r) r = ePar.get(r);
      let cur = x;
      while (ePar.get(cur) !== r) {
        const nxt = ePar.get(cur);
        ePar.set(cur, r);
        cur = nxt;
      }
      return r;
    };
    const eUnion = (a, b) => {
      const ra = eFind(a);
      const rb = eFind(b);
      if (ra !== rb) ePar.set(ra, rb);
    };

    for (const w of this.wires) {
      if (!isPneuTerm(w.a) && !isPneuTerm(w.b)) eUnion(w.a, w.b);
    }

    for (const c of this.comps) {
      if (c.isBoard) continue;
      const T = (t) => `${c.id}.${t}`;
      const ty = c.type;
      if ((ty === "psu_erea" || ty === "psu") && pw) {
        eUnion("P", T("+1"));
        eUnion("P", T("+2"));
        eUnion("N", T("-1"));
        eUnion("N", T("-2"));
      }
      if (ty === "term_block") {
        eUnion(T("1"), T("2"));
        eUnion(T("2"), T("3"));
        eUnion(T("3"), T("4"));
      }
      if (ty === "btn" || ty === "au") {
        const closed = c.no ? !!c.pressed : !c.pressed;
        if (closed) eUnion(T(c.terms[0]), T(c.terms[1]));
      }
      if (ty === "relay_erea" || ty === "relay") {
        for (let g = 1; g <= 4; g += 1) {
          if (c.terms.includes(`${g}1`)) {
            eUnion(T(`${g}1`), T(`${g}${c.on ? "4" : "2"}`));
          }
        }
      }
      if (ty === "sens") {
        eUnion(T("C"), T(c.pressed ? "NO" : "NF"));
      }
    }

    // Détection court-circuit franc +24V / 0V
    if (pw && eFind("P") === eFind("N")) {
      this.tripped = true;
      this.power = false;
      this.short = true;
      return;
    }

    const isHi = (x) => pw && eFind(x) === eFind("P");
    const isLo = (x) => pw && eFind(x) === eFind("N");

    // Mise à jour des actionneurs électriques (bobines relais, voyants, moteurs, électrovannes)
    for (const c of this.comps) {
      if (c.isBoard) continue;
      const T = (t) => `${c.id}.${t}`;
      const ty = c.type;
      if (c.coils) {
        c.act = c.coils.map(([a, b]) => (isHi(T(a)) && isLo(T(b))) || (isHi(T(b)) && isLo(T(a))));
        c.pol = c.coils.map(([a, b]) => (isHi(T(a)) && isLo(T(b)) ? 1 : isHi(T(b)) && isLo(T(a)) ? -1 : 0));
      }
      if (ty === "lamp" || ty === "relay_erea" || ty === "relay" || ty === "v32e") {
        c.on = !!(c.act && c.act[0]);
      }
      if (ty === "motor") {
        c.dir = c.pol ? c.pol[0] : 0;
      }
      if (ty === "v52e") {
        const a = !!(c.act && c.act[0]);
        const b = !!(c.act && c.act[1]);
        c.conflict = a && b;
        if (a && !b) c.s = 1;
        else if (b && !a) c.s = 2;
      }
    }

    // 3) Résolution PNEUMATIQUE DIRIGÉE 6 BAR (réseaux passifs + distributeurs orientés + échappements)
    const pAdj = new Map();
    const addPassiveEdge = (a, b) => {
      if (!pAdj.has(a)) pAdj.set(a, []);
      if (!pAdj.has(b)) pAdj.set(b, []);
      pAdj.get(a).push(b);
      pAdj.get(b).push(a);
    };

    for (const c of this.comps) {
      if (c.isBoard) continue;
      for (const t of c.terms) {
        if (t.startsWith("p")) {
          const full = `${c.id}.${t}`;
          if (!pAdj.has(full)) pAdj.set(full, []);
        }
      }
      if (c.type === "pneu_tee") {
        addPassiveEdge(`${c.id}.p1`, `${c.id}.p2`);
        addPassiveEdge(`${c.id}.p2`, `${c.id}.p3`);
        addPassiveEdge(`${c.id}.p1`, `${c.id}.p3`);
      } else if (c.type === "pneu_manifold") {
        addPassiveEdge(`${c.id}.p1`, `${c.id}.p2`);
        addPassiveEdge(`${c.id}.p2`, `${c.id}.p3`);
        addPassiveEdge(`${c.id}.p3`, `${c.id}.p4`);
      }
    }

    for (const w of this.wires) {
      if (isPneuTerm(w.a) && isPneuTerm(w.b)) {
        addPassiveEdge(w.a, w.b);
      }
    }

    // Composantes connexes des conduites passives (tuyaux + raccords en T + nourrices)
    const termNet = new Map();
    let netCounter = 0;
    for (const term of pAdj.keys()) {
      if (termNet.has(term)) continue;
      const nid = netCounter++;
      const q = [term];
      termNet.set(term, nid);
      while (q.length) {
        const u = q.shift();
        for (const v of pAdj.get(u) || []) {
          if (!termNet.has(v)) {
            termNet.set(v, nid);
            q.push(v);
          }
        }
      }
    }
    const netOf = (term) => termNet.get(term);

    // Propagation monotone de la pression dirigée (Source -> distributeurs ouverts -> cellules ET/OU)
    const propagateSupply = (blockedNets) => {
      const supplied = new Set();
      if (pw) {
        for (const c of this.comps) {
          if (c.type === "src") {
            for (const t of c.terms) {
              const nid = netOf(`${c.id}.${t}`);
              if (nid !== undefined && !blockedNets.has(nid)) supplied.add(nid);
            }
          }
        }
      }

      for (let pass = 0; pass < 20; pass += 1) {
        let changed = false;
        const supplyTerm = (term) => {
          const nid = netOf(term);
          if (nid !== undefined && !blockedNets.has(nid) && !supplied.has(nid)) {
            supplied.add(nid);
            changed = true;
          }
        };
        const hasP = (term) => supplied.has(netOf(term));

        for (const c of this.comps) {
          if (c.isBoard) continue;
          const T = (t) => `${c.id}.${t}`;
          const ty = c.type;
          if ((ty === "v32m" || ty === "v32s") && c.pressed && hasP(T("pP"))) {
            supplyTerm(T("pA"));
          } else if (ty === "v32e" && c.on && hasP(T("pP"))) {
            supplyTerm(T("pA"));
          } else if (ty === "v52" || ty === "v52e") {
            if (c.s === 1 && hasP(T("p1"))) supplyTerm(T("p4"));
            if (c.s === 2 && hasP(T("p1"))) supplyTerm(T("p2"));
          } else if (ty === "pneu_and") {
            const out = hasP(T("pA")) && hasP(T("pB"));
            c.on = out;
            if (out) supplyTerm(T("pS"));
          } else if (ty === "pneu_or") {
            const out = hasP(T("pA")) || hasP(T("pB"));
            c.on = out;
            if (out) supplyTerm(T("pS"));
          }
        }
        if (!changed) break;
      }
      return supplied;
    };

    const initialSupplied = propagateSupply(new Set());

    // Repérer les sorties mises à l'échappement (0 bar) pour détecter les fuites (ex: 2 sorties sur un T sans cellule OU)
    const exhaustedNets = new Set();
    const markExhaust = (term) => {
      const nid = netOf(term);
      if (nid !== undefined) exhaustedNets.add(nid);
    };
    for (const c of this.comps) {
      if (c.isBoard) continue;
      const T = (t) => `${c.id}.${t}`;
      const ty = c.type;
      if ((ty === "v32m" || ty === "v32s") && !c.pressed) markExhaust(T("pA"));
      if (ty === "v32e" && !c.on) markExhaust(T("pA"));
      if (ty === "v52" || ty === "v52e") {
        if (c.s === 1) markExhaust(T("p2"));
        if (c.s === 2) markExhaust(T("p4"));
      }
      if ((ty === "pneu_and" || ty === "pneu_or") && !c.on) markExhaust(T("pS"));
    }

    const leakedNets = new Set();
    for (const nid of initialSupplied) {
      if (exhaustedNets.has(nid)) leakedNets.add(nid);
    }
    this.airLeak = leakedNets.size > 0;

    // Re-propagation propre en excluant les réseaux en fuite vers l'échappement
    const pressurizedNets = leakedNets.size > 0 ? propagateSupply(leakedNets) : initialSupplied;
    const isAir = (term) => pw && pressurizedNets.has(netOf(term));

    // BFS de profondeur depuis la source 6 bar pour déterminer le sens réel d'écoulement dans chaque tuyau
    const depth = new Map();
    const bfsQ = [];
    if (pw) {
      for (const c of this.comps) {
        if (c.type === "src") {
          for (const t of c.terms) {
            const full = `${c.id}.${t}`;
            if (isAir(full) && !depth.has(full)) {
              depth.set(full, 0);
              bfsQ.push(full);
            }
          }
        }
      }
    }

    // Transitions dirigées ouvertes dans les distributeurs / cellules
    const valveOutEdges = new Map();
    const addValveEdge = (from, to) => {
      if (!isAir(from) || !isAir(to)) return;
      if (!valveOutEdges.has(from)) valveOutEdges.set(from, []);
      valveOutEdges.get(from).push(to);
    };
    for (const c of this.comps) {
      if (c.isBoard) continue;
      const T = (t) => `${c.id}.${t}`;
      const ty = c.type;
      if ((ty === "v32m" || ty === "v32s") && c.pressed) addValveEdge(T("pP"), T("pA"));
      else if (ty === "v32e" && c.on) addValveEdge(T("pP"), T("pA"));
      else if (ty === "v52" || ty === "v52e") {
        if (c.s === 1) addValveEdge(T("p1"), T("p4"));
        if (c.s === 2) addValveEdge(T("p1"), T("p2"));
      } else if (ty === "pneu_and" && c.on) {
        addValveEdge(T("pA"), T("pS"));
        addValveEdge(T("pB"), T("pS"));
      } else if (ty === "pneu_or" && c.on) {
        addValveEdge(T("pA"), T("pS"));
        addValveEdge(T("pB"), T("pS"));
      }
    }

    while (bfsQ.length) {
      const u = bfsQ.shift();
      const du = depth.get(u);
      for (const v of pAdj.get(u) || []) {
        if (isAir(v) && !depth.has(v)) {
          depth.set(v, du + 1);
          bfsQ.push(v);
        }
      }
      for (const v of valveOutEdges.get(u) || []) {
        if (isAir(v) && !depth.has(v)) {
          depth.set(v, du + 1);
          bfsQ.push(v);
        }
      }
    }

    // 4) Pilotage des distributeurs 5/2 air, raccords en T et course des vérins
    for (const c of this.comps) {
      if (c.isBoard) continue;
      const T = (t) => `${c.id}.${t}`;
      const ty = c.type;
      if (ty === "pneu_tee" || ty === "pneu_manifold") {
        c.pPress = isAir(T("p1"));
      }
      if (ty === "v52") {
        const a = isAir(T("p14"));
        const b = isAir(T("p12"));
        c.p14On = a;
        c.p12On = b;
        c.conflict = a && b;
        if (a && !b) c.s = 1;
        else if (b && !a) c.s = 2;
      }
      if (ty === "cyl") {
        const pPlus = isAir(T("p+"));
        const pMinus = c.single ? false : isAir(T("p-"));
        c.pPlusOn = pPlus;
        c.pMinusOn = pMinus;
        const speed = 0.62 * dt;
        const prev = c.pos;
        if (c.single) {
          c.pos += pPlus ? speed : -speed;
        } else {
          if (pPlus && !pMinus) c.pos += speed;
          else if (pMinus && !pPlus) c.pos -= speed;
        }
        c.pos = Math.max(0, Math.min(1, c.pos));
        c.vel = c.pos - prev;
      }
    }

    // 5) État de chaque fil / tuyau (pression, fuite, et direction exacte du flux)
    for (const w of this.wires) {
      if (isPneuTerm(w.a)) {
        const nid = netOf(w.a);
        if (pw && leakedNets.has(nid)) {
          w.live = 4;
          w.flowDir = 0;
        } else if (isAir(w.a)) {
          w.live = 2;
          const da = depth.has(w.a) ? depth.get(w.a) : 9999;
          const db = depth.has(w.b) ? depth.get(w.b) : 9999;
          w.flowDir = da <= db ? 1 : -1;
        } else {
          w.live = 0;
          w.flowDir = 0;
        }
      } else {
        w.live = isHi(w.a) ? 1 : isLo(w.a) ? 3 : 0;
        w.flowDir = 1;
      }
    }
  }
}

// 4. INITIALISATION DU BANC POUR UN LABO DONNÉ (LAB 01 / LAB 02 / LAB 03)
export function initEreaWorkbench({
  mode = "elec",          // "elec" | "pneu" | "epneu"
  allowedKeys = [],
  categories = [],
  defaultTitle = "",
  powerLabelOn = "24V DC : ON",
  powerLabelOff = "Alimentation OFF",
  defaultWireColor = "#d92626",
  onQuickBoardKeys = ["panel_beige"],
  assets = null,
}) {
  const eng = new EreaEngine();
  const geo = assets?.connectors?.geo || defaultGeo;
  const drawerFactory = assets?.images?.buildDrawers || defaultBuildDrawers;
  const { DR, DR_IEC } = drawerFactory(eng);
  const $ = (id) => document.getElementById(id);

  const sv = $("sv");
  const viewport = $("viewport");
  const bl = $("bl");
  const cl = $("cl");
  const wl = $("wl");
  const gh = $("gh");

  let hl = $("hl");
  if (!hl && viewport) {
    hl = document.createElementNS(NS, "g");
    hl.id = "hl";
    viewport.appendChild(hl);
  }

  let wireBar = $("wire-bar");
  if (!wireBar && sv?.parentElement) {
    wireBar = document.createElement("div");
    wireBar.className = "indus-wire-bar";
    wireBar.id = "wire-bar";
    wireBar.hidden = true;
    wireBar.innerHTML = `
      <span class="indus-wire-bar__tag" id="wire-bar-tag">Câble</span>
      <button type="button" id="wire-snap-btn" class="is-active" title="Aimantation 90° pour des câblages propres">Snap 90° : ON</button>
      <button type="button" id="wire-add-bend-btn" title="Ajouter un coude sur le segment le plus long">+ Angle</button>
      <button type="button" id="wire-auto-btn" title="Revenir à la courbe automatique sans angle">Courbe auto</button>
      <button type="button" id="wire-del-btn" class="is-danger" title="Couper ce câble">Couper</button>
    `;
    sv.parentElement.appendChild(wireBar);
  }

  const catalog = assets?.connectors?.catalog || EREA_CATALOG.filter((item) => allowedKeys.includes(item.key));

  let canvasSymbolMode = "real";
  let wireCol = defaultWireColor;
  let wireDash = "";
  let selectedWireIdx = -1;
  let snap90 = true;
  let dragTerm = null;
  let pendingTerm = null;
  let heldBtn = null;
  let movingComp = null;
  let draggingHandle = null; // { wireIdx, ptIdx }
  let rightBendPending = null; // { wireIdx, wasSelected, startClientX, startClientY, startSvg, shiftKey }
  let suppressNextContextMenu = false;
  let palDragging = null;
  let tmpWire = null;
  let pos = {};
  let lockBoards = true;
  let hoveredCompId = null;
  let selectedCompId = null;

  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let isPanning = false;
  let panStart = { x: 0, y: 0 };
  let spacePressed = false;
  let isSplitFolio = false;
  let savedRightWidth = 380;
  let isLeftCollapsed = false;
  let isRightCollapsed = false;

  // Connecteurs & bornes importés depuis assets/connectors.js

  function showMsg(txt) {
    const bar = $("msg-bar");
    const el = $("msg-txt");
    if (!bar || !el) return;
    el.textContent = txt;
    bar.hidden = false;
    clearTimeout(showMsg.timer);
    showMsg.timer = setTimeout(() => { bar.hidden = true; }, 4200);
  }

  function isLockedByPower() {
    if (eng.power) {
      showMsg("Modification sous tension / pression interdite ! Coupez d'abord l'alimentation.");
      return true;
    }
    return false;
  }

  function nextUniqueId(prefix) {
    const existing = new Set(eng.comps.map((c) => c.id));
    if (prefix === "A") {
      for (const L of ["A", "B", "C", "D", "E", "F"]) {
        if (!existing.has(L)) return { id: L, num: 1 };
      }
    }
    if (prefix === "a") {
      const list = ["a0", "a1", "b0", "b1", "c0", "c1", "d0", "d1"];
      for (let i = 0; i < list.length; i += 1) {
        if (!existing.has(list[i])) return { id: list[i], num: i + 1 };
      }
    }
    if ((prefix === "AU" || prefix === "PSU" || prefix === "AIR") && !existing.has(prefix)) {
      return { id: prefix, num: 1 };
    }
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
      // fallback
    }
    const rect = sv.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 0, y: 0 };
    const scale = Math.min(rect.width / 1150, rect.height / 760) || 1;
    const ox = (rect.width - 1150 * scale) / 2;
    const oy = (rect.height - 760 * scale) / 2;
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

  function centerAndFitCanvas() {
    if (!eng.comps.length) {
      zoom = 1;
      panX = 0;
      panY = 0;
      updateViewportTransform();
      return;
    }
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    eng.comps.forEach((c) => {
      const G = c.G || geo(c);
      minX = Math.min(minX, c.x);
      minY = Math.min(minY, c.y);
      maxX = Math.max(maxX, c.x + G.w);
      maxY = Math.max(maxY, c.y + G.h + (c.type === "panel_beige" ? 95 : 15));
    });
    const bw = Math.max(200, maxX - minX);
    const bh = Math.max(200, maxY - minY);
    const pad = 55;
    zoom = Math.min(1.3, Math.max(0.5, Math.min((1150 - pad * 2) / bw, (760 - pad * 2) / bh)));
    panX = 575 - ((minX + maxX) / 2) * zoom;
    panY = 380 - ((minY + maxY) / 2) * zoom;
    updateViewportTransform();
  }

  function updateEmptyHint() {
    const hint = $("empty-hint");
    if (hint) hint.hidden = eng.comps.length > 0;
  }

  function svgPt(e) {
    const root = screenToSvgRoot(e.clientX, e.clientY);
    return {
      x: (root.x - panX) / zoom,
      y: (root.y - panY) / zoom,
    };
  }

  function wireCtl(a, b, i = 0) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const dist = Math.hypot(dx, dy);
    const spread = ((i % 5) - 2) * 8;
    const sag = Math.max(20, Math.min(88, Math.max(24, dist * 0.22) + spread));
    return [
      [a[0] + dx * 0.16, a[1] + sag],
      [b[0] - dx * 0.16, b[1] + sag],
    ];
  }

  function wirePathD(a, b, i = 0) {
    if (!a || !b) return "";
    const [c1, c2] = wireCtl(a, b, i);
    return `M ${a[0].toFixed(1)},${a[1].toFixed(1)} C ${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${b[0].toFixed(1)},${b[1].toFixed(1)}`;
  }


  function syncTermPositions(c) {
    const G = c.G || geo(c);
    const cx = G.w / 2;
    const cy = G.h / 2;
    G.t.forEach(([t, tx, ty]) => {
      const [rx, ry] = rotatePoint(tx, ty, cx, cy, c.rot || 0);
      pos[`${c.id}.${t}`] = [c.x + rx, c.y + ry];
    });
  }

  function moveComp(c) {
    c.g.setAttribute("transform", `translate(${c.x},${c.y})`);
    const rw = c.g.querySelector(".rot-wrap");
    if (rw && c.G) {
      rw.setAttribute("transform", `rotate(${c.rot || 0} ${c.G.w / 2} ${c.G.h / 2})`);
    }
    syncTermPositions(c);
  }

  function getCompVisualSig(c) {
    let extra = "";
    if (c.type === "cyl") {
      const linked = eng.comps
        .filter((s) => (s.type === "v32s" || s.type === "sens") && (s.cyl || "").toUpperCase() === c.id.toUpperCase())
        .map((s) => `${s.id}:${s.end}:${s.pressed ? 1 : 0}`)
        .join(",");
      extra = `${c.pPlusOn ? 1 : 0}${c.pMinusOn ? 1 : 0}|${linked}`;
    }
    return [
      canvasSymbolMode,
      c.on ? 1 : 0,
      c.pressed ? 1 : 0,
      c.latch ? 1 : 0,
      c.pPress ? 1 : 0,
      c.conflict ? 1 : 0,
      c.p14On ? 1 : 0,
      c.p12On ? 1 : 0,
      c.dir || 0,
      Math.round(c.a || 0),
      c.s || 0,
      Math.round((c.pos || 0) * 100),
      eng.power ? 1 : 0,
      c.act ? c.act.map((v) => (v ? 1 : 0)).join("") : "",
      c.sub || "",
      c.cyl || "",
      c.end ?? "",
      c.id,
      extra,
    ].join("|");
  }

  function placeComp(c, x, y) {
    c.x = x;
    c.y = y;
    const G = (c.G = geo(c));
    const g = document.createElementNS(NS, "g");
    const isBoard = !!c.isBoard;
    g.setAttribute("class", `c ${isBoard && lockBoards ? "board-locked" : ""} ${selectedCompId === c.id ? "is-selected" : ""}`);
    g.dataset.id = c.id;

    const termsHtml = (assets?.connectors?.renderTerminalsSvg || renderTerminalsSvg)(c, G);

    g.innerHTML = `
      <g class="rot-wrap" transform="rotate(${c.rot || 0} ${G.w / 2} ${G.h / 2})">
        <rect class="sel-box" x="-3" y="-3" width="${G.w + 6}" height="${G.h + 6}" rx="5"/>
        <rect class="comp-body-hit" width="${G.w}" height="${G.h}" fill="transparent"/>
        <g class="gfx"></g>
        ${termsHtml}
      </g>
    `;

    g.addEventListener("pointerenter", () => { if (!isBoard) hoveredCompId = c.id; });
    g.addEventListener("pointerleave", () => { if (hoveredCompId === c.id) hoveredCompId = null; });

    if (isBoard) bl.appendChild(g);
    else cl.appendChild(g);

    c.g = g;
    c.f = g.querySelector(".gfx");
    const drawFn = canvasSymbolMode === "iec" && DR_IEC[c.type] ? DR_IEC[c.type] : DR[c.type];
    c.f.innerHTML = drawFn(c);
    c._visSig = getCompVisualSig(c);
    moveComp(c);
    updateEmptyHint();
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
    return segIdx;
  }

  function wireRoundedPolyline(pts, maxR = 7) {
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
      const r = Math.min(maxR, d1 * 0.35, d2 * 0.35);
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

  function updateWireToolbar() {
    const bar = $("wire-bar");
    if (!bar) return;
    const valid = selectedWireIdx >= 0 && selectedWireIdx < eng.wires.length;
    bar.hidden = !valid;
    if (!valid) return;
    const w = eng.wires[selectedWireIdx];
    const tag = $("wire-bar-tag");
    if (tag) tag.textContent = `${w.a} → ${w.b}`;
    $("wire-snap-btn")?.classList.toggle("is-active", snap90);
    if ($("wire-snap-btn")) $("wire-snap-btn").textContent = snap90 ? "Snap 90° : ON" : "Angles libres";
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
      html += `<circle class="wire-handle-pt" data-pt="${idx}" cx="${pt[0].toFixed(1)}" cy="${pt[1].toFixed(1)}" r="6.2"><title>Glisser pour ajuster l'angle · 2×clic pour retirer l'angle</title></circle>`;
    });
    hl.innerHTML = html;
  }

  function removeComp(c) {
    if (isLockedByPower()) return;
    eng.wires = eng.wires.filter((w) => !w.a.startsWith(`${c.id}.`) && !w.b.startsWith(`${c.id}.`));
    selectedWireIdx = -1;
    if (pendingTerm && pendingTerm.startsWith(`${c.id}.`)) pendingTerm = null;
    if (selectedCompId === c.id) selectedCompId = null;
    if (hoveredCompId === c.id) hoveredCompId = null;
    if (c.g) c.g.remove();
    eng.comps = eng.comps.filter((item) => item !== c);
    Object.keys(pos).forEach((k) => { if (k.startsWith(`${c.id}.`)) delete pos[k]; });
    drawWires();
    updateEmptyHint();
  }

  function rotateCompById(id) {
    if (!id || isLockedByPower()) return;
    const c = eng.comps.find((k) => k.id === id);
    if (!c || c.isBoard) return;
    c.rot = ((c.rot || 0) + 90) % 360;
    moveComp(c);
    drawWires();
  }

  function drawWires() {
    wl.innerHTML = eng.wires
      .map((w, i) => {
        const pa = pos[w.a];
        const pb = pos[w.b];
        if (!pa || !pb) return "";
        const hasBends = Array.isArray(w.pts) && w.pts.length > 0;
        const d = hasBends ? wireRoundedPolyline([pa, ...w.pts, pb], 7) : wirePathD(pa, pb, i);
        const [c1, c2] = hasBends ? [w.pts[0], w.pts[w.pts.length - 1]] : wireCtl(pa, pb, i);
        const dashAttr = w.dash ? `stroke-dasharray="${w.dash}"` : "";
        const isAir = isPneuTerm(w.a);
        const sel = i === selectedWireIdx ? "is-selected" : "";
        return `
          <g class="wire-group ${sel}" data-i="${i}">
            <path class="wire-shadow" d="${d}" transform="translate(2,3)"/>
            <path class="wire-outline" d="${d}"/>
            <path class="wire-path" d="${d}" stroke="${w.color}" ${dashAttr}/>
            <path class="wire-gloss" d="${d}" transform="translate(-0.6,-0.8)"/>
            <path class="wire-hit" d="${d}"><title>Clic gauche : couper · Clic droit (ou glisser) : faire des angles propres</title></path>
            ${plugSvg(pa, c1, w.color, isAir)}
            ${plugSvg(pb, c2, w.color, isAir)}
          </g>
        `;
      })
      .join("");

    document.querySelectorAll(".term-group").forEach((tg) => {
      tg.classList.toggle("is-pending", pendingTerm === tg.dataset.id);
    });

    const wc = $("wire-count");
    if (wc) {
      const unit = mode === "pneu" ? "tuyau" : "fil";
      const plural = mode === "pneu" ? "tuyaux" : "fils";
      wc.textContent = `${eng.wires.length} ${eng.wires.length > 1 ? plural : unit}`;
    }

    drawHandles();
    updateWireToolbar();
    lastFolioSig = "";
    renderRightDiagram();
  }

  function addWireBetween(a, b) {
    if (!a || !b || a === b) return;
    if (isPneuTerm(a) !== isPneuTerm(b)) {
      showMsg("Impossible de relier une douille électrique à un raccord pneumatique !");
      return;
    }
    if (isLockedByPower()) return;
    const exists = eng.wires.some((w) => (w.a === a && w.b === b) || (w.a === b && w.b === a));
    if (exists) return;
    if (isPneuTerm(a)) {
      const aBusy = eng.wires.some((w) => w.a === a || w.b === a);
      const bBusy = eng.wires.some((w) => w.a === b || w.b === b);
      if (aBusy || bBusy) {
        showMsg("Un raccord pneumatique n'accepte qu'un seul tuyau : utilisez un Raccord en T (Splitter) pour diviser le flux.");
        return;
      }
    }
    eng.wires.push({
      a,
      b,
      color: isPneuTerm(a) ? "#0ea5e9" : wireCol,
      dash: isPneuTerm(a) ? "" : wireDash,
      pts: [],
    });
    selectedWireIdx = -1;
    drawWires();
  }

  // 5. EXTRACTION ÉQUATIONS BOOLÉENNES & SCHÉMA DÉVELOPPÉ IEC / PNEUMATIQUE
  function formatSumOfProducts(products) {
    if (!products.length) return "0";
    if (products.length === 1) return products[0].length ? products[0].join(" . ") : "1";
    let common = [...products[0]];
    for (let i = 1; i < products.length; i += 1) {
      common = common.filter((tok) => products[i].includes(tok));
    }
    if (common.length > 0) {
      const rest = products.map((p) => p.filter((tok) => !common.includes(tok))).filter((r) => r.length > 0);
      const commonStr = common.join(" . ");
      if (!rest.length) return commonStr;
      const orPart = rest.map((r) => (r.length > 1 ? `(${r.join(" . ")})` : r[0])).join(" + ");
      return `${commonStr} . (${orPart})`;
    }
    return products.map((p) => p.join(" . ")).join(" + ");
  }

  function extractEquationsFromWires() {
    if (!eng.wires.length) return [];
    const adj = new Map();
    const addEdge = (u, v) => {
      if (!adj.has(u)) adj.set(u, new Set());
      if (!adj.has(v)) adj.set(v, new Set());
      adj.get(u).add(v);
      adj.get(v).add(u);
    };
    eng.wires.forEach((w) => {
      if (!isPneuTerm(w.a)) addEdge(w.a, w.b);
    });
    // Inclure les ponts internes des borniers 4 douilles
    eng.comps
      .filter((c) => c.type === "term_block")
      .forEach((tb) => {
        addEdge(`${tb.id}.1`, `${tb.id}.2`);
        addEdge(`${tb.id}.2`, `${tb.id}.3`);
        addEdge(`${tb.id}.3`, `${tb.id}.4`);
      });

    const netOf = new Map();
    let netCount = 0;
    for (const node of adj.keys()) {
      if (netOf.has(node)) continue;
      const netId = `N${++netCount}`;
      const q = [node];
      netOf.set(node, netId);
      while (q.length) {
        const cur = q.shift();
        for (const nxt of adj.get(cur) || []) {
          if (!netOf.has(nxt)) {
            netOf.set(nxt, netId);
            q.push(nxt);
          }
        }
      }
    }
    const getNet = (termId) => netOf.get(termId) || `ISO_${termId}`;

    const plusNets = new Set();
    const minusNets = new Set();
    eng.comps
      .filter((c) => c.type === "psu_erea" || c.type === "psu")
      .forEach((psu) => {
        plusNets.add(getNet(`${psu.id}.+1`));
        plusNets.add(getNet(`${psu.id}.+2`));
        minusNets.add(getNet(`${psu.id}.-1`));
        minusNets.add(getNet(`${psu.id}.-2`));
      });

    const contactEdges = [];
    const addContactEdge = (t1, t2, label) => {
      const n1 = getNet(t1);
      const n2 = getNet(t2);
      if (n1.startsWith("ISO_") || n2.startsWith("ISO_") || n1 === n2) return;
      contactEdges.push({ u: n1, v: n2, label });
      contactEdges.push({ u: n2, v: n1, label });
    };

    for (const c of eng.comps) {
      if (c.type === "btn" || c.type === "au") {
        addContactEdge(`${c.id}.${c.terms[0]}`, `${c.id}.${c.terms[1]}`, c.no ? c.id : `/${c.id}`);
      } else if (c.type === "relay_erea" || c.type === "relay") {
        for (let g = 1; g <= 4; g += 1) {
          if (c.terms.includes(`${g}1`)) {
            addContactEdge(`${c.id}.${g}1`, `${c.id}.${g}4`, c.id);
            addContactEdge(`${c.id}.${g}1`, `${c.id}.${g}2`, `/${c.id}`);
          }
        }
      } else if (c.type === "sens") {
        addContactEdge(`${c.id}.C`, `${c.id}.NO`, c.id);
        addContactEdge(`${c.id}.C`, `${c.id}.NF`, `/${c.id}`);
      }
    }

    const equations = [];
    for (const c of eng.comps) {
      if (!c.coils) continue;
      c.coils.forEach(([ta, tb], coilIdx) => {
        const netA = getNet(`${c.id}.${ta}`);
        const netB = getNet(`${c.id}.${tb}`);
        let targetNet = null;
        if (minusNets.has(netB) && !netA.startsWith("ISO_")) targetNet = netA;
        else if (minusNets.has(netA) && !netB.startsWith("ISO_")) targetNet = netB;
        if (!targetNet || minusNets.has(targetNet)) return;

        const paths = [];
        const dfs = (curNet, visitedNets, visitedComps, terms) => {
          if (paths.length >= 10 || terms.length > 6) return;
          if (plusNets.has(curNet)) {
            paths.push([...terms].reverse());
            return;
          }
          for (const edge of contactEdges) {
            const baseId = edge.label.replace(/^\//, "");
            if (edge.v === curNet && !visitedNets.has(edge.u) && !visitedComps.has(baseId)) {
              visitedNets.add(edge.u);
              visitedComps.add(baseId);
              terms.push(edge.label);
              dfs(edge.u, visitedNets, visitedComps, terms);
              terms.pop();
              visitedComps.delete(baseId);
              visitedNets.delete(edge.u);
            }
          }
        };
        dfs(targetNet, new Set([targetNet]), new Set(), []);

        if (paths.length > 0) {
          const uniqueProducts = [];
          const seen = new Set();
          paths.forEach((p) => {
            const dedup = [...new Set(p)];
            const hasContra = dedup.some((lit) => {
              const clean = lit.replace(/^\//, "");
              return dedup.includes(clean) && dedup.includes(`/${clean}`);
            });
            if (hasContra) return;
            const str = dedup.length ? dedup.join(" . ") : "1";
            if (!seen.has(str)) {
              seen.add(str);
              uniqueProducts.push(dedup);
            }
          });
          if (uniqueProducts.length > 0) {
            const outName = c.coils.length > 1 ? `${c.id}.${ta.replace(/[ab]$/, "")}` : c.id;
            equations.push({ lhs: outName, rhs: formatSumOfProducts(uniqueProducts), products: uniqueProducts, comp: c, coilIdx });
          }
        }
      });
    }
    return equations;
  }

  let lastFolioSig = "";

  function renderPneumaticFolio(folio) {
    const pw = eng.power && !eng.tripped;
    const cyls = eng.comps.filter((c) => c.type === "cyl");
    const powerValves = eng.comps.filter((c) => ["v52", "v52e", "v32e", "pneu_and", "pneu_or"].includes(c.type));
    const cmdValves = eng.comps.filter((c) => ["v32m", "v32s"].includes(c.type));

    const maxRowCount = Math.max(1, cyls.length, powerValves.length, cmdValves.length);
    const W = Math.max(480, 48 + maxRowCount * 148);
    const H = 336;
    folio.setAttribute("viewBox", `0 0 ${W} ${H}`);

    let svg = `
      <defs>
        <pattern id="isoGrid" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.6" fill="#d6d0c4" opacity="0.65"/>
        </pattern>
        <marker id="isoArr" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="4.5" markerHeight="4.5" orient="auto">
          <path d="M 1 1 L 7 4 L 1 7 z" fill="#0f172a"/>
        </marker>
      </defs>
      <rect x="0" y="0" width="${W}" height="${H}" fill="#fbfaf6"/>
      <rect x="4" y="24" width="${W - 8}" height="${H - 28}" rx="4" fill="url(#isoGrid)" stroke="#e2ddd2" stroke-width="1"/>
      <rect x="0" y="0" width="${W}" height="22" fill="#f3f0e8" stroke="#e3ded3" stroke-width="1"/>
      <text x="10" y="14.5" fill="#0f6b5e" font-size="9.2" font-weight="700" font-family="monospace">SCHÉMA PNEUMATIQUE — ${pw ? "AIR 6 BAR ACTIF" : "AIR COUPÉ (OFF)"}</text>
    `;

    if (cyls.length === 0 && powerValves.length === 0 && cmdValves.length === 0) {
      svg += `
        <rect x="34" y="120" width="${W - 68}" height="84" rx="8" fill="rgba(251,250,246,0.85)" stroke="#d4cfc3" stroke-width="1.2" stroke-dasharray="5 5"/>
        <text x="${W / 2}" y="156" text-anchor="middle" fill="#57534c" font-size="11.5" font-weight="700">
          Schéma pneumatique en direct
        </text>
        <text x="${W / 2}" y="176" text-anchor="middle" fill="#868077" font-size="9.8" font-family="monospace">
          Posez une source d'air, des distributeurs et un vérin pour afficher le circuit
        </text>
      `;
      folio.innerHTML = svg;
      return;
    }

    // Coordonnées des ports schématiques pour relier les tuyaux câblés sur le banc
    const portPos = new Map();
    const pipeBusY = H - 24;

    // Ligne principale d'air comprimé P (6 bar) en bas du folio
    const airCol = pw ? "#0284c7" : "#64748b";
    svg += `
      <line x1="42" y1="${pipeBusY}" x2="${W - 18}" y2="${pipeBusY}" stroke="${airCol}" stroke-width="${pw ? 2.4 : 1.8}"/>
      <polygon points="16,${pipeBusY - 6} 28,${pipeBusY} 16,${pipeBusY + 6}" fill="${pw ? "#bae6fd" : "#ffffff"}" stroke="${airCol}" stroke-width="1.6"/>
      <line x1="28" y1="${pipeBusY}" x2="42" y2="${pipeBusY}" stroke="${airCol}" stroke-width="2"/>
      <text x="22" y="${pipeBusY - 10}" text-anchor="middle" fill="${airCol}" font-size="8.2" font-family="monospace" font-weight="800">P 6b</text>
    `;
    const srcComp = eng.comps.find((c) => c.type === "src");
    if (srcComp) portPos.set(`${srcComp.id}.p1`, [42, pipeBusY]);

    // 1) Étage supérieur : Vérins ISO 1219 animés + capteurs galets a0/a1
    let compSvg = "";
    const cylY = 54;
    const cylStep = (W - 48) / Math.max(1, cyls.length);
    cyls.forEach((cyl, i) => {
      const cx = 24 + cylStep * (i + 0.5);
      const bx = cx - 56;
      const bw = 96;
      const bh = 30;
      const pistonX = bx + 10 + (cyl.pos || 0) * (bw - 24);
      const pct = Math.round((cyl.pos || 0) * 100);
      const pPlus = pw && cyl.pPlusOn;
      const pMinus = pw && cyl.pMinusOn;

      // Chambres sous pression + corps vérin + piston + tige
      compSvg += `
        <text x="${cx}" y="${cylY - 14}" text-anchor="middle" fill="#181715" font-size="10" font-weight="800">${cyl.id} (${pct}%)</text>
        <rect x="${bx}" y="${cylY}" width="${bw}" height="${bh}" rx="2" fill="#ffffff" stroke="#181715" stroke-width="1.8"/>
        ${pPlus ? `<rect x="${bx + 1}" y="${cylY + 1}" width="${Math.max(2, pistonX - bx - 4)}" height="${bh - 2}" fill="#bae6fd" opacity="0.85"/>` : ""}
        ${!cyl.single && pMinus ? `<rect x="${pistonX + 4}" y="${cylY + 1}" width="${Math.max(2, bx + bw - pistonX - 5)}" height="${bh - 2}" fill="#bae6fd" opacity="0.85"/>` : ""}
        ${cyl.single ? `<path d="M${pistonX + 5},${cylY + 15} l5,-7 l5,14 l5,-14 l5,14 l5,-7" fill="none" stroke="#64748b" stroke-width="1.3"/>` : ""}
        <rect x="${pistonX - 3}" y="${cylY + 1.5}" width="6" height="${bh - 3}" fill="#181715"/>
        <line x1="${pistonX + 3}" y1="${cylY + bh / 2}" x2="${pistonX + 44}" y2="${cylY + bh / 2}" stroke="#334155" stroke-width="4.2" stroke-linecap="round"/>
        <line x1="${bx + 12}" y1="${cylY + bh}" x2="${bx + 12}" y2="${cylY + bh + 12}" stroke="${pPlus ? "#0284c7" : "#475569"}" stroke-width="1.8"/>
        ${!cyl.single ? `<line x1="${bx + bw - 12}" y1="${cylY + bh}" x2="${bx + bw - 12}" y2="${cylY + bh + 12}" stroke="${pMinus ? "#0284c7" : "#475569"}" stroke-width="1.8"/>` : ""}
      `;
      portPos.set(`${cyl.id}.p+`, [bx + 12, cylY + bh + 12]);
      if (!cyl.single) portPos.set(`${cyl.id}.p-`, [bx + bw - 12, cylY + bh + 12]);

      // Repères a0 / a1 au-dessus de la tige
      const linked = eng.comps.filter((s) => (s.type === "v32s" || s.type === "sens") && (s.cyl || "").toUpperCase() === cyl.id.toUpperCase());
      linked.forEach((s) => {
        const sx = Number(s.end) === 0 ? bx + bw + 6 : bx + bw + 34;
        const on = !!s.pressed;
        compSvg += `
          <line x1="${sx}" y1="${cylY - 2}" x2="${sx}" y2="${cylY + 9}" stroke="${on ? "#0f6b5e" : "#64748b"}" stroke-width="1.4"/>
          <rect x="${sx - 11}" y="${cylY - 14}" width="22" height="12" rx="3" fill="${on ? "#0f6b5e" : "#ffffff"}" stroke="${on ? "#0b4f45" : "#94a3b8"}" stroke-width="1"/>
          <text x="${sx}" y="${cylY - 5.5}" text-anchor="middle" fill="${on ? "#ffffff" : "#181715"}" font-size="7.8" font-family="monospace" font-weight="700">${s.id}</text>
        `;
      });
    });

    // 2) Étage intermédiaire : Distributeurs 5/2, 3/2 et cellules logiques ET/OU (ISO 1219)
    const midY = 148;
    const midStep = (W - 48) / Math.max(1, powerValves.length);
    powerValves.forEach((v, i) => {
      const cx = 24 + midStep * (i + 0.5);
      if (v.type === "v52" || v.type === "v52e") {
        const s1 = v.s === 1;
        compSvg += `
          <rect x="${cx - 32}" y="${midY}" width="32" height="28" fill="${s1 ? "#dbeafe" : "#ffffff"}" stroke="#181715" stroke-width="1.6"/>
          <rect x="${cx}" y="${midY}" width="32" height="28" fill="${!s1 ? "#dbeafe" : "#ffffff"}" stroke="#181715" stroke-width="1.6"/>
          <line x1="${cx - 22}" y1="${midY + 24}" x2="${cx - 22}" y2="${midY + 5}" stroke="#0f172a" stroke-width="1.4" marker-end="url(#isoArr)"/>
          <line x1="${cx - 10}" y1="${midY + 4}" x2="${cx - 4}" y2="${midY + 24}" stroke="#0f172a" stroke-width="1.3"/>
          <line x1="${cx + 10}" y1="${midY + 24}" x2="${cx + 22}" y2="${midY + 5}" stroke="#0f172a" stroke-width="1.4" marker-end="url(#isoArr)"/>
          <line x1="${cx + 10}" y1="${midY + 4}" x2="${cx + 4}" y2="${midY + 24}" stroke="#0f172a" stroke-width="1.3"/>
          <!-- Pilotages 14 / 12 -->
          <rect x="${cx - 44}" y="${midY + 8}" width="12" height="12" fill="${v.p14On ? "#fde047" : "#f8fafc"}" stroke="#181715" stroke-width="1.2"/>
          <rect x="${cx + 32}" y="${midY + 8}" width="12" height="12" fill="${v.p12On ? "#fde047" : "#f8fafc"}" stroke="#181715" stroke-width="1.2"/>
          <text x="${cx - 38}" y="${midY + 5}" text-anchor="middle" fill="#64748b" font-size="7" font-family="monospace">14</text>
          <text x="${cx + 38}" y="${midY + 5}" text-anchor="middle" fill="#64748b" font-size="7" font-family="monospace">12</text>
          <!-- Cartouche repère propre (à droite du distributeur, jamais traversé par les tuyaux 4/2) -->
          <rect x="${cx + 49}" y="${midY + 6}" width="52" height="16" rx="4" fill="#fbfaf6" stroke="#e2ddd2" stroke-width="0.9"/>
          <text x="${cx + 75}" y="${midY + 17}" text-anchor="middle" fill="#181715" font-size="8.8" font-weight="800">${v.id} (5/2)</text>
          <!-- Ports 4, 2 (haut), 1 (bas) et échappements ISO 1219 (5 et 3) -->
          <line x1="${cx - 14}" y1="${midY}" x2="${cx - 14}" y2="${midY - 7}" stroke="#475569" stroke-width="1.6"/>
          <line x1="${cx + 14}" y1="${midY}" x2="${cx + 14}" y2="${midY - 7}" stroke="#475569" stroke-width="1.6"/>
          <text x="${cx - 19}" y="${midY - 3}" text-anchor="end" fill="#64748b" font-size="6.8" font-family="monospace">4</text>
          <text x="${cx + 19}" y="${midY - 3}" text-anchor="start" fill="#64748b" font-size="6.8" font-family="monospace">2</text>
          <line x1="${cx}" y1="${midY + 28}" x2="${cx}" y2="${midY + 36}" stroke="${airCol}" stroke-width="1.6"/>
          <polygon points="${cx - 21},${midY + 28} ${cx - 15},${midY + 28} ${cx - 18},${midY + 34}" fill="#ffffff" stroke="#64748b" stroke-width="1.1"/>
          <polygon points="${cx + 15},${midY + 28} ${cx + 21},${midY + 28} ${cx + 18},${midY + 34}" fill="#ffffff" stroke="#64748b" stroke-width="1.1"/>
        `;
        portPos.set(`${v.id}.p4`, [cx - 14, midY - 7]);
        portPos.set(`${v.id}.p2`, [cx + 14, midY - 7]);
        portPos.set(`${v.id}.p1`, [cx, midY + 36]);
        portPos.set(`${v.id}.p14`, [cx - 44, midY + 14]);
        portPos.set(`${v.id}.p12`, [cx + 44, midY + 14]);
      } else if (v.type === "pneu_and" || v.type === "pneu_or") {
        const sym = v.type === "pneu_and" ? "ET (&amp;)" : "OU (≥1)";
        compSvg += `
          <rect x="${cx - 28}" y="${midY + 2}" width="56" height="24" rx="4" fill="${v.on ? "#bae6fd" : "#ffffff"}" stroke="${v.on ? "#0284c7" : "#181715"}" stroke-width="1.6"/>
          <text x="${cx}" y="${midY + 17.5}" text-anchor="middle" fill="#0c4a6e" font-size="9" font-family="monospace" font-weight="800">${sym}</text>
          <rect x="${cx + 32}" y="${midY + 6}" width="32" height="15" rx="3.5" fill="#fbfaf6" stroke="#e2ddd2" stroke-width="0.9"/>
          <text x="${cx + 48}" y="${midY + 16.5}" text-anchor="middle" fill="#181715" font-size="8.4" font-weight="700">${v.id}</text>
        `;
        portPos.set(`${v.id}.pS`, [cx, midY + 2]);
        portPos.set(`${v.id}.pA`, [cx - 16, midY + 26]);
        portPos.set(`${v.id}.pB`, [cx + 16, midY + 26]);
      } else {
        compSvg += `
          <rect x="${cx - 24}" y="${midY}" width="24" height="26" fill="${v.on ? "#dbeafe" : "#ffffff"}" stroke="#181715" stroke-width="1.5"/>
          <rect x="${cx}" y="${midY}" width="24" height="26" fill="${!v.on ? "#f8fafc" : "#ffffff"}" stroke="#181715" stroke-width="1.5"/>
          <rect x="${cx + 28}" y="${midY + 5}" width="46" height="15" rx="3.5" fill="#fbfaf6" stroke="#e2ddd2" stroke-width="0.9"/>
          <text x="${cx + 51}" y="${midY + 15.5}" text-anchor="middle" fill="#181715" font-size="8.4" font-weight="800">${v.id} (3/2)</text>
          <polygon points="${cx + 9},${midY + 26} ${cx + 15},${midY + 26} ${cx + 12},${midY + 32}" fill="#ffffff" stroke="#64748b" stroke-width="1.1"/>
        `;
        portPos.set(`${v.id}.pA`, [cx, midY]);
        portPos.set(`${v.id}.pP`, [cx, midY + 26]);
      }
    });

    // 3) Étage inférieur : Organes de commande 3/2 (Poussoirs & Galets)
    const cmdY = 242;
    const cmdStep = (W - 56) / Math.max(1, cmdValves.length);
    cmdValves.forEach((v, i) => {
      const cx = 36 + cmdStep * (i + 0.5);
      const on = !!v.pressed;
      const isRoller = v.type === "v32s";
      compSvg += `
        <rect x="${cx - 22}" y="${cmdY}" width="22" height="24" fill="${on ? "#bae6fd" : "#ffffff"}" stroke="#181715" stroke-width="1.5"/>
        <rect x="${cx}" y="${cmdY}" width="22" height="24" fill="${!on ? "#f8fafc" : "#ffffff"}" stroke="#181715" stroke-width="1.5"/>
        <!-- Flèche active + bouchon repos + échappement ISO 1219 -->
        <line x1="${cx - 11}" y1="${cmdY + 20}" x2="${cx - 11}" y2="${cmdY + 5}" stroke="#0f172a" stroke-width="1.3" marker-end="url(#isoArr)"/>
        <line x1="${cx + 11}" y1="${cmdY + 18}" x2="${cx + 11}" y2="${cmdY + 23}" stroke="#0f172a" stroke-width="1.4"/>
        <line x1="${cx + 7}" y1="${cmdY + 18}" x2="${cx + 15}" y2="${cmdY + 18}" stroke="#0f172a" stroke-width="1.5"/>
        <polygon points="${cx + 11},${cmdY + 24} ${cx + 17},${cmdY + 24} ${cx + 14},${cmdY + 30}" fill="#ffffff" stroke="#64748b" stroke-width="1.1"/>
        <!-- Actionneur gauche (poussoir ou galet) & ressort droit -->
        ${isRoller
          ? `<circle cx="${cx - 30}" cy="${cmdY + 12}" r="4.5" fill="${on ? "#fde047" : "#ffffff"}" stroke="#181715" stroke-width="1.3"/><line x1="${cx - 25.5}" y1="${cmdY + 12}" x2="${cx - 22}" y2="${cmdY + 12}" stroke="#181715" stroke-width="1.3"/>`
          : `<path d="M${cx - 32},${cmdY + 7} h6 v10 h-6 M${cx - 26},${cmdY + 12} h4" fill="none" stroke="#181715" stroke-width="1.4"/>`}
        <path d="M${cx + 22},${cmdY + 12} l3,-4 l3,8 l3,-8 l3,4" fill="none" stroke="#64748b" stroke-width="1.2"/>
        <rect x="${cx - 32}" y="${cmdY - 17}" width="26" height="13" rx="3.5" fill="#fbfaf6" stroke="#e2ddd2" stroke-width="0.9"/>
        <text x="${cx - 19}" y="${cmdY - 7.5}" text-anchor="middle" fill="${on ? "#0f6b5e" : "#181715"}" font-size="8.4" font-weight="800">${v.id}</text>
      `;
      portPos.set(`${v.id}.pA`, [cx, cmdY]);
      portPos.set(`${v.id}.pP`, [cx, cmdY + 24]);
    });

    // 4) Tracé orthogonal des liaisons pneumatiques réelles (en résolvant les T-splitters / nourrices)
    const pipeLines = [];
    const resolveToRealPorts = (term) => {
      const compId = term.split(".")[0];
      const comp = eng.comps.find((k) => k.id === compId);
      if (comp && (comp.type === "pneu_tee" || comp.type === "pneu_manifold")) {
        const res = [];
        const seen = new Set([compId]);
        const q = [compId];
        while (q.length) {
          const cur = q.shift();
          eng.wires.forEach((w) => {
            const aC = w.a.split(".")[0];
            const bC = w.b.split(".")[0];
            let other = null;
            if (aC === cur && !seen.has(bC)) other = w.b;
            else if (bC === cur && !seen.has(aC)) other = w.a;
            if (!other) return;
            const oc = eng.comps.find((k) => k.id === other.split(".")[0]);
            if (oc && (oc.type === "pneu_tee" || oc.type === "pneu_manifold")) {
              seen.add(oc.id);
              q.push(oc.id);
            } else {
              res.push(other);
            }
          });
        }
        return res;
      }
      return [term];
    };

    const drawnPairs = new Set();
    eng.wires.forEach((w, idx) => {
      const pA = portPos.get(w.a);
      const pB = portPos.get(w.b);
      const col = !pw ? "#94a3b8" : w.live === 4 ? "#d97706" : w.live >= 1 ? "#0284c7" : "#64748b";
      const dash = pw && (w.live === 1 || w.live === 3) ? 'stroke-dasharray="6 4"' : "";

      if (pA && pB) {
        const key = w.a < w.b ? `${w.a}|${w.b}` : `${w.b}|${w.a}`;
        if (drawnPairs.has(key)) return;
        drawnPairs.add(key);
        const midLineY = Math.round((pA[1] + pB[1]) / 2 + ((idx % 5) - 2) * 4);
        pipeLines.push(`<path d="M ${pA[0]},${pA[1]} L ${pA[0]},${midLineY} L ${pB[0]},${midLineY} L ${pB[0]},${pB[1]}" fill="none" stroke="${col}" stroke-width="${w.live >= 1 && pw ? 2.1 : 1.5}" ${dash}/>`);
      } else {
        // Connexion passant par un Raccord en T ou Nourrice : relier au bus P ou au composant cible
        const endsA = resolveToRealPorts(w.a);
        const endsB = resolveToRealPorts(w.b);
        const allEnds = Array.from(new Set([...endsA, ...endsB])).filter((t) => portPos.has(t));
        const hasSrc = allEnds.some((t) => srcComp && t === `${srcComp.id}.p1`);
        if (hasSrc) {
          allEnds.forEach((t) => {
            if (srcComp && t === `${srcComp.id}.p1`) return;
            const key = `BUS|${t}`;
            if (drawnPairs.has(key)) return;
            drawnPairs.add(key);
            const pt = portPos.get(t);
            pipeLines.push(`
              <line x1="${pt[0]}" y1="${pt[1]}" x2="${pt[0]}" y2="${pipeBusY}" stroke="${col}" stroke-width="${pw ? 2 : 1.5}"/>
              <circle cx="${pt[0]}" cy="${pipeBusY}" r="2.5" fill="${col}"/>
            `);
          });
        }
      }
    });

    // Conduites tracées sous les symboles pour éviter les recouvrements
    svg += pipeLines.join("") + compSvg;
    folio.innerHTML = svg;
  }

  function renderRightDiagram() {
    const folio = $("folio-svg");
    const eqBox = $("eq-readonly");
    if (!folio) return;

    if (mode === "pneu") {
      renderPneumaticFolio(folio);
      if (eqBox) {
        const cyls = eng.comps.filter((c) => c.type === "cyl");
        const sensors = eng.comps.filter((c) => c.type === "v32s");
        const lines = [];
        cyls.forEach((c) => lines.push(`Vérin ${c.id} : ${Math.round(c.pos * 100)} % ${c.pos >= 0.96 ? "(sorti)" : c.pos <= 0.04 ? "(rentré)" : ""}`));
        sensors.forEach((s) => lines.push(`Capteur ${s.id} (${s.cyl}${s.end}) = ${s.pressed ? "1" : "0"}`));
        eqBox.textContent = lines.length ? lines.join("\n") : "Câblez la source 6 bar, les distributeurs et les vérins pour observer l'état.";
      }
      return;
    }

    const eqs = extractEquationsFromWires();
    if (eqBox) {
      const lines = eqs.map((e) => `${e.lhs} = ${e.rhs}`);
      if (mode === "epneu") {
        eng.comps
          .filter((c) => c.type === "cyl")
          .forEach((c) => lines.push(`Vérin ${c.id} : ${Math.round(c.pos * 100)} %`));
      }
      eqBox.textContent = lines.length ? lines.join("\n") : "Câblez le montage pour voir apparaître les équations booléennes en direct.";
    }

    const numBranches = Math.max(1, eqs.reduce((acc, e) => acc + Math.max(1, e.products.length), 0));
    const colW = 88;
    const W = Math.max(464, 90 + numBranches * colW);
    const H = 352;
    folio.setAttribute("viewBox", `0 0 ${W} ${H}`);

    const pw = eng.power && !eng.tripped;
    const topY = 42;
    const botY = 286;

    let svg = `
      <defs>
        <pattern id="iecGrid" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.6" fill="#d6d0c4" opacity="0.65"/>
        </pattern>
      </defs>
      <rect x="0" y="0" width="${W}" height="${H}" fill="#fbfaf6"/>
      <rect x="4" y="22" width="${W - 8}" height="${H - 26}" rx="4" fill="url(#iecGrid)" stroke="#e2ddd2" stroke-width="1"/>
      <rect x="0" y="0" width="${W}" height="20" fill="#f3f0e8" stroke="#e3ded3" stroke-width="1"/>
      <text x="10" y="13.5" fill="#44403c" font-size="9" font-weight="700" font-family="monospace">SCHÉMA DÉVELOPPÉ EN DIRECT — Cliquez un contact pour l'actionner</text>
      <line x1="36" y1="${topY}" x2="${W - 16}" y2="${topY}" stroke="${pw ? "#dc2626" : "#b91c1c"}" stroke-width="2.4"/>
      <text x="8" y="${topY + 4}" fill="#c81e1e" font-size="9.5" font-weight="800" font-family="monospace">+24V</text>
      <line x1="36" y1="${botY}" x2="${W - 16}" y2="${botY}" stroke="#1d4ed8" stroke-width="2.4"/>
      <text x="13" y="${botY + 4}" fill="#1d4ed8" font-size="9.5" font-weight="800" font-family="monospace">0V</text>
    `;

    if (!eqs.length) {
      svg += `
        <rect x="34" y="124" width="${W - 68}" height="80" rx="8" fill="rgba(251,250,246,0.85)" stroke="#d4cfc3" stroke-width="1.2" stroke-dasharray="5 5"/>
        <text x="${W / 2}" y="158" text-anchor="middle" fill="#57534c" font-size="11.5" font-weight="700">Schéma développé</text>
        <text x="${W / 2}" y="178" text-anchor="middle" fill="#868077" font-size="9.6" font-family="monospace">Câblez +24V → contacts → bobine/voyant → 0V pour afficher le folio.</text>
      `;
      folio.innerHTML = svg;
      return;
    }

    const isLiteralClosed = (lit) => {
      const isNeg = lit.startsWith("/");
      const id = (isNeg ? lit.slice(1) : lit).split(".")[0];
      const c = eng.comps.find((k) => k.id.toUpperCase() === id.toUpperCase());
      if (!c) return isNeg;
      if (c.type === "btn" || c.type === "au") return c.no ? !!c.pressed : !c.pressed;
      if (c.type === "relay_erea" || c.type === "relay") return isNeg ? !c.on : !!c.on;
      if (c.type === "sens") return isNeg ? !c.pressed : !!c.pressed;
      return false;
    };

    // Pré-calcul des références croisées (potences NO / NF) pour chaque relais
    const xrefs = new Map();
    let scanCol = 1;
    eqs.forEach((eq) => {
      (eq.products || [[]]).forEach((prod) => {
        prod.forEach((lit) => {
          const isNeg = lit.startsWith("/");
          const cleanId = (isNeg ? lit.slice(1) : lit).split(".")[0].toUpperCase();
          if (!xrefs.has(cleanId)) xrefs.set(cleanId, { no: [], nf: [] });
          const rec = xrefs.get(cleanId);
          const colTag = String(scanCol).padStart(2, "0");
          if (isNeg) {
            if (!rec.nf.includes(colTag)) rec.nf.push(colTag);
          } else if (!rec.no.includes(colTag)) {
            rec.no.push(colTag);
          }
        });
        scanCol += 1;
      });
    });

    let curX = 76;
    let folioNum = 1;

    eqs.forEach((eq) => {
      const prods = eq.products || [[]];
      const firstX = curX;
      const coilY = 246;
      const mergeY = 208;
      const compObj = eq.comp;
      const anyBranchLive = pw && prods.some((prod) => prod.every((lit) => isLiteralClosed(lit)));
      const coilActive = compObj?.act ? !!compObj.act[eq.coilIdx || 0] : anyBranchLive;

      prods.forEach((prod, pIdx) => {
        const bx = curX;
        const colTag = String(folioNum++).padStart(2, "0");

        // Repère de colonne & séparateur discret
        svg += `
          <line x1="${bx + colW / 2}" y1="22" x2="${bx + colW / 2}" y2="${H - 4}" stroke="#ece7dc" stroke-width="0.9"/>
          <rect x="${bx - 11}" y="24" width="22" height="12" rx="3" fill="#f3f0e8" stroke="#dcd7cb" stroke-width="0.8"/>
          <text x="${bx}" y="33" text-anchor="middle" fill="#57534c" font-size="8" font-weight="700" font-family="monospace">${colTag}</text>
          <circle cx="${bx}" cy="${topY}" r="2.6" fill="${pw ? "#dc2626" : "#b91c1c"}"/>
        `;

        const stepH = Math.min(44, (mergeY - topY - 22) / Math.max(1, prod.length));
        let lastY = topY;
        let potentialAlive = pw;

        prod.forEach((lit, lIdx) => {
          const cy = topY + 24 + lIdx * stepH;
          const isNeg = lit.startsWith("/");
          const cleanId = (isNeg ? lit.slice(1) : lit).split(".")[0];
          const srcComp = eng.comps.find((k) => k.id.toUpperCase() === cleanId.toUpperCase());
          const closed = isLiteralClosed(lit);
          const tTop = isNeg ? "11" : "13";
          const tBot = isNeg ? "12" : "14";

          svg += `<line x1="${bx}" y1="${lastY}" x2="${bx}" y2="${cy - 10}" stroke="${potentialAlive ? "#dc2626" : "#181715"}" stroke-width="${potentialAlive ? 2.1 : 1.55}"/>`;
          const afterAlive = potentialAlive && closed;
          const stCol = afterAlive ? "#0f6b5e" : closed ? "#0284c7" : "#181715";

          svg += `<g class="folio-interactive" data-comp="${cleanId}">`;
          svg += `<rect x="${bx - 24}" y="${cy - 15}" width="58" height="30" fill="transparent"/>`;
          // Numéros de bornes IEC normalisés
          svg += `<text x="${bx - 6}" y="${cy - 7}" text-anchor="end" fill="#64748b" font-size="6.8" font-family="monospace">${tTop}</text>`;
          svg += `<text x="${bx - 6}" y="${cy + 13}" text-anchor="end" fill="#64748b" font-size="6.8" font-family="monospace">${tBot}</text>`;
          if (isNeg) {
            svg += `<line x1="${bx}" y1="${cy - 10}" x2="${bx + 6}" y2="${cy - 10}" stroke="${stCol}" stroke-width="1.8"/>`;
            svg += `<line x1="${bx + (closed ? 4.2 : 11)}" y1="${cy - 12}" x2="${bx}" y2="${cy + 10}" stroke="${stCol}" stroke-width="2.2" stroke-linecap="round"/>`;
          } else {
            svg += `<line x1="${bx - (closed ? 1.5 : 9.5)}" y1="${cy - 10}" x2="${bx}" y2="${cy + 10}" stroke="${stCol}" stroke-width="2.2" stroke-linecap="round"/>`;
          }
          // Actionneur mécanique IEC 60617 (Poussoir, Arrêt d'urgence champignon, ou Galet fin de course)
          if (srcComp?.type === "au" || /^AU$/i.test(cleanId)) {
            svg += `<line x1="${bx - 16}" y1="${cy}" x2="${bx - 5}" y2="${cy}" stroke="#475569" stroke-width="1.1" stroke-dasharray="2,1.5"/>`;
            svg += `<path d="M${bx - 16},${cy - 5} A5,5 0 0,0 ${bx - 16},${cy + 5} Z" fill="#fee2e2" stroke="#dc2626" stroke-width="1.2"/>`;
          } else if (srcComp?.type === "btn" || /^S\d+$/i.test(cleanId)) {
            svg += `<line x1="${bx - 15}" y1="${cy}" x2="${bx - 5}" y2="${cy}" stroke="#475569" stroke-width="1.1" stroke-dasharray="2,1.5"/>`;
            svg += `<path d="M${bx - 18},${cy - 4.5} H${bx - 15} V${cy + 4.5} H${bx - 18}" fill="none" stroke="#334155" stroke-width="1.4"/>`;
          } else if (srcComp?.type === "sens") {
            svg += `<line x1="${bx - 14}" y1="${cy}" x2="${bx - 5}" y2="${cy}" stroke="#475569" stroke-width="1.1" stroke-dasharray="2,1.5"/>`;
            svg += `<circle cx="${bx - 16.5}" cy="${cy}" r="3.2" fill="#fef3c7" stroke="#b45309" stroke-width="1.2"/>`;
          }
          svg += `<text x="${bx + 10}" y="${cy + 3.5}" fill="#181715" font-size="9.5" font-weight="800">${cleanId}</text>`;
          svg += `</g>`;

          potentialAlive = afterAlive;
          lastY = cy + 10;
        });

        svg += `<line x1="${bx}" y1="${lastY}" x2="${bx}" y2="${mergeY}" stroke="${potentialAlive ? "#0f6b5e" : "#181715"}" stroke-width="${potentialAlive ? 2.1 : 1.55}"/>`;
        if (pIdx > 0) {
          svg += `<line x1="${firstX}" y1="${mergeY}" x2="${bx}" y2="${mergeY}" stroke="${coilActive ? "#0f6b5e" : "#181715"}" stroke-width="${coilActive ? 2 : 1.6}"/>`;
          svg += `<circle cx="${firstX}" cy="${mergeY}" r="2.8" fill="${coilActive ? "#0f6b5e" : "#181715"}"/>`;
        }
        curX += colW;
      });

      svg += `<line x1="${firstX}" y1="${mergeY}" x2="${firstX}" y2="${coilY - 14}" stroke="${coilActive ? "#0f6b5e" : "#181715"}" stroke-width="${coilActive ? 2.1 : 1.65}"/>`;
      svg += `<line x1="${firstX}" y1="${coilY + 14}" x2="${firstX}" y2="${botY}" stroke="#1d4ed8" stroke-width="1.7"/>`;
      svg += `<circle cx="${firstX}" cy="${botY}" r="2.7" fill="#1d4ed8"/>`;

      const upLhs = eq.lhs.toUpperCase();
      if (upLhs.startsWith("H")) {
        const lCol = compObj?.color || "#2fb344";
        svg += `<text x="${firstX - 16}" y="${coilY - 8}" text-anchor="end" fill="#64748b" font-size="6.8" font-family="monospace">X1</text>`;
        svg += `<text x="${firstX - 16}" y="${coilY + 13}" text-anchor="end" fill="#64748b" font-size="6.8" font-family="monospace">X2</text>`;
        svg += `<circle cx="${firstX}" cy="${coilY}" r="14" fill="${coilActive ? lCol : "#ffffff"}" stroke="#181715" stroke-width="1.8"/>`;
        svg += `<line x1="${firstX - 9.5}" y1="${coilY - 9.5}" x2="${firstX + 9.5}" y2="${coilY + 9.5}" stroke="#181715" stroke-width="1.5"/>`;
        svg += `<line x1="${firstX + 9.5}" y1="${coilY - 9.5}" x2="${firstX - 9.5}" y2="${coilY + 9.5}" stroke="#181715" stroke-width="1.5"/>`;
      } else if (upLhs.startsWith("M")) {
        svg += `<circle cx="${firstX}" cy="${coilY}" r="15" fill="${coilActive ? "#fef08a" : "#ffffff"}" stroke="#181715" stroke-width="1.8"/>`;
        svg += `<text x="${firstX}" y="${coilY + 4}" text-anchor="middle" fill="#181715" font-size="11" font-weight="800">M</text>`;
      } else if (compObj?.type === "v52e" || compObj?.type === "v32e") {
        svg += `<rect x="${firstX - 18}" y="${coilY - 12}" width="36" height="24" fill="${coilActive ? "#fde047" : "#ffffff"}" stroke="#181715" stroke-width="1.8"/>`;
        svg += `<line x1="${firstX - 18}" y1="${coilY + 12}" x2="${firstX + 18}" y2="${coilY - 12}" stroke="#181715" stroke-width="1.2"/>`;
      } else {
        svg += `<text x="${firstX - 21}" y="${coilY - 6}" text-anchor="end" fill="#64748b" font-size="6.8" font-family="monospace">A1</text>`;
        svg += `<text x="${firstX - 21}" y="${coilY + 12}" text-anchor="end" fill="#64748b" font-size="6.8" font-family="monospace">A2</text>`;
        svg += `<rect x="${firstX - 18}" y="${coilY - 12}" width="36" height="24" fill="${coilActive ? "#fef08a" : "#ffffff"}" stroke="#181715" stroke-width="1.8"/>`;
        // Potence de références croisées sous la bobine de relais
        const ref = xrefs.get(upLhs);
        if (ref && (ref.no.length || ref.nf.length)) {
          const py = botY + 14;
          svg += `
            <line x1="${firstX - 28}" y1="${py}" x2="${firstX + 28}" y2="${py}" stroke="#0f6b5e" stroke-width="1.2"/>
            <line x1="${firstX}" y1="${py}" x2="${firstX}" y2="${py + 28}" stroke="#0f6b5e" stroke-width="1.2"/>
            <text x="${firstX - 4}" y="${py + 10}" text-anchor="end" fill="#0f6b5e" font-size="7" font-family="monospace" font-weight="700">NO</text>
            <text x="${firstX + 4}" y="${py + 10}" text-anchor="start" fill="#b45309" font-size="7" font-family="monospace" font-weight="700">NF</text>
            <text x="${firstX - 4}" y="${py + 21}" text-anchor="end" fill="#181715" font-size="7.2" font-family="monospace">${ref.no.slice(0, 3).join(",") || "—"}</text>
            <text x="${firstX + 4}" y="${py + 21}" text-anchor="start" fill="#181715" font-size="7.2" font-family="monospace">${ref.nf.slice(0, 3).join(",") || "—"}</text>
          `;
        }
      }
      svg += `<text x="${firstX + 22}" y="${coilY + 4}" fill="#181715" font-size="9.8" font-weight="800">${eq.lhs}</text>`;
    });

    folio.innerHTML = svg;
  }

  // 6. PALETTE GAUCHE (CLIC OU DRAG INFINI)
  let activeCat = "all";
  let autoPlaceCount = 0;

  function smartPlaceFromPalette(item) {
    if (isLockedByPower()) return;
    if (item.singleton && eng.comps.some((k) => k.type === item.key)) {
      showMsg("Une seule source d'air 6 bar sur le banc : utilisez un Raccord en T (Splitter) pour diviser le flux.");
      return;
    }
    const { id, num } = nextUniqueId(item.prefix);
    const comp = item.create(id, num);
    const G = geo(comp);
    let x;
    let y;
    if (comp.isBoard) {
      x = 240;
      y = 70;
      eng.comps.unshift(comp);
    } else {
      const col = autoPlaceCount % 3;
      const row = Math.floor(autoPlaceCount / 3) % 4;
      x = Math.round((140 + col * 240) / 5) * 5;
      y = Math.round((90 + row * 155) / 5) * 5;
      if (x + G.w > 1080) x = 100;
      autoPlaceCount += 1;
      eng.comps.push(comp);
    }
    selectedCompId = comp.isBoard ? selectedCompId : comp.id;
    placeComp(comp, x, y);
    drawWires();
  }

  function renderCategories() {
    const wrap = $("pal-cats");
    if (!wrap) return;
    wrap.innerHTML = categories
      .map(
        (cat) =>
          `<button type="button" class="cat-btn ${cat.id === activeCat ? "is-active" : ""}" data-cat="${cat.id}">${cat.label}</button>`
      )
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
        const svgContent = DR[sample.type](sample);
        const pad = 14;
        return `
          <div class="pal-card" data-key="${item.key}" title="Glisser ou cliquer : ${item.name}">
            <div class="pal-card__preview">
              <svg viewBox="${-pad} ${-pad} ${G.w + pad * 2} ${G.h + pad * 2}" aria-hidden="true">${svgContent}</svg>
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
    if (item.singleton && eng.comps.some((k) => k.type === item.key)) {
      showMsg("Une seule source d'air 6 bar sur le banc : utilisez un Raccord en T (Splitter) pour diviser le flux.");
      return;
    }

    const { id, num } = nextUniqueId(item.prefix);
    const newComp = item.create(id, num);
    const G = geo(newComp);
    palDragging = { item, comp: newComp, G, startX: e.clientX, startY: e.clientY, moved: false };
  });

  // 7. INTERACTIONS CANEVAS : CÂBLAGE (DRAG + CLIC-CLIC), DRAG, R / CTRL+R
  function termAtPoint(clientX, clientY) {
    const els = document.elementsFromPoint(clientX, clientY);
    for (const el of els) {
      const tg = el.closest && el.closest(".term-group");
      if (tg) return tg;
    }
    return null;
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

    // Clic droit : créer / ajuster des angles propres sur un câble ou tuyau (ou déplacer une poignée)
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
        draggingHandle = { wireIdx: selectedWireIdx, ptIdx: segIdx };
        drawWires();
        return;
      }

      const wg = e.target.closest(".wire-group");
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

    // 1) Poignée d'angle existante (glisser = ajuster l'angle, ne coupe pas le fil)
    const hPt = e.target.closest(".wire-handle-pt");
    if (hPt && selectedWireIdx >= 0) {
      if (isLockedByPower()) return;
      e.stopPropagation();
      draggingHandle = { wireIdx: selectedWireIdx, ptIdx: Number(hPt.dataset.pt) };
      return;
    }

    // 2) Poignée milieu (+) -> insère un nouvel angle et commence son déplacement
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
      draggingHandle = { wireIdx: selectedWireIdx, ptIdx: segIdx };
      drawWires();
      return;
    }

    const tg = termAtPoint(e.clientX, e.clientY);
    if (tg) {
      e.stopPropagation();
      dragTerm = tg.dataset.id;
      dragTermMoved = false;
      tmpWire = document.createElementNS(NS, "path");
      tmpWire.setAttribute("class", "wire-path");
      tmpWire.setAttribute("stroke", isPneuTerm(dragTerm) ? "#0ea5e9" : wireCol);
      if (wireDash && !isPneuTerm(dragTerm)) tmpWire.setAttribute("stroke-dasharray", wireDash);
      tmpWire.style.opacity = "0.82";
      tmpWire.style.pointerEvents = "none";
      wl.appendChild(tmpWire);
      return;
    }

    if (pendingTerm) {
      pendingTerm = null;
      drawWires();
    }

    // Sous tension : les boutons / galets restent prioritaires même si un câble passe au-dessus
    if (eng.power) {
      const stackEls = document.elementsFromPoint(e.clientX, e.clientY);
      const compUnder = stackEls.map((el) => el.closest && el.closest(".c")).find(Boolean);
      if (compUnder) {
        const c = eng.comps.find((k) => k.id === compUnder.dataset.id);
        if (c && (c.type === "btn" || c.type === "au" || c.type === "v32m" || c.type === "v32s" || c.type === "sens")) {
          if (c.type === "au") {
            c.pressed = !c.pressed;
          } else if (c.type === "v32s" || c.type === "sens") {
            if (e.shiftKey || c.latch) {
              c.latch = !c.latch;
              c.manualPressed = c.latch;
            } else {
              c.manualPressed = true;
              heldBtn = c;
            }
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

    // Clic gauche sur un câble ou tuyau : supprime la liaison
    const wg = e.target.closest(".wire-group");
    if (wg) {
      e.stopPropagation();
      if (isLockedByPower()) return;
      eng.wires.splice(Number(wg.dataset.i), 1);
      selectedWireIdx = -1;
      drawWires();
      return;
    }

    const compEl = e.target.closest(".c");
    if (compEl) {
      selectedWireIdx = -1;
      drawWires();
      const c = eng.comps.find((k) => k.id === compEl.dataset.id);
      if (!c) return;

      if (!c.isBoard) {
        selectedCompId = c.id;
        document.querySelectorAll(".c").forEach((el) => el.classList.toggle("is-selected", el.dataset.id === selectedCompId));
      }

      if (eng.power && (c.type === "btn" || c.type === "au" || c.type === "v32m" || c.type === "v32s" || c.type === "sens")) {
        if (c.type === "au") {
          c.pressed = !c.pressed;
        } else if (c.type === "v32s" || c.type === "sens") {
          if (e.shiftKey || c.latch) {
            c.latch = !c.latch;
            c.manualPressed = c.latch;
          } else {
            c.manualPressed = true;
            heldBtn = c;
          }
        } else if (e.shiftKey || c.latch) {
          c.latch = !c.latch;
          c.pressed = c.latch;
        } else {
          c.pressed = true;
          heldBtn = c;
        }
        return;
      }

      if (c.isBoard && lockBoards) {
        isPanning = true;
        const sp = screenToSvgRoot(e.clientX, e.clientY);
        panStart = { x: sp.x - panX, y: sp.y - panY };
        return;
      }

      const p = svgPt(e);
      movingComp = { c, dx: p.x - c.x, dy: p.y - c.y };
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

  window.addEventListener("pointermove", (e) => {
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
            <svg width="${Math.min(150, G.w * 0.55)}" height="${Math.min(88, G.h * 0.55)}" viewBox="0 0 ${G.w} ${G.h}">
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
        movingComp.c.x = Math.round((p.x - movingComp.dx) / 5) * 5;
        movingComp.c.y = Math.round((p.y - movingComp.dy) / 5) * 5;
        moveComp(movingComp.c);
        drawWires();
      }
    }

    if (dragTerm && tmpWire) {
      if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 7) dragTermMoved = true;
      if (dragTermMoved) {
        const p = svgPt(e);
        tmpWire.setAttribute("d", wirePathD(pos[dragTerm], [p.x, p.y]));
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
      if (heldBtn.type === "v32s" || heldBtn.type === "sens") {
        heldBtn.manualPressed = false;
      } else {
        heldBtn.pressed = false;
      }
      heldBtn = null;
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
          if (item.singleton && eng.comps.some((k) => k.type === item.key)) {
            showMsg("Une seule source d'air 6 bar sur le banc : utilisez un Raccord en T (Splitter) pour diviser le flux.");
            return;
          }
          const p = svgPt(e);
          const x = Math.round((p.x - G.w / 2) / 5) * 5;
          const y = Math.round((p.y - G.h / 2) / 5) * 5;
          if (comp.isBoard) eng.comps.unshift(comp);
          else eng.comps.push(comp);
          selectedCompId = comp.isBoard ? selectedCompId : comp.id;
          placeComp(comp, x, y);
          drawWires();
        }
      }
    }

    if (movingComp) {
      const c = movingComp.c;
      movingComp = null;
      if (!hasMovedComp) {
        if (c.type === "au") c.pressed = !c.pressed;
      } else {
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
        // Mode clic-clic entre 2 douilles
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

  // Clic droit sur composant -> supprimer composant (les câbles sont gérés en clic droit pour les angles)
  sv.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    if (suppressNextContextMenu) return;
    if (e.target.closest(".wire-group, .wire-handle-pt, .wire-handle-mid")) return;
    const compEl = e.target.closest(".c");
    if (compEl) {
      const c = eng.comps.find((k) => k.id === compEl.dataset.id);
      if (c) removeComp(c);
    }
  });

  // Interaction directe sur le Folio IEC (cliquer un contact actionne le bouton)
  $("folio-svg")?.addEventListener("pointerdown", (e) => {
    const grp = e.target.closest(".folio-interactive");
    if (!grp) return;
    const compId = grp.dataset.comp;
    const c = eng.comps.find((k) => k.id.toUpperCase() === (compId || "").toUpperCase());
    if (!c) return;
    if (c.type === "au") c.pressed = !c.pressed;
    else if (c.type === "v32s" || c.type === "sens") {
      if (e.shiftKey || c.latch) {
        c.latch = !c.latch;
        c.manualPressed = c.latch;
      } else {
        c.manualPressed = true;
        heldBtn = c;
      }
    } else if (c.type === "btn" || c.type === "v32m") {
      if (e.shiftKey || c.latch) {
        c.latch = !c.latch;
        c.pressed = c.latch;
      } else {
        c.pressed = true;
        heldBtn = c;
      }
    }
  });

  // Raccourcis clavier : R / Ctrl+R (rotation 90°), Suppr (couper fil sélectionné), Échap, Espace (pan)
  window.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.code === "Space") spacePressed = true;
    if (e.key === "Escape") {
      pendingTerm = null;
      selectedWireIdx = -1;
      drawWires();
    }
    if ((e.key === "Delete" || e.key === "Backspace") && selectedWireIdx >= 0 && !isLockedByPower()) {
      e.preventDefault();
      eng.wires.splice(selectedWireIdx, 1);
      selectedWireIdx = -1;
      drawWires();
      return;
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

  // Double-clic : supprimer un angle sur poignée OU renommer / associer un fin de course
  let editingComp = null;
  $("rename-inp")?.addEventListener("input", () => {
    if (!editingComp || (editingComp.type !== "sens" && editingComp.type !== "v32s")) return;
    const m = /^([a-zA-Z])([01])$/.exec($("rename-inp").value.trim());
    if (m) {
      $("rename-cyl").value = m[1].toUpperCase();
      $("rename-end").value = m[2];
    }
  });

  sv.addEventListener("dblclick", (e) => {
    const hPt = e.target.closest(".wire-handle-pt");
    if (hPt && selectedWireIdx >= 0 && !isLockedByPower()) {
      e.stopPropagation();
      const w = eng.wires[selectedWireIdx];
      if (w && w.pts) {
        w.pts.splice(Number(hPt.dataset.pt), 1);
        drawWires();
      }
      return;
    }

    const compEl = e.target.closest(".c");
    if (!compEl) return;
    const c = eng.comps.find((k) => k.id === compEl.dataset.id);
    if (!c || c.isBoard || isLockedByPower()) return;

    editingComp = c;
    $("rename-inp").value = c.id;
    $("rename-sub-wrap").hidden = c.type !== "relay_erea";
    if (c.type === "relay_erea") $("rename-sub").value = c.sub || "";
    const isSensor = c.type === "sens" || c.type === "v32s";
    $("rename-cyl-wrap").hidden = !isSensor;
    if (isSensor) {
      $("rename-cyl").value = c.cyl || "A";
      $("rename-end").value = String(c.end || 0);
    }
    $("rename-modal").hidden = false;
    $("rename-inp").focus();
  });

  $("rename-cancel")?.addEventListener("click", () => {
    $("rename-modal").hidden = true;
    editingComp = null;
  });

  $("rename-ok")?.addEventListener("click", () => {
    if (!editingComp) return;
    const newId = $("rename-inp").value.trim();
    if (newId && newId !== editingComp.id) {
      if (eng.comps.some((k) => k !== editingComp && k.id === newId)) {
        showMsg(`Le repère "${newId}" existe déjà sur le plan.`);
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
    if (editingComp.type === "relay_erea") editingComp.sub = $("rename-sub").value.trim();
    if (editingComp.type === "sens" || editingComp.type === "v32s") {
      editingComp.cyl = $("rename-cyl").value.trim().toUpperCase() || "A";
      editingComp.end = Number($("rename-end").value);
    }
    if (editingComp.g) editingComp.g.remove();
    placeComp(editingComp, editingComp.x, editingComp.y);
    drawWires();
    $("rename-modal").hidden = true;
    editingComp = null;
  });

  // 8. CONTRÔLES BARRE SUPÉRIEURE, PANNEAUX & ZOOM
  document.querySelectorAll(".swatch").forEach((sw) => {
    sw.addEventListener("click", () => {
      document.querySelectorAll(".swatch").forEach((s) => s.classList.remove("active"));
      sw.classList.add("active");
      wireCol = sw.dataset.col;
      wireDash = sw.dataset.dash || "";
      if (selectedWireIdx >= 0 && !isLockedByPower()) {
        const w = eng.wires[selectedWireIdx];
        if (w && !isPneuTerm(w.a)) {
          w.color = wireCol;
          w.dash = wireDash;
          drawWires();
        }
      }
    });
  });

  // Barre flottante d'édition des angles du câble sélectionné
  $("wire-snap-btn")?.addEventListener("click", () => {
    snap90 = !snap90;
    updateWireToolbar();
  });

  $("wire-add-bend-btn")?.addEventListener("click", () => {
    if (selectedWireIdx < 0 || isLockedByPower()) return;
    const w = eng.wires[selectedWireIdx];
    const all = wirePolylinePoints(w);
    if (all.length < 2) return;
    let bestIdx = 0;
    let bestLen = -1;
    for (let i = 0; i < all.length - 1; i += 1) {
      const len = Math.hypot(all[i + 1][0] - all[i][0], all[i + 1][1] - all[i][1]);
      if (len > bestLen) {
        bestLen = len;
        bestIdx = i;
      }
    }
    const mx = Math.round((all[bestIdx][0] + all[bestIdx + 1][0]) / 2);
    const my = Math.round((all[bestIdx][1] + all[bestIdx + 1][1]) / 2);
    w.pts = w.pts || [];
    w.pts.splice(bestIdx, 0, [mx, my]);
    drawWires();
  });

  $("wire-auto-btn")?.addEventListener("click", () => {
    if (selectedWireIdx < 0 || isLockedByPower()) return;
    const w = eng.wires[selectedWireIdx];
    if (w) {
      w.pts = [];
      drawWires();
    }
  });

  $("wire-del-btn")?.addEventListener("click", () => {
    if (selectedWireIdx < 0 || isLockedByPower()) return;
    eng.wires.splice(selectedWireIdx, 1);
    selectedWireIdx = -1;
    drawWires();
  });

  function updatePowerUI() {
    const btn = $("pw");
    const txt = $("pw-txt");
    if (btn) btn.classList.toggle("is-on", eng.power);
    if (txt) txt.textContent = eng.power ? powerLabelOn : powerLabelOff;
  }

  $("pw")?.addEventListener("click", () => {
    eng.tripped = false;
    eng.power = !eng.power;
    updatePowerUI();
  });

  $("lock-board-btn")?.addEventListener("click", () => {
    lockBoards = !lockBoards;
    document.querySelectorAll(".c").forEach((el) => {
      const c = eng.comps.find((k) => k.id === el.dataset.id);
      if (c && c.isBoard) el.classList.toggle("board-locked", lockBoards);
    });
    $("lock-board-btn").classList.toggle("erea-btn--active", !lockBoards);
  });

  $("clr-wires")?.addEventListener("click", () => {
    if (isLockedByPower()) return;
    eng.wires = [];
    pendingTerm = null;
    selectedWireIdx = -1;
    drawWires();
  });

  $("clr-all")?.addEventListener("click", () => {
    if (isLockedByPower()) return;
    eng.power = false;
    eng.tripped = false;
    eng.load([], []);
    pos = {};
    pendingTerm = null;
    selectedCompId = null;
    selectedWireIdx = -1;
    autoPlaceCount = 0;
    bl.innerHTML = "";
    cl.innerHTML = "";
    wl.innerHTML = "";
    if (hl) hl.innerHTML = "";
    const ttl = $("ttl");
    if (ttl) ttl.textContent = defaultTitle;
    updatePowerUI();
    drawWires();
    updateEmptyHint();
  });

  $("btn-quick-board")?.addEventListener("click", () => {
    if (isLockedByPower()) return;
    onQuickBoardKeys.forEach((key) => {
      const item = catalog.find((k) => k.key === key);
      if (item) smartPlaceFromPalette(item);
    });
    centerAndFitCanvas();
  });

  $("msg-close")?.addEventListener("click", () => { $("msg-bar").hidden = true; });

  function toggleLeftPanel(force) {
    isLeftCollapsed = typeof force === "boolean" ? force : !isLeftCollapsed;
    $("pal").hidden = isLeftCollapsed;
    $("left-collapsed-tab").hidden = !isLeftCollapsed;
    const ico = $("hdr-left-ico");
    if (ico) ico.textContent = isLeftCollapsed ? "▶" : "◀";
  }

  function toggleRightPanel(force) {
    isRightCollapsed = typeof force === "boolean" ? force : !isRightCollapsed;
    $("right-panel").hidden = isRightCollapsed;
    $("right-splitter").hidden = isRightCollapsed;
    $("right-collapsed-tab").hidden = !isRightCollapsed;
    const ico = $("hdr-right-ico");
    if (ico) ico.textContent = isRightCollapsed ? "◀" : "▶";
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
    const newW = Math.min(window.innerWidth * 0.62, Math.max(260, window.innerWidth - e.clientX));
    savedRightWidth = newW;
    isSplitFolio = false;
    $("right-panel").style.width = `${Math.round(newW)}px`;
    updateViewModeButtons();
  });
  window.addEventListener("pointerup", () => {
    if (isResizingRight) {
      isResizingRight = false;
      $("right-splitter").classList.remove("active");
    }
  });

  function updateViewModeButtons() {
    $("view-real")?.classList.toggle("is-active", canvasSymbolMode === "real");
    $("view-iec")?.classList.toggle("is-active", canvasSymbolMode === "iec");
    $("view-split")?.classList.toggle("is-active", isSplitFolio);
  }

  $("view-real")?.addEventListener("click", () => {
    canvasSymbolMode = "real";
    updateViewModeButtons();
  });
  $("view-iec")?.addEventListener("click", () => {
    canvasSymbolMode = "iec";
    updateViewModeButtons();
  });
  const toggle5050 = () => {
    if (isRightCollapsed) toggleRightPanel(false);
    isSplitFolio = !isSplitFolio;
    $("right-panel").style.width = isSplitFolio ? "46vw" : `${savedRightWidth}px`;
    updateViewModeButtons();
  };
  $("view-split")?.addEventListener("click", toggle5050);
  $("btn-5050-right")?.addEventListener("click", toggle5050);

  sv.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const rawFactor = Math.exp(-e.deltaY * 0.0018);
      const factor = Math.min(1.22, Math.max(0.82, rawFactor));
      const rootPt = screenToSvgRoot(e.clientX, e.clientY);
      zoomAt(zoom * factor, rootPt.x, rootPt.y);
    },
    { passive: false }
  );
  $("z-in")?.addEventListener("click", () => zoomAt(zoom * 1.18, 575, 380));
  $("z-out")?.addEventListener("click", () => zoomAt(zoom / 1.18, 575, 380));
  $("z-center")?.addEventListener("click", centerAndFitCanvas);
  $("z-fit")?.addEventListener("click", () => { zoom = 1; panX = 0; panY = 0; updateViewportTransform(); });

  // 9. BOUCLE 60 FPS OPTIMISÉE (DIFFING D'ÉTAT POUR FLUIDITÉ MAXIMALE)
  let lastDiagSig = "";
  let prevAirLeak = false;

  function renderFrame(dt) {
    for (const c of eng.comps) {
      if (!c.g || c.isBoard) continue;
      if (c.type === "motor" && c.dir) {
        c.a = ((c.a || 0) + c.dir * dt * 540) % 360;
      }
      const sig = getCompVisualSig(c);
      if (sig !== c._visSig) {
        c._visSig = sig;
        const drawFn = canvasSymbolMode === "iec" && DR_IEC[c.type] ? DR_IEC[c.type] : DR[c.type];
        c.f.innerHTML = drawFn(c);
      }
    }

    const showFlux = $("flux")?.checked ?? true;
    eng.wires.forEach((w, i) => {
      const g = wl.children[i];
      if (!g) return;
      const path = g.querySelector(".wire-path");
      if (!path) return;
      if (isPneuTerm(w.a)) {
        path.classList.toggle("wire-pneu-idle", w.live === 0);
        path.classList.toggle("wire-pneu-press", !showFlux && w.live === 2);
        path.classList.toggle("flux-pneu-fwd", showFlux && w.live === 2 && w.flowDir >= 0);
        path.classList.toggle("flux-pneu-rev", showFlux && w.live === 2 && w.flowDir < 0);
        path.classList.toggle("wire-pneu-leak", w.live === 4);
      } else {
        path.classList.toggle("flux-elec", showFlux && w.live === 1);
      }
    });

    const mini = $("power-status-mini");
    if (mini) mini.textContent = eng.power ? powerLabelOn : "HORS TENSION";

    const folioSig = [
      eng.power ? 1 : 0,
      eng.airLeak ? 1 : 0,
      eng.wires.length,
      ...eng.comps.map((c) => `${c.id}:${c.on ? 1 : 0}:${c.pressed ? 1 : 0}:${c.s || 0}:${c.conflict ? 1 : 0}:${Math.round((c.pos || 0) * 100)}:${c.dir || 0}`),
    ].join(";");

    if (folioSig !== lastFolioSig) {
      lastFolioSig = folioSig;
      renderRightDiagram();
    }

    if (folioSig !== lastDiagSig) {
      lastDiagSig = folioSig;
      const log = $("log");
      if (log) {
        const items = [];
        for (const c of eng.comps) {
          if (c.isBoard || c.type === "psu_erea" || c.type === "src" || c.type === "term_block" || c.type === "pneu_manifold" || c.type === "pneu_tee") continue;
          if (c.type === "cyl") {
            const pct = Math.round(c.pos * 100);
            items.push(`<div class="erea-diag-item ${pct > 5 ? "is-active" : ""}"><b>${c.id}</b><span>${pct}%</span></div>`);
          } else if (c.type === "v52" || c.type === "v52e") {
            items.push(`<div class="erea-diag-item ${c.s === 1 ? "is-active" : ""}"><b>${c.id}</b><span>${c.conflict ? "Conflit" : `Pos ${c.s}`}</span></div>`);
          } else if (c.type === "motor") {
            items.push(`<div class="erea-diag-item ${c.dir ? "is-active" : ""}"><b>${c.id}</b><span>${c.dir > 0 ? "Sens +" : c.dir < 0 ? "Sens −" : "Arrêt"}</span></div>`);
          } else if (c.on) {
            items.push(`<div class="erea-diag-item is-active"><b>${c.id}</b><span>ON</span></div>`);
          } else if (c.pressed) {
            items.push(`<div class="erea-diag-item is-active"><b>${c.id}</b><span>Actif</span></div>`);
          } else {
            items.push(`<div class="erea-diag-item"><b>${c.id}</b><span>0</span></div>`);
          }
        }
        log.innerHTML = items.length ? items.join("") : `<div style="grid-column:1/-1;color:#64748b">En attente de composants</div>`;
      }
    }

    // Auto-capture historique (Ctrl+Z / Ctrl+Y) & sauvegarde locale dès qu'aucun glisser n'est en cours
    if (!movingComp && !draggingHandle && !rightBendPending && !history.isApplying()) {
      const snapStr = JSON.stringify(captureSnapshot());
      if (snapStr !== lastPersistedSig) {
        lastPersistedSig = snapStr;
        history.push(snapStr);
        storage.save(JSON.parse(snapStr));
      }
    }
  }

  // HISTORIQUE Ctrl+Z/Y, SAUVEGARDE JSON/LOCALSTORAGE, EXPORT & CONSIGNES
  const labId = mode === "elec" ? "lab01" : mode === "pneu" ? "lab02" : "lab03";
  const labBadge = mode === "elec" ? "LAB 01 · EREA" : mode === "pneu" ? "LAB 02 · PNEUMATIQUE" : "LAB 03 · ÉLECTROPNEU";
  const storage = createAutoStorage(`laboapp_erea_${mode}`);
  let lastPersistedSig = "";

  function captureSnapshot() {
    return {
      mode,
      comps: eng.comps.map((c) => ({
        id: c.id,
        type: c.type,
        terms: [...(c.terms || [])],
        x: c.x,
        y: c.y,
        rot: c.rot || 0,
        isBoard: !!c.isBoard,
        no: c.no,
        color: c.color,
        sym: c.sym,
        coils: c.coils,
        single: !!c.single,
        cyl: c.cyl,
        end: c.end,
        s: c.s,
        hasRoller: c.hasRoller,
      })),
      wires: eng.wires.map((w) => ({
        a: w.a,
        b: w.b,
        col: w.col,
        dash: w.dash || "",
        custom: !!w.custom,
        pts: (w.pts || []).map((pt) => [Math.round(pt[0]), Math.round(pt[1])]),
      })),
    };
  }

  function applySnapshot(snap) {
    if (!snap || !Array.isArray(snap.comps) || !Array.isArray(snap.wires)) return;
    bl.innerHTML = "";
    cl.innerHTML = "";
    wl.innerHTML = "";
    if (hl) hl.innerHTML = "";
    pos = {};
    selectedWireIdx = -1;
    pendingTerm = null;
    eng.load([], []);

    snap.comps.forEach((sc) => {
      const comp = {
        id: sc.id,
        type: sc.type,
        terms: [...(sc.terms || [])],
        rot: sc.rot || 0,
        isBoard: !!sc.isBoard,
        no: sc.no,
        color: sc.color,
        sym: sc.sym,
        coils: sc.coils,
        single: !!sc.single,
        cyl: sc.cyl,
        end: sc.end,
        s: sc.s ?? 2,
        hasRoller: sc.hasRoller,
        on: false,
        pressed: false,
        latch: false,
        pos: 0,
        dir: 0,
        angle: 0,
      };
      eng.comps.push(comp);
      placeComp(comp, sc.x ?? 200, sc.y ?? 200);
    });

    eng.wires = snap.wires
      .filter((w) => pos[w.a] && pos[w.b])
      .map((w) => ({
        a: w.a,
        b: w.b,
        col: w.col || (isPneuTerm(w.a) ? "#0284c7" : "#d92626"),
        dash: w.dash || "",
        custom: !!w.custom,
        pts: Array.isArray(w.pts) ? w.pts.map((pt) => [pt[0], pt[1]]) : [],
        live: 0,
        flowDir: 0,
      }));

    lastPersistedSig = JSON.stringify(captureSnapshot());
    lastFolioSig = "";
    updateEmptyHint();
    drawWires();
    renderRightDiagram();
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
        <button type="button" class="wb-mini-btn" id="btn-undo" title="Annuler (Ctrl+Z)" disabled>&#8630;</button>
        <button type="button" class="wb-mini-btn" id="btn-redo" title="Rétablir (Ctrl+Y)" disabled>&#8631;</button>
        <button type="button" class="wb-mini-btn" id="btn-save-json" title="Sauvegarder le montage (.json)">JSON &#8595;</button>
        <button type="button" class="wb-mini-btn" id="btn-load-json" title="Charger un montage (.json)">&#8593;</button>
      `;
      topRight.insertBefore(grp, clrWiresBtn);
      undoBtn = $("btn-undo");
      redoBtn = $("btn-redo");
      undoBtn?.addEventListener("click", () => { if (!eng.power) history.undo(); });
      redoBtn?.addEventListener("click", () => { if (!eng.power) history.redo(); });
      $("btn-save-json")?.addEventListener("click", () => {
        exportJsonFile(captureSnapshot(), `${labId}-montage.json`);
        showMsg("Montage sauvegardé en fichier JSON.");
      });
      $("btn-load-json")?.addEventListener("click", () => {
        if (eng.power) { showMsg("Coupez l'alimentation avant d'importer un montage."); return; }
        promptImportJsonFile(
          (data) => {
            applySnapshot(data);
            history.push(captureSnapshot());
            storage.save(captureSnapshot());
            showMsg("Montage JSON importé avec succès.");
          },
          () => showMsg("Fichier JSON invalide.")
        );
      });
    }

    // Boutons SVG & PDF dans l'en-tête du folio droit
    const folioSectionHdr = document.querySelector("#right-panel .erea-section--grow .erea-section__hdr");
    if (folioSectionHdr) {
      const grp = document.createElement("div");
      grp.className = "wb-tool-group";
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

      const buildOpts = () => ({
        svgEl: $("folio-svg"),
        labBadge,
        title: document.querySelector(".erea-topbar__title")?.textContent?.trim() || defaultTitle,
        subtitle: mode === "pneu" ? "Schéma pneumatique (6 bar)" : "Schéma développé électrique (24 V DC)",
        notesText: $("eq-readonly")?.textContent || "",
        filename: `${labId}-schema.svg`,
      });
      expSvg.addEventListener("click", () => exportFolioSvg(buildOpts()));
      expPdf.addEventListener("click", () => printFolioSheet(buildOpts()));

      grp.appendChild(expSvg);
      grp.appendChild(expPdf);
      const oldSub = folioSectionHdr.querySelector(".erea-section__sub");
      if (oldSub) oldSub.replaceWith(grp);
      else folioSectionHdr.appendChild(grp);
    }

    const tips = document.querySelector(".erea-palette__tips");
    if (tips) {
      tips.innerHTML = `
        <div>&bull; <b>Câble/Tuyau</b> : clic gauche couper · clic droit angles 90°</div>
        <div>&bull; <b>R</b> pivoter · <b>Ctrl+Z / Ctrl+Y</b> annuler / rétablir</div>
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

    if (eng.short) {
      eng.short = false;
      updatePowerUI();
      showMsg("Court-circuit entre +24V et 0V : disjoncteur déclenché.");
      sv.classList.add("spark");
      setTimeout(() => sv.classList.remove("spark"), 900);
    }

    if (eng.airLeak && !prevAirLeak) {
      showMsg("Fuite d'air vers l'échappement : utilisez une Cellule OU pour réunir deux sorties ou vérifiez le sens P → A.");
    }
    prevAirLeak = eng.airLeak;

    renderFrame(dt);
    requestAnimationFrame(mainLoop);
  }

  if ($("ttl")) $("ttl").textContent = defaultTitle;
  renderCategories();
  renderPalette();
  mountPresentationToolbar();

  const saved = storage.load();
  if (saved && Array.isArray(saved.comps) && saved.comps.length > 0) {
    try {
      applySnapshot(saved);
    } catch (err) {
      console.warn("Restauration sauvegarde EREA impossible, réinitialisation :", err);
      applySnapshot({ comps: [], wires: [] });
    }
  }
  const initSnap = captureSnapshot();
  lastPersistedSig = JSON.stringify(initSnap);
  history.reset(initSnap);

  updatePowerUI();
  updateViewModeButtons();
  updateEmptyHint();
  renderRightDiagram();

  initAdminMode({
    labId: mode === "elec" ? "lab01" : mode === "pneu" ? "lab02" : "lab03",
    labTitle: mode === "elec" ? "Logique câblée 24 V DC" : mode === "pneu" ? "Pneumatique 6 bar" : "Électropneumatique",
    labSubtitle:
      mode === "elec"
        ? "Banc EREA 24 V DC : auto-maintien par relais 4 RT, verrouillage croisé et inversion moteur."
        : mode === "pneu"
          ? "Circuit pneumatique 6 bar : distributeur bistable 5/2, cellule logique ET et galets fin de course."
          : "Couplage commande électrique 24 V DC et puissance pneumatique 6 bar : cycles auto et arrêt d'urgence.",
    presets: EREA_ADMIN_PRESETS[mode] || [],
    supportsAutoPower: true,
    onLoadPreset: (preset, { autoPower } = {}) => {
      eng.power = false;
      eng.short = false;
      const snap = preset.build();
      applySnapshot(snap);
      if (autoPower) {
        eng.power = true;
      }
      updatePowerUI();
      drawWires();
      renderRightDiagram();
      const loadedSnap = captureSnapshot();
      history.push(loadedSnap);
      storage.save(loadedSnap);
    },
    onReset: () => {
      eng.power = false;
      eng.short = false;
      applySnapshot({ comps: [], wires: [] });
      updatePowerUI();
      history.reset(captureSnapshot());
      storage.clear();
    },
  });

  requestAnimationFrame(mainLoop);
}

