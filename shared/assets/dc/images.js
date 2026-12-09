/**
 * shared/assets/dc/images.js — Composants visuels partagés des laboratoires DC
 * (Alimentation DC réglable, Multimètres numériques, Schéma IEC en direct).
 */

// 1. Utilitaires de formatage avec choix d'unités explicite
export function fmtNum(val, dec = 2) {
  if (typeof val !== "number" || Number.isNaN(val) || !Number.isFinite(val)) return "—";
  return val.toFixed(dec).replace(".", ",");
}

export const DMM_UNITS = Object.freeze({
  v: ["mV", "V"],
  a: ["µA", "mA", "A"],
  ohm: ["Ω", "kΩ", "MΩ"],
});

export function formatDmmReading(mode, unit, rawVal, { wired = true, liveWarn = false } = {}) {
  if (mode === "ohm") {
    if (liveWarn) return { text: "LIVE !", warn: true };
    if (!wired || !Number.isFinite(rawVal) || rawVal > 2e7 || rawVal < 0) return { text: "OL", warn: false };
    if (unit === "Ω") {
      if (rawVal >= 1e5) return { text: "OL", warn: false };
      return { text: `${fmtNum(rawVal, rawVal < 10 ? 2 : 1)} Ω`, warn: false };
    }
    if (unit === "kΩ") {
      const k = rawVal / 1e3;
      return { text: `${fmtNum(k, k < 10 ? 3 : 2)} kΩ`, warn: false };
    }
    const m = rawVal / 1e6;
    return { text: `${fmtNum(m, 3)} MΩ`, warn: false };
  }

  if (mode === "v") {
    const v = wired && Number.isFinite(rawVal) ? rawVal : 0;
    const clean = Math.abs(v) < 1e-5 ? 0 : v;
    if (unit === "mV") {
      const mv = clean * 1e3;
      return { text: `${fmtNum(mv, Math.abs(mv) < 100 ? 1 : 0)} mV`, warn: false };
    }
    return { text: `${fmtNum(clean, Math.abs(clean) < 10 ? 3 : 2)} V`, warn: false };
  }

  // mode === "a"
  const a = wired && Number.isFinite(rawVal) ? rawVal : 0;
  const clean = Math.abs(a) < 1e-7 ? 0 : a;
  if (unit === "µA") {
    const ua = clean * 1e6;
    return { text: `${fmtNum(ua, Math.abs(ua) < 100 ? 1 : 0)} µA`, warn: false };
  }
  if (unit === "mA") {
    const ma = clean * 1e3;
    return { text: `${fmtNum(ma, Math.abs(ma) < 100 ? 2 : 1)} mA`, warn: false };
  }
  return { text: `${fmtNum(clean, 3)} A`, warn: false };
}

// 2. Alimentation DC-300 unifiée (réutilisée par Labos 04, 05, 06)
export function renderSharedPsuInto(articleEl, {
  min = 0,
  max = 12,
  step = 0.5,
  defaultUs = 3,
  presets = [1, 3, 5, 10],
} = {}) {
  if (!articleEl) return;
  const presetBtns = presets
    .map((v) => `<button type="button" class="psu-chip mono ${Math.abs(v - defaultUs) < 1e-6 ? "is-selected" : ""}" data-us-preset="${v}">${v}V</button>`)
    .join("");

  articleEl.innerHTML = `
    <div class="hw-device__bar">
      <span class="hw-grip" aria-hidden="true">&#8942;&#8942;</span>
      <span class="hw-device__title mono">ALIM. DC-300</span>
      <div class="hw-bar-right">
        <button type="button" class="psu-power-btn mono is-on" id="psu-power-btn" aria-pressed="true" title="Allumer / Couper la sortie">ON</button>
        <span class="hw-led hw-led--fault" id="psu-led-short" title="Court-circuit"></span>
        <button type="button" class="hw-close" data-remove-device="psu" aria-label="Retirer l'alimentation">&times;</button>
      </div>
    </div>

    <div class="psu-faceplate">
      <div class="psu-bezel">
        <div class="psu-bezel__top mono">
          <span>SORTIE DC</span>
          <span class="psu-bezel__mode" id="psu-status-badge">CV OK</span>
        </div>
        <div class="psu-bezel__digits mono" id="psu-display">${defaultUs < 10 ? "0" : ""}${defaultUs.toFixed(1)} V</div>
      </div>

      <div class="psu-presets">${presetBtns}</div>

      <div class="psu-controls">
        <svg class="psu-dial-svg" viewBox="0 0 36 36" aria-hidden="true">
          <circle cx="18" cy="18" r="15" fill="#27272a" stroke="#71717a" stroke-width="1.5" />
          <circle cx="18" cy="18" r="11" fill="#3f3f46" />
          <g id="psu-dial-needle" style="transform-origin:18px 18px">
            <line x1="18" y1="18" x2="18" y2="6" stroke="#34d399" stroke-width="2.4" stroke-linecap="round" />
          </g>
        </svg>
        <input type="range" id="input-us-range" class="hw-slider" min="${min}" max="${max}" step="${step}" value="${defaultUs}" aria-label="Tension DC en volts" />
        <div class="hw-num-wrap">
          <input type="number" id="input-us-number" class="hw-num mono" min="${min}" max="${max}" step="${step}" value="${defaultUs}" aria-label="Tension DC" />
          <span class="mono">V</span>
        </div>
      </div>
    </div>

    <div class="hw-jacks-bar">
      <div class="jack-wrap">
        <button type="button" class="jack jack--red" data-socket="psu-pos" id="socket-psu-pos" aria-label="Borne positive +Us"></button>
        <span class="jack-label mono">+ U<sub>S</sub></span>
      </div>
      <div class="jack-wrap">
        <button type="button" class="jack jack--black" data-socket="psu-neg" id="socket-psu-neg" aria-label="Borne négative 0V"></button>
        <span class="jack-label mono">&minus; 0V</span>
      </div>
    </div>
  `;
}

export function syncSharedPsuUI({ us, psuOn, shortCircuit, min = 0, max = 12 }) {
  const el = (id) => document.getElementById(id);
  const disp = el("psu-display");
  const badge = el("psu-status-badge");
  const btn = el("psu-power-btn");

  if (disp) {
    const padded = us < 10 ? `0${us.toFixed(1)}` : us.toFixed(1);
    disp.textContent = psuOn ? `${padded} V` : "OFF";
    disp.classList.toggle("is-off", !psuOn);
  }
  if (btn) {
    btn.textContent = psuOn ? "ON" : "OFF";
    btn.classList.toggle("is-on", psuOn);
    btn.setAttribute("aria-pressed", String(psuOn));
  }
  if (badge) {
    badge.textContent = !psuOn ? "ARRÊT" : shortCircuit ? "COURT-CIRCUIT" : "CV OK";
    badge.classList.toggle("is-fault", psuOn && shortCircuit);
    badge.classList.toggle("is-off", !psuOn);
  }
  if (el("psu-led-short")) el("psu-led-short").classList.toggle("is-active", psuOn && shortCircuit);
  if (el("input-us-range")) el("input-us-range").value = String(us);
  if (el("input-us-number") && document.activeElement !== el("input-us-number")) {
    el("input-us-number").value = String(us);
  }
  const needle = el("psu-dial-needle");
  if (needle) {
    const ratio = max > min ? (us - min) / (max - min) : 0;
    const deg = -130 + ratio * 260;
    needle.style.transform = `rotate(${deg.toFixed(0)}deg)`;
  }
  document.querySelectorAll("[data-us-preset]").forEach((b) => {
    b.classList.toggle("is-selected", Math.abs(Number(b.dataset.usPreset) - us) < 1e-6);
  });
}

// 3. Multimètre dessiné réaliste (boîtier caoutchouc + cadran rotatif + unités)
export function renderSharedDmmInto(articleEl, { id, title, defaultMode = "v", defaultUnit = "V", variant = "yellow" }) {
  if (!articleEl) return;
  articleEl.classList.add("hw-dmm-drawn");
  if (variant === "amber") articleEl.classList.add("hw-dmm-drawn--amber");

  articleEl.innerHTML = `
    <div class="dmm-holster">
      <div class="hw-device__bar hw-device__bar--dmm">
        <span class="hw-grip" aria-hidden="true">&#8942;&#8942;</span>
        <span class="hw-device__title mono">${title}</span>
        <button type="button" class="hw-close" data-remove-device="${id}" aria-label="Retirer ${title}">&times;</button>
      </div>

      <div class="dmm-lcd">
        <div class="dmm-lcd__row">
          <span class="dmm-lcd__mode mono" id="${id}-mode-tag">DC VOLT</span>
          <span class="dmm-lcd__unit mono" id="${id}-unit-tag">${defaultUnit}</span>
        </div>
        <div class="dmm-lcd__digits mono" id="${id}-display">0,000 ${defaultUnit}</div>
      </div>

      <!-- Cadran rotatif dessiné en SVG -->
      <div class="dmm-dial-wrap">
        <svg class="dmm-dial-svg" viewBox="0 0 132 76" aria-hidden="true">
          <defs>
            <radialGradient id="dmmKnob-${id}" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stop-color="#52525b" />
              <stop offset="70%" stop-color="#27272a" />
              <stop offset="100%" stop-color="#18181b" />
            </radialGradient>
          </defs>
          <!-- Repères autour du sélecteur -->
          <text x="18" y="25" font-family="monospace" font-size="10.5" font-weight="800" fill="#1c1917" data-dmm="${id}" data-mode="v" style="cursor:pointer">V⎓</text>
          <text x="66" y="13" text-anchor="middle" font-family="monospace" font-size="10.5" font-weight="800" fill="#1c1917" data-dmm="${id}" data-mode="a" style="cursor:pointer">A⎓</text>
          <text x="114" y="25" text-anchor="end" font-family="monospace" font-size="11" font-weight="800" fill="#1c1917" data-dmm="${id}" data-mode="ohm" style="cursor:pointer">&Omega;</text>
          <!-- Points d'index -->
          <circle cx="38" cy="30" r="2.2" fill="#451a03" />
          <circle cx="66" cy="20" r="2.2" fill="#451a03" />
          <circle cx="94" cy="30" r="2.2" fill="#451a03" />
          <!-- Anneau extérieur du bouton rotatif -->
          <circle cx="66" cy="46" r="23" fill="#18181b" stroke="#52525b" stroke-width="1.6" />
          <circle cx="66" cy="46" r="19" fill="url(#dmmKnob-${id})" />
          <!-- Crête rotative -->
          <g id="${id}-dial-rotor" style="transform-origin:66px 46px;transition:transform 180ms ease">
            <rect x="62.5" y="27" width="7" height="38" rx="3.5" fill="#3f3f46" stroke="#71717a" stroke-width="0.9" />
            <circle cx="66" cy="31" r="2.2" fill="#facc15" />
          </g>
        </svg>
      </div>

      <!-- Boutons de mode + choix explicite de l'unité -->
      <div class="dmm-modes">
        <button type="button" class="dmm-mode-btn mono ${defaultMode === "v" ? "is-selected" : ""}" data-dmm="${id}" data-mode="v">V</button>
        <button type="button" class="dmm-mode-btn mono ${defaultMode === "a" ? "is-selected" : ""}" data-dmm="${id}" data-mode="a">A</button>
        <button type="button" class="dmm-mode-btn mono ${defaultMode === "ohm" ? "is-selected" : ""}" data-dmm="${id}" data-mode="ohm">&Omega;</button>
      </div>
      <div class="dmm-units" id="${id}-units-bar"></div>

      <div class="dmm-jacks-panel">
        <div class="jack-wrap">
          <button type="button" class="jack jack--red" data-socket="${id}-pos" id="socket-${id}-pos" aria-label="Borne rouge ${title}"></button>
          <span class="jack-label mono">V/&Omega;/A</span>
        </div>
        <div class="jack-wrap">
          <button type="button" class="jack jack--black" data-socket="${id}-com" id="socket-${id}-com" aria-label="Borne COM ${title}"></button>
          <span class="jack-label mono">COM</span>
        </div>
      </div>
    </div>
  `;
}

export function syncSharedDmmUI(id, { mode, unit, text, warn, onSelectUnit }) {
  const modeTag = document.getElementById(`${id}-mode-tag`);
  const unitTag = document.getElementById(`${id}-unit-tag`);
  const disp = document.getElementById(`${id}-display`);
  const rotor = document.getElementById(`${id}-dial-rotor`);
  const unitsBar = document.getElementById(`${id}-units-bar`);

  if (modeTag) modeTag.textContent = mode === "v" ? "DC VOLT" : mode === "a" ? "DC AMP" : "OHMMÈTRE";
  if (unitTag) unitTag.textContent = unit;
  if (disp) {
    disp.textContent = text;
    disp.classList.toggle("is-warn", Boolean(warn));
  }
  if (rotor) {
    const angle = mode === "v" ? -56 : mode === "a" ? 0 : 56;
    rotor.style.transform = `rotate(${angle}deg)`;
  }

  document.querySelectorAll(`[data-dmm="${id}"][data-mode]`).forEach((b) => {
    if (b.tagName === "BUTTON") b.classList.toggle("is-selected", b.dataset.mode === mode);
  });

  if (unitsBar) {
    const choices = DMM_UNITS[mode] || ["V"];
    const sig = `${mode}:${unit}`;
    if (unitsBar.dataset.sig !== sig) {
      unitsBar.dataset.sig = sig;
      unitsBar.innerHTML = choices
        .map((u) => `<button type="button" class="dmm-unit-btn mono ${u === unit ? "is-selected" : ""}" data-dmm-unit="${u}">${u}</button>`)
        .join("");
      unitsBar.querySelectorAll("[data-dmm-unit]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          onSelectUnit?.(btn.dataset.dmmUnit);
        });
      });
    }
  }
}


// 5. Diagramme schématique IEC en temps réel sous la platine — Représente fidèlement ce que l'étudiant a monté + flux de courant animé
export function renderLiveSchematic(svgEl, statusEl, snapshot) {
  if (!svgEl) return;
  const {
    items = [],        // [{ kind, label, valueText, detail, currentA, voltageV, active, stateText, warning }]
    shortCircuit = false,
    summaryText = "",
  } = snapshot;

  if (statusEl) {
    statusEl.textContent = shortCircuit
      ? "COURT-CIRCUIT !"
      : summaryText || (items.length === 0 ? "En attente de composants" : `${items.length} élément${items.length > 1 ? "s" : ""} actif${items.length > 1 ? "s" : ""}`);
    statusEl.classList.toggle("is-fault", Boolean(shortCircuit));
  }

  const W = 476;
  const H = 164;

  const gridDefs = `
    <defs>
      <pattern id="dcSchGrid" width="16" height="16" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r="0.65" fill="#d6d0c4" opacity="0.65" />
      </pattern>
      <marker id="schArrow" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.8" markerHeight="5.8" orient="auto-start-reverse">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#0f6b5e" />
      </marker>
      <marker id="schArrowFault" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.8" markerHeight="5.8" orient="auto-start-reverse">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#dc2626" />
      </marker>
      <radialGradient id="schLampGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fde047" stop-opacity="0.85" />
        <stop offset="65%" stop-color="#f59e0b" stop-opacity="0.28" />
        <stop offset="100%" stop-color="#f59e0b" stop-opacity="0" />
      </radialGradient>
    </defs>
    <rect x="0" y="0" width="${W}" height="${H}" fill="#fbfaf6" />
    <rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="6" fill="url(#dcSchGrid)" stroke="#e2ddd2" stroke-width="1" />
  `;

  if (items.length === 0) {
    svgEl.innerHTML = `
      ${gridDefs}
      <g>
        <rect x="26" y="24" width="${W - 52}" height="${H - 48}" rx="8" fill="rgba(251,250,246,0.78)" stroke="#d4cfc3" stroke-width="1.2" stroke-dasharray="5 5" />
        <text x="${W / 2}" y="76" text-anchor="middle" font-family="ui-sans-serif, system-ui, sans-serif" font-size="12" font-weight="700" fill="#57534c">
          Schéma équivalent en direct
        </text>
        <text x="${W / 2}" y="96" text-anchor="middle" font-family="ui-monospace, monospace" font-size="10.2" fill="#868077">
          Posez et câblez vos composants pour visualiser le circuit et le courant
        </text>
      </g>
    `;
    return;
  }

  // Répartir intelligemment sur une vraie topologie rectangulaire IEC :
  // - Branche gauche verticale : Source (Alim DC / Pile 9V, ou Ohmmètre en mesure directe)
  // - Branche droite verticale : Charge principale (Lampe / Condensateur / Décade / dernière Résistance)
  // - Rail supérieur horizontal : Organes série (Interrupteur, Ampèremètre, Ligne NiCr, Résistances série)
  // - Branches parallèles à droite : Voltmètres, Ohmmètre, Oscilloscope CH1
  const order = { source: 0, battery: 0, switch: 1, ammeter: 2, line: 3, resistor: 4, decade: 4, capacitor: 5, lamp: 5, voltmeter: 6, ohmmeter: 6, scope: 6 };
  const sorted = [...items].sort((a, b) => (order[a.kind] ?? 5) - (order[b.kind] ?? 5));

  const sources = sorted.filter((it) => it.kind === "source" || it.kind === "battery");
  const probesAll = sorted.filter((it) => ["voltmeter", "ohmmeter", "scope"].includes(it.kind));
  const seriesPool = sorted.filter((it) => !["source", "battery", "voltmeter", "ohmmeter", "scope"].includes(it.kind));

  let leftItem = sources[0] || null;
  const extraSources = sources.slice(1);
  let probes = [...probesAll];

  // En mesure directe sans source DC, place l'ohmmètre sur la branche gauche
  if (!leftItem && probes.some((p) => p.kind === "ohmmeter")) {
    const idx = probes.findIndex((p) => p.kind === "ohmmeter");
    leftItem = probes.splice(idx, 1)[0];
  }

  // Sélectionner la charge principale pour la branche verticale droite
  let rightItem = null;
  if (seriesPool.length >= 1) {
    const loadIdx = [...seriesPool]
      .reverse()
      .findIndex((it) => ["lamp", "capacitor", "decade", "resistor"].includes(it.kind));
    if (loadIdx >= 0) {
      const realIdx = seriesPool.length - 1 - loadIdx;
      rightItem = seriesPool.splice(realIdx, 1)[0];
    }
  }
  const topItems = [...extraSources, ...seriesPool];

  const hasFlow = !shortCircuit && items.some((it) => Math.abs(it.currentA || 0) > 1e-5);
  const railColor = shortCircuit ? "#dc2626" : hasFlow ? "#0f6b5e" : "#44403c";
  const retColor = shortCircuit ? "#dc2626" : hasFlow ? "#1d4ed8" : "#57534c";

  const hasProbes = probes.length > 0;
  const probeSpan = hasProbes ? Math.min(148, probes.length * 68 + 18) : 0;
  const leftX = 74;
  const rightX = Math.max(246, W - 52 - probeSpan);
  const topY = 42;
  const botY = 132;
  const midY = (topY + botY) / 2;

  let out = gridDefs;

  // Fil principal rectangulaire + animation de courant si actif
  out += `
    <path d="M ${leftX} ${topY} L ${rightX} ${topY} L ${rightX} ${botY} L ${leftX} ${botY} Z"
          fill="none" stroke="${railColor}" stroke-width="${hasFlow || shortCircuit ? "2.1" : "1.8"}" stroke-linejoin="round" opacity="0.92" />
  `;
  if (hasFlow || shortCircuit) {
    out += `
      <path d="M ${leftX} ${topY} L ${rightX} ${topY} L ${rightX} ${botY} L ${leftX} ${botY} Z"
            fill="none" stroke="${shortCircuit ? "#fca5a5" : "#2dd4bf"}" stroke-width="1.35" class="sch-flow-line" opacity="0.88" />
    `;
  }

  // Retour masse 0V en bleu discret + symbole de terre IEC
  const gndX = Math.round((leftX + rightX) / 2);
  out += `
    <line x1="${leftX}" y1="${botY}" x2="${rightX}" y2="${botY}" stroke="${retColor}" stroke-width="2" />
    <circle cx="${gndX}" cy="${botY}" r="2.4" fill="${retColor}" />
    <line x1="${gndX}" y1="${botY}" x2="${gndX}" y2="${botY + 9}" stroke="#57534c" stroke-width="1.5" />
    <line x1="${gndX - 9}" y1="${botY + 9}" x2="${gndX + 9}" y2="${botY + 9}" stroke="#57534c" stroke-width="1.6" />
    <line x1="${gndX - 5.5}" y1="${botY + 13}" x2="${gndX + 5.5}" y2="${botY + 13}" stroke="#57534c" stroke-width="1.4" />
    <line x1="${gndX - 2.5}" y1="${botY + 17}" x2="${gndX + 2.5}" y2="${botY + 17}" stroke="#57534c" stroke-width="1.2" />
  `;

  // Flèches de sens conventionnel du courant I
  if (hasFlow || shortCircuit) {
    const mk = shortCircuit ? "url(#schArrowFault)" : "url(#schArrow)";
    const aCol = shortCircuit ? "#dc2626" : "#0f6b5e";
    if (topItems.length === 0) {
      const mx = (leftX + rightX) / 2;
      out += `<line x1="${mx - 10}" y1="${topY}" x2="${mx + 10}" y2="${topY}" stroke="${aCol}" stroke-width="2.1" marker-end="${mk}" />`;
      out += `<text x="${mx}" y="${topY - 9}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="8.5" font-weight="800" fill="${aCol}">I</text>`;
    }
    // Flèche retour sur le rail bas (à droite de la masse)
    const rmx = (gndX + rightX) / 2;
    if (rightX - gndX > 46) {
      out += `<line x1="${rmx + 8}" y1="${botY}" x2="${rmx - 8}" y2="${botY}" stroke="${aCol}" stroke-width="1.9" marker-end="${mk}" />`;
    }
  }

  // Helper de rendu d'un composant sur branche verticale (gauche ou droite)
  const drawVerticalSymbol = (it, x, y, side) => {
    const isLeft = side === "left";
    // Si des sondes parallèles (V / Ω / CH1) sont à droite, placer le texte de la charge à l'intérieur-gauche
    const placeTextLeft = isLeft || (!isLeft && hasProbes);
    const textAnchor = placeTextLeft ? "end" : "start";
    const tx = placeTextLeft ? x - 18 : x + 20;
    const active = Math.abs(it.currentA || 0) > 1e-5 || it.active;

    // Effacer la ligne verticale sous le symbole
    out += `<rect x="${x - 16}" y="${y - 22}" width="32" height="44" rx="4" fill="#fbfaf6" />`;

    if (it.kind === "battery") {
      // Symbole IEC pile (grande barre fine +, petite barre épaisse -)
      out += `
        <line x1="${x}" y1="${y - 22}" x2="${x}" y2="${y - 9}" stroke="${railColor}" stroke-width="1.8" />
        <line x1="${x - 13}" y1="${y - 9}" x2="${x + 13}" y2="${y - 9}" stroke="#181715" stroke-width="1.8" />
        <line x1="${x - 7}" y1="${y - 2}" x2="${x + 7}" y2="${y - 2}" stroke="#181715" stroke-width="3.4" />
        <line x1="${x - 13}" y1="${y + 5}" x2="${x + 13}" y2="${y + 5}" stroke="#181715" stroke-width="1.8" />
        <line x1="${x - 7}" y1="${y + 12}" x2="${x + 7}" y2="${y + 12}" stroke="#181715" stroke-width="3.4" />
        <line x1="${x}" y1="${y + 12}" x2="${x}" y2="${y + 22}" stroke="${retColor}" stroke-width="1.8" />
        <text x="${x + 12}" y="${y - 12}" font-family="monospace" font-size="9" font-weight="900" fill="#dc2626">+</text>
        <text x="${x + 12}" y="${y + 19}" font-family="monospace" font-size="9" font-weight="900" fill="#1d4ed8">−</text>
      `;
    } else if (it.kind === "source" || it.kind === "ohmmeter") {
      const sym = it.kind === "ohmmeter" ? "Ω" : "U";
      const fill = it.kind === "ohmmeter" ? "#e0f2fe" : "#ffffff";
      const stroke = it.kind === "ohmmeter" ? "#0369a1" : active ? "#0f6b5e" : "#44403c";
      out += `
        <line x1="${x}" y1="${y - 22}" x2="${x}" y2="${y - 14}" stroke="${railColor}" stroke-width="1.8" />
        <line x1="${x}" y1="${y + 14}" x2="${x}" y2="${y + 22}" stroke="${retColor}" stroke-width="1.8" />
        <circle cx="${x}" cy="${y}" r="14" fill="${fill}" stroke="${stroke}" stroke-width="1.9" />
        <text x="${x}" y="${y + 4}" text-anchor="middle" font-family="monospace" font-size="11" font-weight="800" fill="#181715">${sym}</text>
        ${it.kind === "source" ? `<text x="${x + 13}" y="${y - 11}" font-family="monospace" font-size="9" font-weight="900" fill="#dc2626">+</text><text x="${x + 13}" y="${y + 18}" font-family="monospace" font-size="9" font-weight="900" fill="#1d4ed8">−</text>` : ""}
      `;
    } else if (it.kind === "lamp") {
      const lit = (it.voltageV || 0) > 0.3;
      out += `
        <line x1="${x}" y1="${y - 22}" x2="${x}" y2="${y - 13}" stroke="${railColor}" stroke-width="1.8" />
        <line x1="${x}" y1="${y + 13}" x2="${x}" y2="${y + 22}" stroke="${retColor}" stroke-width="1.8" />
        ${lit ? `<circle cx="${x}" cy="${y}" r="22" fill="url(#schLampGlow)" />` : ""}
        <circle cx="${x}" cy="${y}" r="13" fill="${lit ? "#fef08a" : "#ffffff"}" stroke="${lit ? "#d97706" : "#44403c"}" stroke-width="1.8" />
        <line x1="${x - 8.5}" y1="${y - 8.5}" x2="${x + 8.5}" y2="${y + 8.5}" stroke="${lit ? "#b45309" : "#44403c"}" stroke-width="1.6" />
        <line x1="${x + 8.5}" y1="${y - 8.5}" x2="${x - 8.5}" y2="${y + 8.5}" stroke="${lit ? "#b45309" : "#44403c"}" stroke-width="1.6" />
      `;
    } else if (it.kind === "capacitor") {
      out += `
        <line x1="${x}" y1="${y - 22}" x2="${x}" y2="${y - 4.5}" stroke="${railColor}" stroke-width="1.8" />
        <line x1="${x}" y1="${y + 4.5}" x2="${x}" y2="${y + 22}" stroke="${retColor}" stroke-width="1.8" />
        <line x1="${x - 13}" y1="${y - 4.5}" x2="${x + 13}" y2="${y - 4.5}" stroke="#1d4ed8" stroke-width="2.5" />
        <line x1="${x - 13}" y1="${y + 4.5}" x2="${x + 13}" y2="${y + 4.5}" stroke="#1d4ed8" stroke-width="2.5" />
        <text x="${x - 14}" y="${y - 8}" font-family="monospace" font-size="8.5" font-weight="900" fill="#dc2626">+</text>
      `;
    } else {
      // Résistance / Décade verticale IEC 60617
      out += `
        <line x1="${x}" y1="${y - 22}" x2="${x}" y2="${y - 16}" stroke="${railColor}" stroke-width="1.8" />
        <line x1="${x}" y1="${y + 16}" x2="${x}" y2="${y + 22}" stroke="${retColor}" stroke-width="1.8" />
        <rect x="${x - 7.5}" y="${y - 16}" width="15" height="32" rx="1.8" fill="#fef3c7" stroke="#92400e" stroke-width="1.7" />
      `;
    }

    // Étiquettes nettes (sans chevauchement avec les sondes parallèles)
    out += `
      <text x="${tx}" y="${y - 8}" text-anchor="${textAnchor}" font-family="ui-sans-serif, system-ui, sans-serif" font-size="9.2" font-weight="700" fill="#181715">${it.label}</text>
      <text x="${tx}" y="${y + 4}" text-anchor="${textAnchor}" font-family="ui-monospace, monospace" font-size="8.8" font-weight="700" fill="${it.warning ? "#dc2626" : "#0f6b5e"}">${it.valueText || ""}</text>
    `;
    if (it.detail) {
      out += `<text x="${tx}" y="${y + 15}" text-anchor="${textAnchor}" font-family="ui-monospace, monospace" font-size="7.8" fill="#57534c">${it.detail}</text>`;
    }
  };

  if (leftItem) drawVerticalSymbol(leftItem, leftX, midY, "left");
  if (rightItem) drawVerticalSymbol(rightItem, rightX, midY, "right");

  // Composants série le long du rail supérieur horizontal
  const topCount = topItems.length;
  const topStep = topCount > 0 ? (rightX - leftX) / topCount : rightX - leftX;

  topItems.forEach((it, idx) => {
    const cx = leftX + topStep * (idx + 0.5);
    const cy = topY;
    const active = Math.abs(it.currentA || 0) > 1e-5 || it.active;

    out += `<rect x="${(cx - 22).toFixed(1)}" y="${cy - 14}" width="44" height="28" rx="4" fill="#fbfaf6" />`;

    if (it.kind === "switch") {
      const closed = it.active;
      out += `
        <line x1="${cx - 22}" y1="${cy}" x2="${cx - 14}" y2="${cy}" stroke="${railColor}" stroke-width="1.8" />
        <line x1="${cx + 14}" y1="${cy}" x2="${cx + 22}" y2="${cy}" stroke="${railColor}" stroke-width="1.8" />
        <circle cx="${cx - 14}" cy="${cy}" r="2.7" fill="#181715" />
        <circle cx="${cx + 14}" cy="${cy}" r="2.7" fill="#181715" />
        <line x1="${cx - 13}" y1="${cy}" x2="${cx + 12}" y2="${closed ? cy : cy - 11}" stroke="${closed ? "#0f6b5e" : "#b45309"}" stroke-width="2.4" stroke-linecap="round" />
      `;
    } else if (it.kind === "ammeter") {
      out += `
        <line x1="${cx - 22}" y1="${cy}" x2="${cx - 12}" y2="${cy}" stroke="${railColor}" stroke-width="1.8" />
        <line x1="${cx + 12}" y1="${cy}" x2="${cx + 22}" y2="${cy}" stroke="${railColor}" stroke-width="1.8" />
        <circle cx="${cx}" cy="${cy}" r="12" fill="#fef9c3" stroke="#854d0e" stroke-width="1.8" />
        <text x="${cx}" y="${cy + 3.8}" text-anchor="middle" font-family="monospace" font-size="10.5" font-weight="800" fill="#1c1917">A</text>
      `;
    } else if (it.kind === "capacitor") {
      out += `
        <line x1="${cx - 22}" y1="${cy}" x2="${cx - 4}" y2="${cy}" stroke="${railColor}" stroke-width="1.8" />
        <line x1="${cx + 4}" y1="${cy}" x2="${cx + 22}" y2="${cy}" stroke="${railColor}" stroke-width="1.8" />
        <line x1="${cx - 4}" y1="${cy - 11}" x2="${cx - 4}" y2="${cy + 11}" stroke="#1d4ed8" stroke-width="2.5" />
        <line x1="${cx + 4}" y1="${cy - 11}" x2="${cx + 4}" y2="${cy + 11}" stroke="#1d4ed8" stroke-width="2.5" />
      `;
    } else if (it.kind === "source" || it.kind === "battery") {
      out += `
        <circle cx="${cx}" cy="${cy}" r="12" fill="#ffffff" stroke="${active ? "#0f6b5e" : "#44403c"}" stroke-width="1.8" />
        <text x="${cx}" y="${cy + 3.5}" text-anchor="middle" font-family="monospace" font-size="9.5" font-weight="800" fill="#181715">${it.kind === "battery" ? "9V" : "DC"}</text>
      `;
    } else {
      // Résistance / Ligne NiCr horizontale IEC
      out += `
        <line x1="${cx - 22}" y1="${cy}" x2="${cx - 15}" y2="${cy}" stroke="${railColor}" stroke-width="1.8" />
        <line x1="${cx + 15}" y1="${cy}" x2="${cx + 22}" y2="${cy}" stroke="${railColor}" stroke-width="1.8" />
        <rect x="${cx - 15}" y="${cy - 6.5}" width="30" height="13" rx="1.8" fill="#fef3c7" stroke="#92400e" stroke-width="1.65" />
      `;
    }

    out += `
      <text x="${cx}" y="${cy - 16}" text-anchor="middle" font-family="ui-sans-serif, system-ui, sans-serif" font-size="8.8" font-weight="700" fill="#181715">${it.label}</text>
      <text x="${cx}" y="${cy + 22}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="8.4" font-weight="700" fill="${it.warning ? "#dc2626" : "#0f6b5e"}">${it.valueText || ""}</text>
    `;
    if (it.detail) {
      out += `<text x="${cx}" y="${cy + 32}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="7.5" fill="#57534c">${it.detail}</text>`;
    }

    // Flèche de courant entre composants série
    if ((hasFlow || shortCircuit) && idx < topCount - 1) {
      const mx = cx + topStep * 0.5;
      const mk = shortCircuit ? "url(#schArrowFault)" : "url(#schArrow)";
      const aCol = shortCircuit ? "#dc2626" : "#0f6b5e";
      out += `<line x1="${(mx - 6).toFixed(1)}" y1="${topY}" x2="${(mx + 6).toFixed(1)}" y2="${topY}" stroke="${aCol}" stroke-width="2" marker-end="${mk}" />`;
    }
  });

  // Branches parallèles à droite pour Voltmètres / Ohmmètre / Oscilloscope (avec nœuds de jonction •)
  if (hasProbes) {
    probes.forEach((pr, idx) => {
      const px = rightX + 52 + idx * 68;
      if (px > W - 28) return;
      const sym = pr.kind === "ohmmeter" ? "Ω" : pr.kind === "scope" ? "CH1" : "V";
      const pStroke = pr.warning ? "#dc2626" : "#0369a1";
      const pFill = pr.warning ? "#fee2e2" : "#e0f2fe";
      const tapFromX = idx === 0 ? rightX : rightX + 52 + (idx - 1) * 68;

      out += `
        <line x1="${tapFromX}" y1="${topY}" x2="${px}" y2="${topY}" stroke="${pStroke}" stroke-width="1.4" stroke-dasharray="4 3" />
        <line x1="${tapFromX}" y1="${botY}" x2="${px}" y2="${botY}" stroke="${pStroke}" stroke-width="1.4" stroke-dasharray="4 3" />
        <line x1="${px}" y1="${topY}" x2="${px}" y2="${midY - 13}" stroke="${pStroke}" stroke-width="1.4" />
        <line x1="${px}" y1="${midY + 13}" x2="${px}" y2="${botY}" stroke="${pStroke}" stroke-width="1.4" />
        <circle cx="${tapFromX}" cy="${topY}" r="2.7" fill="${railColor}" />
        <circle cx="${tapFromX}" cy="${botY}" r="2.7" fill="${retColor}" />
        <circle cx="${px}" cy="${midY}" r="13" fill="${pFill}" stroke="${pStroke}" stroke-width="1.7" />
        <text x="${px}" y="${midY + 3.5}" text-anchor="middle" font-family="monospace" font-size="${sym.length > 2 ? "8.2" : "10.5"}" font-weight="800" fill="${pr.warning ? "#b91c1c" : "#0c4a6e"}">${sym}</text>
        <text x="${px}" y="${topY - 8}" text-anchor="middle" font-family="ui-sans-serif, system-ui, sans-serif" font-size="8" font-weight="700" fill="#44403c">${pr.label}</text>
        <rect x="${px - 27}" y="${midY + 16}" width="54" height="15" rx="7.5" fill="#ffffff" stroke="${pStroke}" stroke-width="1" />
        <text x="${px}" y="${midY + 26.5}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="7.6" font-weight="700" fill="${pr.warning ? "#b91c1c" : "#181715"}">${pr.valueText || ""}</text>
      `;
    });
  }

  // Bandeau d'alerte court-circuit
  if (shortCircuit) {
    out += `
      <rect x="${W / 2 - 74}" y="${midY - 12}" width="148" height="24" rx="12" fill="#fee2e2" stroke="#dc2626" stroke-width="1.5" />
      <text x="${W / 2}" y="${midY + 3.5}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="9.2" font-weight="800" fill="#b91c1c">⚡ COURT-CIRCUIT</text>
    `;
  }

  svgEl.innerHTML = out;
}

export function mountLabThumbnails(svgMap, root = document) {
  if (!svgMap || !root) return;
  root.querySelectorAll("[data-asset-icon]").forEach((el) => {
    const key = el.getAttribute("data-asset-icon");
    if (key && svgMap[key]) {
      el.innerHTML = svgMap[key];
    }
  });
}


