import {
  createHistoryStack,
  exportFolioSvg,
  printFolioSheet,
} from "../../js/workbench-tools.js";

export function createCableManager({
  workbenchEl,
  layerEl,
  svgEl,
  shadowGroupEl,
  wiresGroupEl,
  previewPathEl,
  getWires,
  getPendingSocket,
  setPendingSocket,
  onAddWire,
  onRemoveWire,
  onSyncUI,
  customVerticalChannel = false,
}) {
  const SVG_NS = "http://www.w3.org/2000/svg";
  let pointerPos = { x: 0, y: 0 };
  let selectedWireId = null;
  let snap90 = true;
  let draggingHandle = null;
  let rightBendPending = null;
  let suppressNextContextMenu = false;

  if (svgEl && layerEl && svgEl.parentElement !== layerEl) {
    layerEl.appendChild(svgEl);
  }

  let handlesGroupEl = svgEl?.querySelector(".wires-handles-group") || null;
  if (!handlesGroupEl && svgEl) {
    handlesGroupEl = document.createElementNS(SVG_NS, "g");
    handlesGroupEl.setAttribute("class", "wires-handles-group");
    svgEl.appendChild(handlesGroupEl);
  }

  let wireBarEl = workbenchEl?.querySelector(".dc-wire-bar") || null;
  if (!wireBarEl && workbenchEl) {
    wireBarEl = document.createElement("div");
    wireBarEl.className = "dc-wire-bar";
    wireBarEl.hidden = true;
    wireBarEl.innerHTML = `
      <span class="dc-wire-bar__tag" data-role="tag">Cordon</span>
      <span class="dc-wire-bar__sep" aria-hidden="true"></span>
      <span class="dc-wire-bar__group" data-role="colors" aria-label="Couleur du cordon"></span>
      <span class="dc-wire-bar__sep" aria-hidden="true"></span>
      <span class="dc-wire-bar__group" aria-label="Forme du cordon">
        <span class="dc-wire-bar__lbl">Forme</span>
        <button type="button" data-wire-shape="curve" title="Courbe souple">Courbe</button>
        <button type="button" data-wire-shape="straight" title="Ligne droite">Droit</button>
        <button type="button" data-wire-shape="ortho" title="Angles droits 90°">90°</button>
        <button type="button" data-role="add" title="Ajouter un coude modifiable">+ Coude</button>
        <button type="button" data-role="snap" class="is-active" title="Aimantation 90° pour les coudes">Snap 90°</button>
      </span>
      <span class="dc-wire-bar__sep" aria-hidden="true"></span>
      <button type="button" data-role="del" class="is-danger" title="Supprimer ce cordon">Supprimer</button>
    `;
    wireBarEl.addEventListener("pointerdown", (e) => e.stopPropagation());
    wireBarEl.addEventListener("click", (e) => e.stopPropagation());
    workbenchEl.appendChild(wireBarEl);
  }

  function localPt(e) {
    if (!layerEl) return { x: 0, y: 0 };
    const lRect = layerEl.getBoundingClientRect();
    return { x: e.clientX - lRect.left, y: e.clientY - lRect.top };
  }

  function getSocketCenter(socketId) {
    const btn = document.getElementById(`socket-${socketId}`) || document.querySelector(`[data-socket="${socketId}"]`);
    if (!layerEl || !btn) return null;
    const dev = btn.closest(".hw-device");
    if (dev && dev.hidden) return null;
    const lRect = layerEl.getBoundingClientRect();
    const sRect = btn.getBoundingClientRect();
    return {
      x: sRect.left - lRect.left + sRect.width / 2,
      y: sRect.top - lRect.top + sRect.height / 2,
    };
  }

  function wirePolylinePoints(wire) {
    const p1 = getSocketCenter(wire.from);
    const p2 = getSocketCenter(wire.to);
    if (!p1 || !p2) return [];
    return [[p1.x, p1.y], ...(wire.pts || []), [p2.x, p2.y]];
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

  function findWireById(wireId) {
    return getWires().find((w) => w.id === wireId) || null;
  }

  function insertBendAt(wireId, pt, shiftKey = false) {
    const wire = findWireById(wireId);
    if (!wire) return -1;
    const allPts = wirePolylinePoints(wire);
    if (allPts.length < 2) return -1;
    const segIdx = closestSegmentIndex(allPts, pt.x, pt.y);
    const snapped = snapBendCoords(pt.x, pt.y, allPts[segIdx], allPts[segIdx + 1], shiftKey);
    wire.pts = wire.pts || [];
    wire.pts.splice(segIdx, 0, snapped);
    return segIdx;
  }

  function roundedPolylinePath(pts, maxR = 8) {
    if (pts.length < 2) return "";
    if (pts.length === 2) {
      return `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)} L ${pts[1][0].toFixed(1)} ${pts[1][1].toFixed(1)}`;
    }
    let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length - 1; i += 1) {
      const prev = pts[i - 1];
      const cur = pts[i];
      const next = pts[i + 1];
      const d1 = Math.hypot(cur[0] - prev[0], cur[1] - prev[1]);
      const d2 = Math.hypot(next[0] - cur[0], next[1] - cur[1]);
      const r = Math.min(maxR, d1 * 0.35, d2 * 0.35);
      if (r < 1.5) {
        d += ` L ${cur[0].toFixed(1)} ${cur[1].toFixed(1)}`;
      } else {
        const p1x = cur[0] - ((cur[0] - prev[0]) / d1) * r;
        const p1y = cur[1] - ((cur[1] - prev[1]) / d1) * r;
        const p2x = cur[0] + ((next[0] - cur[0]) / d2) * r;
        const p2y = cur[1] + ((next[1] - cur[1]) / d2) * r;
        d += ` L ${p1x.toFixed(1)} ${p1y.toFixed(1)} Q ${cur[0].toFixed(1)} ${cur[1].toFixed(1)} ${p2x.toFixed(1)} ${p2y.toFixed(1)}`;
      }
    }
    const last = pts[pts.length - 1];
    d += ` L ${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
    return d;
  }

  function trimmedPolylinePath(pts, trim = 14) {
    if (pts.length < 2) return "";
    const copy = pts.map(([x, y]) => [x, y]);
    const dStart = Math.hypot(copy[1][0] - copy[0][0], copy[1][1] - copy[0][1]);
    if (dStart > trim * 1.4) {
      copy[0] = [
        copy[0][0] + ((copy[1][0] - copy[0][0]) / dStart) * trim,
        copy[0][1] + ((copy[1][1] - copy[0][1]) / dStart) * trim,
      ];
    }
    const last = copy.length - 1;
    const dEnd = Math.hypot(copy[last][0] - copy[last - 1][0], copy[last][1] - copy[last - 1][1]);
    if (dEnd > trim * 1.4) {
      copy[last] = [
        copy[last][0] - ((copy[last][0] - copy[last - 1][0]) / dEnd) * trim,
        copy[last][1] - ((copy[last][1] - copy[last - 1][1]) / dEnd) * trim,
      ];
    }
    return roundedPolylinePath(copy, 8);
  }

  function catenaryPoints(p1, p2, wireId = 0) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dist = Math.hypot(dx, dy);

    if (customVerticalChannel && Math.abs(dy) > 260 && Math.abs(dx) < 220) {
      const channelX = Math.min(p1.x, p2.x) + 26 + ((wireId % 3) - 1) * 6;
      return [
        p1,
        { x: channelX, y: p1.y + dy * 0.04 },
        { x: channelX, y: p1.y + dy * 0.86 },
        p2,
      ];
    }

    const spread = ((wireId % 5) - 2) * 9;
    const sag = Math.max(18, Math.min(84, Math.max(24, dist * 0.21) + spread));
    const c1y = Math.max(p1.y + 38, p1.y + dy * 0.24 + sag);
    const c2y = Math.max(p2.y + 38, p2.y - dy * 0.24 + sag);
    return [
      p1,
      { x: p1.x + dx * 0.3, y: c1y },
      { x: p1.x + dx * 0.7, y: c2y },
      p2,
    ];
  }

  function cubicPath([a, b, c, d]) {
    return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} C ${b.x.toFixed(1)} ${b.y.toFixed(1)}, ${c.x.toFixed(1)} ${c.y.toFixed(1)}, ${d.x.toFixed(1)} ${d.y.toFixed(1)}`;
  }

  function splitCubic([p0, p1, p2, p3], t) {
    const lerp = (u, v) => ({ x: u.x + (v.x - u.x) * t, y: u.y + (v.y - u.y) * t });
    const q0 = lerp(p0, p1);
    const q1 = lerp(p1, p2);
    const q2 = lerp(p2, p3);
    const r0 = lerp(q0, q1);
    const r1 = lerp(q1, q2);
    const s = lerp(r0, r1);
    return { left: [p0, q0, r0, s], right: [s, r1, q2, p3] };
  }

  function trimmedPath(pts) {
    const afterStart = splitCubic(pts, 0.2).right;
    return cubicPath(splitCubic(afterStart, 0.6 / 0.8).left);
  }

  const DC_WIRE_COLORS = [
    { col: "#dc2626", title: "Rouge (+)" },
    { col: "#181715", title: "Noir (COM)" },
    { col: "#2563eb", title: "Bleu" },
    { col: "#16a34a", title: "Vert" },
    { col: "#d97706", title: "Orange" },
    { col: "#7c3aed", title: "Violet" },
  ];

  function computeDcOrtho(p1, p2) {
    const mx = Math.round((p1.x + p2.x) / 2);
    const my = Math.round((p1.y + p2.y) / 2);
    if (Math.abs(p2.x - p1.x) >= Math.abs(p2.y - p1.y)) {
      return [
        [mx, Math.round(p1.y)],
        [mx, Math.round(p2.y)],
      ];
    }
    return [
      [Math.round(p1.x), my],
      [Math.round(p2.x), my],
    ];
  }

  function updateWireBar() {
    if (!wireBarEl) return;
    const wire = selectedWireId !== null ? findWireById(selectedWireId) : null;
    if (!wire) {
      selectedWireId = null;
      wireBarEl.hidden = true;
      return;
    }
    wireBarEl.hidden = false;
    const tag = wireBarEl.querySelector('[data-role="tag"]');
    if (tag) tag.textContent = `${wire.from} - ${wire.to}`;
    const cg = wireBarEl.querySelector('[data-role="colors"]');
    if (cg) {
      const curCol = (wire.color || "").toLowerCase();
      cg.innerHTML =
        `<span class="dc-wire-bar__lbl">Couleur</span>` +
        DC_WIRE_COLORS.map(
          (p) =>
            `<button type="button" class="wire-swatch${curCol === p.col.toLowerCase() ? " is-active" : ""}" data-wire-col="${p.col}" style="background:${p.col}" title="${p.title}" aria-label="${p.title}"></button>`
        ).join("");
    }
    const shape = wire.shape || (Array.isArray(wire.pts) && wire.pts.length > 0 ? "ortho" : "curve");
    wireBarEl.querySelectorAll("[data-wire-shape]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.wireShape === shape);
    });
    const snapBtn = wireBarEl.querySelector('[data-role="snap"]');
    if (snapBtn) {
      snapBtn.classList.toggle("is-active", snap90);
      snapBtn.textContent = snap90 ? "Snap 90°" : "Libre";
    }
  }

  function drawHandles() {
    if (!handlesGroupEl) return;
    handlesGroupEl.innerHTML = "";
    if (selectedWireId === null) return;
    const wire = findWireById(selectedWireId);
    if (!wire) return;
    const allPts = wirePolylinePoints(wire);
    if (allPts.length < 2) return;

    for (let i = 0; i < allPts.length - 1; i += 1) {
      const mx = (allPts[i][0] + allPts[i + 1][0]) / 2;
      const my = (allPts[i][1] + allPts[i + 1][1]) / 2;
      if (Math.hypot(allPts[i + 1][0] - allPts[i][0], allPts[i + 1][1] - allPts[i][1]) > 32) {
        const mid = document.createElementNS(SVG_NS, "circle");
        mid.setAttribute("class", "wire-handle-mid");
        mid.setAttribute("cx", mx.toFixed(1));
        mid.setAttribute("cy", my.toFixed(1));
        mid.setAttribute("r", "5");
        mid.dataset.seg = String(i);
        const title = document.createElementNS(SVG_NS, "title");
        title.textContent = "Glisser pour ajouter un angle";
        mid.appendChild(title);
        handlesGroupEl.appendChild(mid);
      }
    }

    (wire.pts || []).forEach((pt, idx) => {
      const h = document.createElementNS(SVG_NS, "circle");
      h.setAttribute("class", "wire-handle-pt");
      h.setAttribute("cx", pt[0].toFixed(1));
      h.setAttribute("cy", pt[1].toFixed(1));
      h.setAttribute("r", "6.4");
      h.dataset.pt = String(idx);
      const title = document.createElementNS(SVG_NS, "title");
      title.textContent = "Glisser pour ajuster l'angle — 2×clic pour retirer l'angle";
      h.appendChild(title);
      handlesGroupEl.appendChild(h);
    });
  }

  function updatePreview() {
    if (!previewPathEl) return;
    const pending = getPendingSocket();
    if (!pending) {
      previewPathEl.setAttribute("hidden", "");
      previewPathEl.setAttribute("d", "");
      previewPathEl.style.display = "none";
      return;
    }
    const p1 = getSocketCenter(pending);
    if (!p1) return;
    previewPathEl.removeAttribute("hidden");
    previewPathEl.style.display = "";
    previewPathEl.setAttribute("d", cubicPath(catenaryPoints(p1, pointerPos, 0)));
  }

  function render() {
    if (!shadowGroupEl || !wiresGroupEl) return;
    const pending = getPendingSocket();
    if (svgEl) svgEl.classList.toggle("is-wiring", Boolean(pending));

    shadowGroupEl.innerHTML = "";
    wiresGroupEl.innerHTML = "";

    const counts = new Map();
    const wires = getWires();
    if (selectedWireId !== null && !wires.some((w) => w.id === selectedWireId)) {
      selectedWireId = null;
    }

    wires.forEach((wire) => {
      const p1 = getSocketCenter(wire.from);
      const p2 = getSocketCenter(wire.to);
      if (!p1 || !p2) return;

      counts.set(wire.from, (counts.get(wire.from) || 0) + 1);
      counts.set(wire.to, (counts.get(wire.to) || 0) + 1);

      const hasBends = Array.isArray(wire.pts) && wire.pts.length > 0;
      let d;
      let dHit;
      let dShadow;
      let t1;
      let t2;

      if (hasBends) {
        const allPts = [[p1.x, p1.y], ...wire.pts, [p2.x, p2.y]];
        d = roundedPolylinePath(allPts, 8);
        dHit = trimmedPolylinePath(allPts, 14);
        dShadow = roundedPolylinePath(allPts.map(([x, y]) => [x, y + 4]), 8);
        t1 = { x: wire.pts[0][0], y: wire.pts[0][1] };
        t2 = { x: wire.pts[wire.pts.length - 1][0], y: wire.pts[wire.pts.length - 1][1] };
      } else if (wire.shape === "straight") {
        const allPts = [[p1.x, p1.y], [p2.x, p2.y]];
        d = `M ${p1.x.toFixed(1)},${p1.y.toFixed(1)} L ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
        dHit = trimmedPolylinePath(allPts, 14);
        dShadow = `M ${p1.x.toFixed(1)},${(p1.y + 4).toFixed(1)} L ${p2.x.toFixed(1)},${(p2.y + 4).toFixed(1)}`;
        t1 = p2;
        t2 = p1;
      } else {
        const pts = catenaryPoints(p1, p2, wire.id);
        d = cubicPath(pts);
        dHit = trimmedPath(pts);
        dShadow = cubicPath(
          catenaryPoints({ x: p1.x, y: p1.y + 4 }, { x: p2.x, y: p2.y + 4 }, wire.id)
        );
        t1 = pts[1];
        t2 = pts[2];
      }

      const sh = document.createElementNS(SVG_NS, "path");
      sh.setAttribute("d", dShadow);
      sh.setAttribute("class", "wire-shadow");
      shadowGroupEl.appendChild(sh);

      const g = document.createElementNS(SVG_NS, "g");
      g.setAttribute("class", `wire-group${wire.id === selectedWireId ? " is-selected" : ""}`);

      const outline = document.createElementNS(SVG_NS, "path");
      outline.setAttribute("d", d);
      outline.setAttribute("class", "wire-outline");
      g.appendChild(outline);

      const cable = document.createElementNS(SVG_NS, "path");
      cable.setAttribute("d", d);
      cable.setAttribute("class", "wire-cable");
      cable.setAttribute("stroke", wire.color);
      g.appendChild(cable);

      const gloss = document.createElementNS(SVG_NS, "path");
      gloss.setAttribute("d", d);
      gloss.setAttribute("class", "wire-gloss");
      gloss.setAttribute("transform", "translate(-0.6,-0.8)");
      g.appendChild(gloss);

      const hit = document.createElementNS(SVG_NS, "path");
      hit.setAttribute("d", dHit);
      hit.setAttribute("class", "wire-hit");
      hit.dataset.wireId = String(wire.id);
      const title = document.createElementNS(SVG_NS, "title");
      title.textContent = "Clic gauche : couper — Clic droit (ou glisser) : faire des angles propres";
      hit.appendChild(title);
      g.appendChild(hit);

      [
        [p1, t1],
        [p2, t2],
      ].forEach(([pt, toward]) => {
        const ang = (Math.atan2(toward.y - pt.y, toward.x - pt.x) * 180) / Math.PI;
        const plugG = document.createElementNS(SVG_NS, "g");
        plugG.setAttribute("transform", `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)}) rotate(${ang.toFixed(1)})`);
        plugG.setAttribute("pointer-events", "none");
        plugG.innerHTML = `
          <rect x="3" y="-3.6" width="11" height="7.2" rx="2" fill="${wire.color}" stroke="#181715" stroke-width="0.9"/>
          <rect x="6" y="-2.4" width="6" height="1.3" rx="0.6" fill="#ffffff" opacity="0.34"/>
          <rect x="13" y="-2.4" width="3.2" height="4.8" rx="1.2" fill="#27272a" opacity="0.88"/>
          <circle cx="0" cy="0" r="5.5" fill="${wire.color}" stroke="#181715" stroke-width="1.1"/>
          <circle cx="0" cy="0" r="2.2" fill="#f8fafc" opacity="0.85"/>
        `;
        g.appendChild(plugG);
      });

      wiresGroupEl.appendChild(g);
    });

    document.querySelectorAll("[data-socket]").forEach((btn) => {
      const id = btn.dataset.socket;
      btn.classList.toggle("is-connected", (counts.get(id) || 0) > 0);
      btn.classList.toggle("is-selected-socket", pending === id);
    });

    drawHandles();
    updateWireBar();
    updatePreview();
  }

  wireBarEl?.addEventListener("click", (e) => {
    const sw = e.target.closest("[data-wire-col]");
    if (sw && selectedWireId !== null) {
      const wire = findWireById(selectedWireId);
      if (wire) {
        wire.color = sw.dataset.wireCol;
        onSyncUI();
        render();
      }
      return;
    }
    const sh = e.target.closest("[data-wire-shape]");
    if (sh && selectedWireId !== null) {
      const wire = findWireById(selectedWireId);
      if (!wire) return;
      const modeShape = sh.dataset.wireShape;
      wire.shape = modeShape;
      if (modeShape === "curve" || modeShape === "straight") {
        wire.pts = [];
      } else if (modeShape === "ortho") {
        const p1 = getSocketCenter(wire.from);
        const p2 = getSocketCenter(wire.to);
        if (p1 && p2) wire.pts = computeDcOrtho(p1, p2);
      }
      render();
    }
  });

  wireBarEl?.querySelector('[data-role="snap"]')?.addEventListener("click", () => {
    snap90 = !snap90;
    updateWireBar();
  });

  wireBarEl?.querySelector('[data-role="add"]')?.addEventListener("click", () => {
    const wire = selectedWireId !== null ? findWireById(selectedWireId) : null;
    if (!wire) return;
    const all = wirePolylinePoints(wire);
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
    wire.pts = wire.pts || [];
    wire.pts.splice(bestIdx, 0, [mx, my]);
    wire.shape = "ortho";
    render();
  });

  wireBarEl?.querySelector('[data-role="del"]')?.addEventListener("click", () => {
    if (selectedWireId === null) return;
    const id = selectedWireId;
    selectedWireId = null;
    onRemoveWire(id);
  });

  let dragFromSocket = null;
  let dragMoved = false;
  let dragStart = { x: 0, y: 0 };

  workbenchEl?.addEventListener("pointerdown", (e) => {

    const hPt = e.target.closest?.(".wire-handle-pt");
    if (hPt && selectedWireId !== null && (e.button === 0 || e.button === 2)) {
      if (e.button === 2) suppressNextContextMenu = true;
      e.preventDefault();
      e.stopPropagation();
      draggingHandle = { wireId: selectedWireId, ptIdx: Number(hPt.dataset.pt) };
      return;
    }

    const hMid = e.target.closest?.(".wire-handle-mid");
    if (hMid && selectedWireId !== null && (e.button === 0 || e.button === 2)) {
      if (e.button === 2) suppressNextContextMenu = true;
      e.preventDefault();
      e.stopPropagation();
      const segIdx = Number(hMid.dataset.seg);
      const wire = findWireById(selectedWireId);
      if (wire) {
        const pt = localPt(e);
        const allPts = wirePolylinePoints(wire);
        const snapped = snapBendCoords(pt.x, pt.y, allPts[segIdx], allPts[segIdx + 1], e.shiftKey);
        wire.pts = wire.pts || [];
        wire.pts.splice(segIdx, 0, snapped);
        wire.shape = "ortho";
        draggingHandle = { wireId: selectedWireId, ptIdx: segIdx };
        render();
      }
      return;
    }

    const hitEl = e.target.closest?.(".wire-hit");
    if (hitEl) {
      const wireId = Number(hitEl.dataset.wireId);
      if (e.button === 0) {
        e.stopPropagation();
        selectedWireId = selectedWireId === wireId ? null : wireId;
        render();
        return;
      }
      if (e.button === 2) {
        suppressNextContextMenu = true;
        e.preventDefault();
        e.stopPropagation();
        const wasSelected = selectedWireId === wireId;
        selectedWireId = wireId;
        rightBendPending = {
          wireId,
          wasSelected,
          startClientX: e.clientX,
          startClientY: e.clientY,
          startPt: localPt(e),
          shiftKey: e.shiftKey,
        };
        render();
        return;
      }
    }

    const sockBtn = e.target.closest?.("[data-socket]");
    if (!sockBtn || e.button !== 0) return;
    if (selectedWireId !== null) {
      selectedWireId = null;
      render();
    }
    dragFromSocket = sockBtn.dataset.socket;
    dragMoved = false;
    dragStart = { x: e.clientX, y: e.clientY };
  });

  workbenchEl?.addEventListener("dblclick", (e) => {
    const hPt = e.target.closest?.(".wire-handle-pt");
    if (hPt && selectedWireId !== null) {
      e.stopPropagation();
      const wire = findWireById(selectedWireId);
      if (wire && wire.pts) {
        wire.pts.splice(Number(hPt.dataset.pt), 1);
        render();
      }
    }
  });

  workbenchEl?.addEventListener("contextmenu", (e) => {
    if (suppressNextContextMenu || e.target.closest?.(".wire-hit, .wire-handle-pt, .wire-handle-mid")) {
      e.preventDefault();
    }
  });

  window.addEventListener("pointermove", (e) => {
    if (!layerEl) return;
    const pt = localPt(e);

    if (rightBendPending) {
      if (Math.hypot(e.clientX - rightBendPending.startClientX, e.clientY - rightBendPending.startClientY) > 4) {
        const { wireId, startPt, shiftKey } = rightBendPending;
        rightBendPending = null;
        const ptIdx = insertBendAt(wireId, startPt, shiftKey);
        if (ptIdx >= 0) {
          draggingHandle = { wireId, ptIdx };
          const wire = findWireById(wireId);
          const all = wirePolylinePoints(wire);
          wire.pts[ptIdx] = snapBendCoords(pt.x, pt.y, all[ptIdx], all[ptIdx + 2], e.shiftKey);
          render();
        }
      }
      return;
    }

    if (draggingHandle) {
      const { wireId, ptIdx } = draggingHandle;
      const wire = findWireById(wireId);
      if (!wire || !wire.pts || !wire.pts[ptIdx]) return;
      const all = wirePolylinePoints(wire);
      wire.pts[ptIdx] = snapBendCoords(pt.x, pt.y, all[ptIdx], all[ptIdx + 2], e.shiftKey);
      render();
      return;
    }

    if (dragFromSocket && !dragMoved && Math.hypot(e.clientX - dragStart.x, e.clientY - dragStart.y) > 8) {
      dragMoved = true;
      setPendingSocket(dragFromSocket);
      pointerPos = { x: pt.x, y: pt.y };
      onSyncUI();
      return;
    }

    if (getPendingSocket()) {
      pointerPos = { x: pt.x, y: pt.y };
      updatePreview();
    }
  });

  window.addEventListener("pointerup", (e) => {
    draggingHandle = null;

    if (rightBendPending) {
      const { wireId, wasSelected, startPt, shiftKey } = rightBendPending;
      rightBendPending = null;
      const wire = findWireById(wireId);
      if (wire && (wasSelected || !wire.pts || wire.pts.length === 0)) {
        insertBendAt(wireId, startPt, shiftKey);
        render();
      }
    }

    if (suppressNextContextMenu) {
      setTimeout(() => { suppressNextContextMenu = false; }, 0);
    }

    if (!dragFromSocket) return;
    const from = dragFromSocket;
    const wasDragged = dragMoved;
    dragFromSocket = null;
    dragMoved = false;

    if (wasDragged) {
      const target = document.elementFromPoint(e.clientX, e.clientY)?.closest?.("[data-socket]");
      setPendingSocket(null);
      if (target && target.dataset.socket && target.dataset.socket !== from) {
        onAddWire(from, target.dataset.socket);
      } else {
        onSyncUI();
      }
    }
  });

  workbenchEl?.addEventListener("click", (e) => {
    if (e.target.closest?.(".wire-handle-pt, .wire-handle-mid, .wire-hit, .dc-wire-bar")) return;

    const sockBtn = e.target.closest?.("[data-socket]");
    if (sockBtn) {
      e.stopPropagation();
      const sid = sockBtn.dataset.socket;
      const pending = getPendingSocket();
      if (!pending) {
        setPendingSocket(sid);
        const c = getSocketCenter(sid);
        if (c) pointerPos = c;
        onSyncUI();
      } else if (pending === sid) {
        setPendingSocket(null);
        onSyncUI();
      } else {
        setPendingSocket(null);
        onAddWire(pending, sid);
      }
      return;
    }

    let changed = false;
    if (selectedWireId !== null) {
      selectedWireId = null;
      changed = true;
    }
    if (getPendingSocket()) {
      setPendingSocket(null);
      changed = true;
    }
    if (changed) onSyncUI();
  });

  window.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.key === "Escape") {
      let changed = false;
      if (selectedWireId !== null) {
        selectedWireId = null;
        changed = true;
      }
      if (getPendingSocket()) {
        setPendingSocket(null);
        changed = true;
      }
      if (changed) onSyncUI();
    }
    if ((e.key === "Delete" || e.key === "Backspace") && selectedWireId !== null) {
      e.preventDefault();
      const id = selectedWireId;
      selectedWireId = null;
      onRemoveWire(id);
    }
  });

  const snapshotWires = () =>
    (getWires() || []).map((w) => ({
      ...w,
      pts: Array.isArray(w.pts) ? w.pts.map((pt) => [Math.round(pt[0]), Math.round(pt[1])]) : undefined,
    }));

  let undoBtn = null;
  let redoBtn = null;
  let lastWireSig = JSON.stringify(snapshotWires());

  const wireHistory = createHistoryStack({
    max: 50,
    onApply: (snap) => {
      const wires = getWires();
      if (!Array.isArray(wires) || !Array.isArray(snap)) return;
      wires.splice(0, wires.length, ...snap.map((w) => ({ ...w, pts: Array.isArray(w.pts) ? w.pts.map((pt) => [...pt]) : undefined })));
      selectedWireId = null;
      lastWireSig = JSON.stringify(snapshotWires());
      onSyncUI();
      render();
    },
    onUpdate: ({ canUndo, canRedo }) => {
      if (undoBtn) undoBtn.disabled = !canUndo;
      if (redoBtn) redoBtn.disabled = !canRedo;
    },
  });
  wireHistory.reset(lastWireSig);
  wireHistory.bindShortcuts();

  const renderWithHistory = () => {
    render();
    if (!draggingHandle && !rightBendPending && !wireHistory.isApplying()) {
      const sig = JSON.stringify(snapshotWires());
      if (sig !== lastWireSig) {
        lastWireSig = sig;
        wireHistory.push(sig);
      }
    }
  };

  const pathMatch = (window.location.pathname || "").match(/lab0[456]/);
  const dcLabId = pathMatch ? pathMatch[0] : "lab04";
  const topNav = document.querySelector(".bench-topbar__actions, .topbar__nav");
  if (topNav && !document.getElementById("btn-dc-undo")) {
    const grp = document.createElement("div");
    grp.className = "wb-tool-group";
    grp.innerHTML = `
      <button type="button" class="wb-mini-btn" id="btn-dc-undo" title="Annuler le dernier cordon (Ctrl+Z)" disabled>Annuler</button>
      <button type="button" class="wb-mini-btn" id="btn-dc-redo" title="Rétablir le cordon (Ctrl+Y)" disabled>Rétablir</button>
    `;
    topNav.insertBefore(grp, topNav.firstChild);
    undoBtn = document.getElementById("btn-dc-undo");
    redoBtn = document.getElementById("btn-dc-redo");
    undoBtn?.addEventListener("click", () => wireHistory.undo());
    redoBtn?.addEventListener("click", () => wireHistory.redo());
  }

  const schHead = document.querySelector("#live-schematic-card .live-schematic__head");
  if (schHead && !document.getElementById("btn-dc-export-svg")) {
    const expGrp = document.createElement("div");
    expGrp.className = "wb-tool-group";
    expGrp.innerHTML = `
      <button type="button" class="wb-mini-btn" id="btn-dc-export-svg" title="Télécharger le schéma (.svg)">SVG</button>
      <button type="button" class="wb-mini-btn" id="btn-dc-export-pdf" title="Imprimer / PDF avec cartouche">PDF</button>
    `;
    schHead.appendChild(expGrp);
    const buildDcExportOpts = () => ({
      svgEl: document.getElementById("live-schematic-svg"),
      labBadge: dcLabId.toUpperCase().replace("LAB", "LAB ") + " — DC",
      title: document.querySelector(".bench-topbar__title, [data-topbar-context]")?.textContent?.trim() || "Schéma DC",
      subtitle: "Schéma équivalent relevé en direct sur platine 120 points",
      notesText: document.getElementById("live-schematic-status")?.textContent || "",
      filename: `${dcLabId}-schema.svg`,
    });
    document.getElementById("btn-dc-export-svg")?.addEventListener("click", () => exportFolioSvg(buildDcExportOpts()));
    document.getElementById("btn-dc-export-pdf")?.addEventListener("click", () => printFolioSheet(buildDcExportOpts()));
  }

  return { render: renderWithHistory, updatePreview, getSocketCenter };
}
