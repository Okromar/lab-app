/**
 * shared/assets/erea/images.js — Illustrations vectorielles SVG (banc réel EREA
 * & symboles normalisés IEC 60617 / ISO 1219) pour Labos 01, 02 et 03.
 */

export const EREA_SVG_DEFS = `
  <defs>
    <marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#111827"/>
    </marker>
    <filter id="dropShadow" x="-15%" y="-15%" width="130%" height="135%">
      <feDropShadow dx="1.5" dy="2.5" stdDeviation="2.2" flood-color="#181715" flood-opacity="0.16"/>
    </filter>
    <filter id="lampGlow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="4"/>
    </filter>
  </defs>
`;

const ln = (x1, y1, x2, y2, st = "#111827", w = 1.6) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${st}" stroke-width="${w}" stroke-linecap="round"/>`;
const box = (x, on) =>
  `<rect x="${x}" y="30" width="50" height="50" fill="${on ? "#fef08a" : "#ffffff"}" stroke="#111827" stroke-width="2"/>`;
const arrowPath = (d) =>
  `<path d="${d}" stroke="#111827" stroke-width="1.8" fill="none" marker-end="url(#ar)"/>`;

export function buildDrawers(eng) {
  const renderCylSensors = (c) => {
    const linked = eng.comps.filter(
      (s) => (s.type === "v32s" || s.type === "sens") && (s.cyl || "").toUpperCase() === c.id.toUpperCase()
    );
    const s0 = linked.find((s) => Number(s.end) === 0);
    const s1 = linked.find((s) => Number(s.end) === 1);
    let out = "";
    if (s0) {
      const act = !!s0.pressed;
      out += `<g>
        <rect x="130" y="13" width="26" height="14" rx="4" fill="${act ? "#0f6b5e" : "#f3f0e8"}" stroke="${act ? "#0b4f45" : "#868077"}" stroke-width="1"/>
        <text x="143" y="23" text-anchor="middle" fill="${act ? "#ffffff" : "#1b1a17"}" font-size="8.5" font-family="monospace" font-weight="700">${s0.id}</text>
      </g>`;
    }
    if (s1) {
      const act = !!s1.pressed;
      out += `<g>
        <rect x="196" y="13" width="26" height="14" rx="4" fill="${act ? "#0f6b5e" : "#f3f0e8"}" stroke="${act ? "#0b4f45" : "#868077"}" stroke-width="1"/>
        <text x="209" y="23" text-anchor="middle" fill="${act ? "#ffffff" : "#1b1a17"}" font-size="8.5" font-family="monospace" font-weight="700">${s1.id}</text>
      </g>`;
    }
    return out;
  };

  const DR_IEC = {
    cyl: (c) => {
      const p = 34 + c.pos * 78;
      const spring = c.single
        ? `<path d="M${p + 6},45 l5,-7 6,14 6,-14 6,14 5,-7" stroke="#111827" stroke-width="1.5" fill="none"/>`
        : "";
      return `
        ${renderCylSensors(c)}
        ${ln(32, 14, 32, 32, "#111827", 1.8)}
        ${c.single ? "" : ln(118, 14, 118, 32, "#111827", 1.8)}
        <rect x="20" y="32" width="110" height="26" fill="#ffffff" stroke="#111827" stroke-width="2"/>
        ${spring}
        <line x1="${p}" y1="32" x2="${p}" y2="58" stroke="#111827" stroke-width="3"/>
        ${ln(p, 45, p + 102, 45, "#111827", 2.2)}
        <text class="comp-title" x="75" y="76" text-anchor="middle" font-size="11">${c.id} (${c.single ? "simple" : "double"} effet)</text>
      `;
    },
    src: () => `
      <rect x="34" y="10" width="84" height="52" rx="6" fill="#ffffff" stroke="#111827" stroke-width="1.6"/>
      <circle cx="76" cy="36" r="14" fill="${eng.power ? "#e0f2fe" : "#ffffff"}" stroke="#111827" stroke-width="1.8"/>
      <polygon points="76,25 69,41 83,41" fill="none" stroke="#111827" stroke-width="1.6"/>
      ${ln(76, 50, 76, 80, "#0284c7", 2.4)}
      <text x="76" y="71" text-anchor="middle" fill="#111827" font-size="8.5" font-weight="700">${eng.power ? "6 bar" : "0 bar"}</text>
    `,
    pneu_tee: (c) => `
      ${ln(12, 24, 76, 24, c.pPress ? "#0284c7" : "#111827", 2.6)}
      ${ln(44, 24, 44, 58, c.pPress ? "#0284c7" : "#111827", 2.6)}
      <circle cx="44" cy="24" r="5" fill="${c.pPress ? "#0ea5e9" : "#111827"}"/>
      <text x="44" y="12" text-anchor="middle" fill="#111827" font-size="9.5" font-weight="700">${c.id}</text>
    `,
    v32m: (c) => {
      const p = !!c.pressed;
      return `
        <text x="56" y="13" text-anchor="middle" fill="#111827" font-size="10.5" font-weight="700">${c.id} (3/2)</text>
        <rect x="20" y="20" width="36" height="32" fill="${p ? "#fef08a" : "#ffffff"}" stroke="#111827" stroke-width="1.8"/>
        <rect x="56" y="20" width="36" height="32" fill="${!p ? "#f8fafc" : "#ffffff"}" stroke="#111827" stroke-width="1.8"/>
        ${arrowPath("M30,48 L44,24")}
        <path d="M68,24 V36 M62,36 H74" stroke="#111827" stroke-width="1.6"/>
        ${arrowPath("M82,24 L82,48")}
        <path d="M92,36 l4,-5 4,10 4,-10 4,5" stroke="#111827" stroke-width="1.4" fill="none"/>
        <path d="M10,36 H20 M10,29 V43" stroke="#111827" stroke-width="1.8"/>
        ${ln(28, 76, 28, 52, "#0284c7", 2.2)}
        ${ln(84, 76, 84, 52, "#0284c7", 2.2)}
      `;
    },
    v32s: (c) => {
      const p = !!c.pressed;
      return `
        <text x="56" y="13" text-anchor="middle" fill="#111827" font-size="10.5" font-weight="700">${c.id} · ${c.cyl || "A"}${c.end ?? 0}</text>
        <rect x="20" y="20" width="36" height="32" fill="${p ? "#bbf7d0" : "#ffffff"}" stroke="#111827" stroke-width="1.8"/>
        <rect x="56" y="20" width="36" height="32" fill="${!p ? "#f8fafc" : "#ffffff"}" stroke="#111827" stroke-width="1.8"/>
        ${arrowPath("M30,48 L44,24")}
        <path d="M68,24 V36 M62,36 H74" stroke="#111827" stroke-width="1.6"/>
        ${arrowPath("M82,24 L82,48")}
        <path d="M92,36 l4,-5 4,10 4,-10 4,5" stroke="#111827" stroke-width="1.4" fill="none"/>
        <circle cx="${p ? 14 : 9}" cy="24" r="5" fill="${p ? "#0f6b5e" : "#ffffff"}" stroke="#111827" stroke-width="1.6"/>
        ${ln(p ? 16 : 12, 28, 20, 36, "#111827", 1.8)}
        ${ln(28, 76, 28, 52, "#0284c7", 2.2)}
        ${ln(84, 76, 84, 52, "#0284c7", 2.2)}
      `;
    },
    lamp: (c) => {
      const col = c.color || "#2fb344";
      const on = !!c.on;
      return `
        <rect x="6" y="4" width="108" height="58" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="1.4" stroke-dasharray="3,2"/>
        <text class="comp-title" x="60" y="17" text-anchor="middle" font-size="11">${c.id}</text>
        ${ln(16, 36, 42, 36, "#111827", 1.8)}
        ${ln(78, 36, 104, 36, "#111827", 1.8)}
        ${on ? `<circle cx="60" cy="36" r="22" fill="${col}" opacity="0.45" filter="url(#lampGlow)"/>` : ""}
        <circle cx="60" cy="36" r="18" fill="${on ? col : "#ffffff"}" stroke="#111827" stroke-width="2"/>
        <line x1="47.5" y1="23.5" x2="72.5" y2="48.5" stroke="#111827" stroke-width="1.8"/>
        <line x1="72.5" y1="23.5" x2="47.5" y2="48.5" stroke="#111827" stroke-width="1.8"/>
      `;
    },
    btn: (c) => {
      const p = !!c.pressed;
      const closed = c.no ? p : !p;
      return `
        <rect x="6" y="4" width="112" height="58" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="1.4" stroke-dasharray="3,2"/>
        <text class="comp-title" x="62" y="16" text-anchor="middle" font-size="11">${c.id} (${c.no ? "NO" : "NF"})</text>
        ${ln(16, 36, 44, 36, "#111827", 2)}
        ${ln(80, 36, 108, 36, "#111827", 2)}
        ${!c.no ? `<line x1="44" y1="36" x2="44" y2="28" stroke="#111827" stroke-width="1.8"/>` : ""}
        <line x1="44" y1="${closed ? 36 : 24}" x2="80" y2="36" stroke="${closed ? "#16a34a" : "#111827"}" stroke-width="2.2"/>
        <line x1="62" y1="18" x2="62" y2="30" stroke="#111827" stroke-width="1.4" stroke-dasharray="2,2"/>
        <path d="M55,21 V17 H69 V21" fill="none" stroke="#111827" stroke-width="1.6"/>
      `;
    },
    au: (c) => {
      const closed = !c.pressed;
      return `
        <rect x="10" y="12" width="112" height="142" rx="4" fill="#fffbeb" stroke="#d97706" stroke-width="1.6"/>
        <text class="comp-title" x="66" y="42" text-anchor="middle">${c.id} (NF)</text>
        ${ln(42, 22, 42, 85, "#111827", 2)}
        ${ln(90, 22, 90, 85, "#111827", 2)}
        <line x1="42" y1="85" x2="50" y2="85" stroke="#111827" stroke-width="2"/>
        <line x1="90" y1="${closed ? 85 : 102}" x2="48" y2="85" stroke="${closed ? "#16a34a" : "#dc2626"}" stroke-width="2.4"/>
        <line x1="66" y1="62" x2="66" y2="88" stroke="#111827" stroke-width="1.5" stroke-dasharray="3,2"/>
        <path d="M54,62 A12,10 0 0,1 78,62 Z" fill="#dc2626" stroke="#111827" stroke-width="1.5"/>
        <text x="66" y="138" text-anchor="middle" fill="#111827" font-size="10" font-weight="600">Symbole électrique</text>
      `;
    },
    motor: (c) => {
      const active = c.dir !== 0;
      return `
        <rect x="6" y="4" width="112" height="58" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="1.4" stroke-dasharray="3,2"/>
        <text class="comp-title" x="62" y="15" text-anchor="middle">${c.id}</text>
        ${ln(16, 38, 42, 38, "#111827", 2)}
        ${ln(82, 38, 108, 38, "#111827", 2)}
        <circle cx="62" cy="38" r="20" fill="${active ? "#fef08a" : "#ffffff"}" stroke="#111827" stroke-width="2"/>
        <text x="62" y="41" text-anchor="middle" fill="#111827" font-size="13" font-weight="700">M</text>
        <line x1="54" y1="46" x2="70" y2="46" stroke="#111827" stroke-width="1.5"/>
        <line x1="54" y1="49" x2="70" y2="49" stroke="#111827" stroke-width="1.2" stroke-dasharray="3,2"/>
      `;
    },
  };

  const DR = {
    panel_beige: (c) => {
      const w = c.w || 615;
      const h = c.h || 615;
      return `
        <rect x="0" y="0" width="${w}" height="${h}" rx="12" fill="#f6f7f4" stroke="#2b2d31" stroke-width="1.8" filter="url(#dropShadow)"/>
        <rect x="10" y="10" width="${w - 20}" height="${h - 20}" rx="8" fill="none" stroke="#e2dfd6" stroke-width="1" stroke-dasharray="4 4"/>
        <text x="${w - 18}" y="${h - 16}" text-anchor="end" fill="#868077" font-size="10" font-family="monospace" font-weight="700">PLATINE DE CÂBLAGE</text>
        <g transform="translate(${w / 2 - 150}, ${h + 6})">
          <path d="M 22,22 C 75,112 225,112 278,22" fill="none" stroke="#181715" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M 34,26 C 82,108 218,108 266,26" fill="none" stroke="#c81e1e" stroke-width="3.6" stroke-linecap="round"/>
          <g transform="translate(22,22) rotate(-28)">
            <rect x="-2" y="-17" width="4" height="9" fill="#94a3b8" stroke="#334155" stroke-width="0.9"/>
            <rect x="-4" y="-8" width="8" height="16" rx="1.5" fill="#1b1a17" stroke="#000" stroke-width="1"/>
          </g>
          <g transform="translate(34,26) rotate(-24)">
            <rect x="-2" y="-17" width="4" height="9" fill="#94a3b8" stroke="#334155" stroke-width="0.9"/>
            <rect x="-4" y="-8" width="8" height="16" rx="1.5" fill="#c81e1e" stroke="#7f1d1d" stroke-width="1"/>
          </g>
          <g transform="translate(266,26) rotate(24)">
            <rect x="-2" y="-17" width="4" height="9" fill="#94a3b8" stroke="#334155" stroke-width="0.9"/>
            <rect x="-4" y="-8" width="8" height="16" rx="1.5" fill="#c81e1e" stroke="#7f1d1d" stroke-width="1"/>
          </g>
          <g transform="translate(278,22) rotate(28)">
            <rect x="-2" y="-17" width="4" height="9" fill="#94a3b8" stroke="#334155" stroke-width="0.9"/>
            <rect x="-4" y="-8" width="8" height="16" rx="1.5" fill="#1b1a17" stroke="#000" stroke-width="1"/>
          </g>
          <text x="150" y="108" text-anchor="middle" fill="#57534c" font-size="9.5">Jeu de fiches bananes</text>
        </g>
      `;
    },

    psu_erea: () => {
      const on = eng.power && !eng.tripped;
      return `
        <rect x="2" y="2" width="160" height="266" rx="4" fill="#e3eaf2" stroke="#222222" stroke-width="1.6" filter="url(#dropShadow)"/>
        <rect x="26" y="14" width="54" height="18" fill="#68c766" stroke="#222222" stroke-width="1.2"/>
        <line x1="44" y1="14" x2="44" y2="32" stroke="#222222" stroke-width="1.2"/>
        <line x1="62" y1="14" x2="62" y2="32" stroke="#222222" stroke-width="1.2"/>
        <rect x="14" y="38" width="88" height="196" fill="#22354f" stroke="#111827" stroke-width="1.4"/>
        <text x="58" y="88" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="700" letter-spacing="0.5">EREA</text>
        <text x="58" y="108" text-anchor="middle" fill="#cbd5e1" font-size="9.5">24 V DC</text>
        <circle cx="58" cy="134" r="4.5" fill="${on ? "#4ade80" : "#475569"}" stroke="#0f172a" stroke-width="1"/>
        <text x="58" y="156" text-anchor="middle" fill="${on ? "#86efac" : "#94a3b8"}" font-size="8.5" font-family="monospace">${on ? "ON" : "OFF"}</text>
        <text x="130" y="142" text-anchor="middle" fill="#222222" font-size="10.5" transform="rotate(-90 130 142)">Alimentation</text>
        <rect x="26" y="240" width="54" height="18" fill="#68c766" stroke="#222222" stroke-width="1.2"/>
        <line x1="44" y1="240" x2="44" y2="258" stroke="#222222" stroke-width="1.2"/>
        <line x1="62" y1="240" x2="62" y2="258" stroke="#222222" stroke-width="1.2"/>
      `;
    },

    lamp: (c) => {
      const col = c.color || "#2fb344";
      const on = !!c.on;
      return `
        <text class="comp-title" x="60" y="13" text-anchor="middle">${c.id}</text>
        ${ln(16, 36, 36, 36, "#111827", 1.5)}
        ${ln(84, 36, 104, 36, "#111827", 1.5)}
        ${on ? `<circle cx="60" cy="36" r="29" fill="${col}" opacity="0.55" filter="url(#lampGlow)"/>` : ""}
        <circle cx="60" cy="36" r="23" fill="${col}" fill-opacity="${on ? "1" : "0.86"}" stroke="#111827" stroke-width="1.6"/>
        <line x1="50" y1="26" x2="70" y2="46" stroke="#111827" stroke-width="1.4"/>
        <line x1="70" y1="26" x2="50" y2="46" stroke="#111827" stroke-width="1.4"/>
        ${on ? `<circle cx="53" cy="29" r="4.5" fill="#ffffff" opacity="0.65"/>` : ""}
      `;
    },

    btn: (c) => {
      const col = c.color || "#2fb344";
      const sym = c.sym !== undefined ? c.sym : "";
      const p = !!c.pressed;
      return `
        <text class="comp-title" x="62" y="13" text-anchor="middle">${c.id}</text>
        <circle cx="62" cy="${p ? 37.5 : 36}" r="${p ? 21.5 : 23}" fill="${col}" stroke="#111827" stroke-width="1.6"/>
        ${sym === "I" ? `<line x1="62" y1="${p ? 28.5 : 27}" x2="62" y2="${p ? 46.5 : 45}" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>` : ""}
        ${sym === "O" ? `<circle cx="62" cy="${p ? 37.5 : 36}" r="7.5" fill="none" stroke="#ffffff" stroke-width="2.3"/>` : ""}
        ${c.latch ? `<text x="86" y="13" font-size="8.5" font-weight="700" fill="#b45309">verrou</text>` : ""}
      `;
    },

    au: (c) => {
      const p = !!c.pressed;
      return `
        ${ln(42, 22, 42, 42, "#111827", 1.5)}
        ${ln(90, 22, 90, 42, "#111827", 1.5)}
        <rect x="10" y="42" width="112" height="102" rx="4" fill="#f2b618" stroke="#111827" stroke-width="1.6" filter="url(#dropShadow)"/>
        <circle cx="66" cy="${p ? 94.5 : 93}" r="${p ? 33 : 35.5}" fill="#dc2626" stroke="#111827" stroke-width="1.6"/>
        <circle cx="66" cy="${p ? 94.5 : 93}" r="${p ? 19 : 20.5}" fill="#dc2626" stroke="#111827" stroke-width="1.1"/>
        ${p ? `<text x="66" y="97" text-anchor="middle" fill="#fef08a" font-size="8" font-weight="800">STOP</text>` : ""}
        <text x="66" y="159" text-anchor="middle" fill="#111827" font-size="10.5">Arrêt d'urgence</text>
      `;
    },

    motor: (c) => {
      const active = c.dir !== 0;
      return `
        <text class="comp-title" x="62" y="13" text-anchor="middle">${c.id}</text>
        ${ln(16, 38, 39, 38, "#111827", 1.5)}
        ${ln(85, 38, 108, 38, "#111827", 1.5)}
        <rect x="39" y="15" width="46" height="46" rx="3" fill="#e5e7eb" stroke="#111827" stroke-width="1.6"/>
        <circle cx="62" cy="38" r="16" fill="${active ? "#fef9c3" : "#ffffff"}" stroke="#111827" stroke-width="1.5"/>
        <g transform="rotate(${c.a || 0} 62 38)">
          <line x1="62" y1="23" x2="62" y2="28" stroke="${active ? "#dc2626" : "#94a3b8"}" stroke-width="2.2"/>
        </g>
        <text x="62" y="42.5" text-anchor="middle" fill="#111827" font-size="12.5" font-weight="700">M</text>
      `;
    },

    relay_erea: (c) => {
      const on = !!c.on;
      const sub = c.sub !== undefined ? c.sub : "";
      let contactsSvg = "";
      [248, 348, 448, 548].forEach((cx) => {
        const targetX = on ? cx + 15 : cx - 15;
        contactsSvg += `
          <line x1="${cx}" y1="34" x2="${cx}" y2="55" stroke="#111827" stroke-width="1.4"/>
          <line x1="${cx}" y1="55" x2="${targetX}" y2="94" stroke="${on ? "#d97706" : "#111827"}" stroke-width="1.7" stroke-linecap="round"/>
          <polyline points="${cx - 22},112 ${cx - 22},93 ${cx - 13},93" fill="none" stroke="#111827" stroke-width="1.4"/>
          <polyline points="${cx + 22},112 ${cx + 22},93 ${cx + 13},93" fill="none" stroke="#111827" stroke-width="1.4"/>
        `;
      });
      return `
        <rect x="-2" y="34" width="46" height="72" rx="8" fill="#ffffff" opacity="0.88"/>
        <text x="21" y="77" text-anchor="middle" fill="#111827" font-size="17" font-weight="600">${sub}</text>
        <rect x="52" y="6" width="76" height="128" rx="3" fill="#c5dcf5" stroke="#111827" stroke-width="1.5" filter="url(#dropShadow)"/>
        <rect x="61" y="16" width="11" height="10" fill="#6aa5e8" stroke="#111827" stroke-width="1"/>
        <rect x="76" y="16" width="11" height="10" fill="#6aa5e8" stroke="#111827" stroke-width="1"/>
        <rect x="91" y="16" width="11" height="10" fill="#6aa5e8" stroke="#111827" stroke-width="1"/>
        <rect x="106" y="16" width="11" height="10" fill="#6aa5e8" stroke="#111827" stroke-width="1"/>
        <rect x="64" y="42" width="52" height="58" fill="#ffffff" stroke="#111827" stroke-width="1.3"/>
        <text x="90" y="76" text-anchor="middle" fill="#111827" font-size="14.5" font-weight="700">${c.id}</text>
        <line x1="155" y1="34" x2="155" y2="61" stroke="#111827" stroke-width="1.5"/>
        <line x1="155" y1="85" x2="155" y2="112" stroke="#111827" stroke-width="1.5"/>
        <rect x="139" y="61" width="32" height="24" fill="${on ? "#fef08a" : "#ffffff"}" stroke="#111827" stroke-width="1.5"/>
        <text x="190" y="88" text-anchor="middle" fill="#111827" font-size="11.5" font-weight="600">${c.id}</text>
        <line x1="171" y1="73" x2="555" y2="73" stroke="#222222" stroke-width="1.3" stroke-dasharray="4,4"/>
        ${contactsSvg}
      `;
    },

    term_block: (c) => `
      <rect x="4" y="6" width="132" height="36" rx="5" fill="#e2e8f0" stroke="#111827" stroke-width="1.5"/>
      <line x1="20" y1="24" x2="119" y2="24" stroke="#111827" stroke-width="2.5"/>
      <text x="70" y="14" text-anchor="middle" fill="#334155" font-size="8.5" font-weight="700">${c.id}</text>
    `,

    pneu_tee: (c) => {
      const pr = !!c.pPress;
      return `
        <path d="M12,16 H76 V32 H52 V58 H36 V32 H12 Z" fill="${pr ? "#334155" : "#475569"}" stroke="#111827" stroke-width="1.6" stroke-linejoin="round" filter="url(#dropShadow)"/>
        <line x1="18" y1="24" x2="70" y2="24" stroke="${pr ? "#38bdf8" : "#94a3b8"}" stroke-width="4" stroke-linecap="round"/>
        <line x1="44" y1="24" x2="44" y2="52" stroke="${pr ? "#38bdf8" : "#94a3b8"}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="44" cy="24" r="4.5" fill="${pr ? "#7dd3fc" : "#cbd5e1"}" stroke="#0c4a6e" stroke-width="1"/>
        <text x="44" y="11" text-anchor="middle" fill="#1b1a17" font-size="9.5" font-weight="700">${c.id}</text>
      `;
    },

    pneu_manifold: (c) => {
      const pr = !!c.pPress;
      return `
        <rect x="4" y="6" width="136" height="38" rx="6" fill="${pr ? "#bae6fd" : "#e2e8f0"}" stroke="${pr ? "#0284c7" : "#475569"}" stroke-width="1.6"/>
        <line x1="22" y1="28" x2="124" y2="28" stroke="${pr ? "#0284c7" : "#64748b"}" stroke-width="3.2"/>
        <text x="72" y="16" text-anchor="middle" fill="#0c4a6e" font-size="8.5" font-weight="700">Nourrice ${c.id}</text>
      `;
    },

    src: () => {
      const a = eng.power ? -0.55 : -2.45;
      return `
        <rect x="2" y="2" width="148" height="60" rx="8" fill="#334155" stroke="#111827" stroke-width="1.7" filter="url(#dropShadow)"/>
        <circle cx="32" cy="32" r="18" fill="#ffffff" stroke="#111827" stroke-width="1.6"/>
        <path d="M18,36 A15,15 0 0,1 46,36" fill="none" stroke="#cbd5e1" stroke-width="2"/>
        <line x1="32" y1="32" x2="${(32 + 13 * Math.cos(a)).toFixed(1)}" y2="${(32 + 13 * Math.sin(a)).toFixed(1)}" stroke="#dc2626" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="32" cy="32" r="2.2" fill="#111827"/>
        <text x="98" y="27" text-anchor="middle" fill="#ffffff" font-size="10.5" font-weight="700">AIR COMPRIMÉ</text>
        <text x="98" y="42" text-anchor="middle" fill="${eng.power ? "#38bdf8" : "#94a3b8"}" font-size="9.5" font-family="monospace" font-weight="700">${eng.power ? "6.0 BAR · ON" : "0.0 BAR · OFF"}</text>
        <text x="98" y="54" text-anchor="middle" fill="#cbd5e1" font-size="7.5">Sortie unique (FRL)</text>
        <rect x="69" y="62" width="14" height="8" rx="1.5" fill="#94a3b8" stroke="#111827" stroke-width="1.1"/>
        ${ln(76, 70, 76, 80, eng.power ? "#0284c7" : "#64748b", 3.4)}
      `;
    },

    cyl: (c) => {
      const p = 26 + c.pos * 92;
      const spring = c.single
        ? `<path d="M${p + 10},46 l5,-8 6,16 6,-16 6,16 5,-8" stroke="#475569" stroke-width="1.6" fill="none"/>`
        : "";
      return `
        ${renderCylSensors(c)}
        ${ln(32, 14, 32, 32, c.pPlusOn ? "#0284c7" : "#64748b", 3)}
        ${c.single ? "" : ln(118, 14, 118, 32, c.pMinusOn ? "#0284c7" : "#64748b", 3)}
        <rect x="28" y="24" width="8" height="9" rx="1" fill="#94a3b8" stroke="#111827" stroke-width="1"/>
        ${c.single ? "" : `<rect x="114" y="24" width="8" height="9" rx="1" fill="#94a3b8" stroke="#111827" stroke-width="1"/>`}
        <rect x="20" y="32" width="110" height="28" fill="#cfd8e3" stroke="#111827" stroke-width="1.6"/>
        ${c.pPlusOn ? `<rect x="21" y="33" width="${Math.max(2, p - 21).toFixed(1)}" height="26" fill="#38bdf8" opacity="0.32"/>` : ""}
        ${!c.single && c.pMinusOn ? `<rect x="${(p + 8).toFixed(1)}" y="33" width="${Math.max(2, 129 - (p + 8)).toFixed(1)}" height="26" fill="#38bdf8" opacity="0.32"/>` : ""}
        <rect x="20" y="33" width="110" height="7" fill="#ffffff" opacity="0.45"/>
        ${spring}
        <rect x="${p.toFixed(1)}" y="34" width="8" height="24" fill="#334155" stroke="#111827" stroke-width="1"/>
        <rect x="14" y="28" width="10" height="36" rx="1.5" fill="#1e293b"/>
        <rect x="126" y="28" width="10" height="36" rx="1.5" fill="#1e293b"/>
        <rect x="${(p + 8).toFixed(1)}" y="42" width="98" height="8" fill="#d5dbe3" stroke="#111827" stroke-width="1.4"/>
        <rect x="${(p + 106).toFixed(1)}" y="39" width="9" height="14" rx="2" fill="#64748b" stroke="#111827" stroke-width="1.2"/>
        <text x="75" y="79" text-anchor="middle" fill="#111827" font-size="11" font-weight="700">Vérin ${c.id} · ${c.single ? "SE" : "DE"} (${Math.round(c.pos * 100)}%)</text>
      `;
    },

    v52: (c) => {
      const e = c.type === "v52e";
      const a = c.s === 1;
      const conf = !!c.conflict;
      let s = `
        <text x="95" y="12" text-anchor="middle" fill="${conf ? "#b45309" : "#111827"}" font-size="11" font-weight="700">${c.id}${conf ? " ⚠ CONFLIT" : ""}</text>
        ${ln(65, 14, 65, 30, "#0284c7", 3)}
        ${ln(125, 14, 125, 30, "#0284c7", 3)}
        ${ln(95, 94, 95, 80, "#0284c7", 3)}
        <polygon points="56,80 64,80 60,87" fill="#cbd5e1" stroke="#475569" stroke-width="1"/>
        <polygon points="126,80 134,80 130,87" fill="#cbd5e1" stroke="#475569" stroke-width="1"/>
        <text x="53" y="88" font-size="7.5" fill="#64748b">5</text>
        <text x="136" y="88" font-size="7.5" fill="#64748b">3</text>
        ${box(45, a)}${box(95, !a)}
        ${arrowPath("M70,78 L62,34")}${arrowPath("M86,34 L88,78")}
        ${arrowPath("M120,78 L128,34")}${arrowPath("M106,34 L104,78")}
      `;
      if (e) {
        const k = c.act || [];
        s += `
          <rect x="24" y="30" width="21" height="50" fill="${k[0] ? "#fde047" : "#cbd5e1"}" stroke="#111827" stroke-width="1.6"/>
          <line x1="24" y1="68" x2="45" y2="42" stroke="#111827" stroke-width="1.2"/>
          <rect x="145" y="30" width="21" height="50" fill="${k[1] ? "#fde047" : "#cbd5e1"}" stroke="#111827" stroke-width="1.6"/>
          <line x1="145" y1="68" x2="166" y2="42" stroke="#111827" stroke-width="1.2"/>
          ${ln(16, 38, 24, 38, "#111827", 2)}${ln(16, 72, 24, 72, "#111827", 2)}
          ${ln(174, 38, 166, 38, "#111827", 2)}${ln(174, 72, 166, 72, "#111827", 2)}
        `;
      } else {
        s += ln(14, 55, 45, 55, c.p14On ? "#0ea5e9" : "#64748b", 3) + ln(176, 55, 145, 55, c.p12On ? "#0ea5e9" : "#64748b", 3);
      }
      return s;
    },

    v32e: (c) => `
      <text x="85" y="12" text-anchor="middle" fill="#111827" font-size="11" font-weight="700">${c.id}</text>
      ${ln(60, 14, 60, 30, "#0284c7", 3)}
      ${ln(60, 94, 60, 80, "#0284c7", 3)}
      ${box(35, c.on)}${box(85, !c.on)}
      ${arrowPath("M60,78 L60,34")}
      <path d="M110,34 V56 M100,56 H120" stroke="#111827" stroke-width="2"/>
      <path d="M135,55 l4,-6 6,12 6,-12 4,6" stroke="#111827" stroke-width="1.6" fill="none"/>
      <rect x="18" y="30" width="17" height="50" fill="${c.on ? "#fde047" : "#cbd5e1"}" stroke="#111827" stroke-width="1.6"/>
      ${ln(12, 38, 18, 38, "#111827", 2)}${ln(12, 72, 18, 72, "#111827", 2)}
    `,

    sens: (c) => {
      const p = !!c.pressed;
      const t = c.type;
      const isGalet = t !== "v32m";
      const endTag = `${c.cyl || "A"}${Number(c.end) === 1 ? "1" : "0"}`;
      const bodyFill = p ? "#a7f3d0" : isGalet ? "#f59f00" : "#e2e8f0";
      const bodyStroke = p ? "#0f6b5e" : "#111827";
      let s = `
        <rect x="8" y="25" width="96" height="31" rx="5" fill="${bodyFill}" stroke="${bodyStroke}" stroke-width="${p ? "2.1" : "1.6"}" filter="url(#dropShadow)"/>
        <text x="56" y="40" text-anchor="middle" fill="#111827" font-size="10.5" font-weight="700">${c.id}${isGalet ? ` (${endTag})` : ""}</text>
        <text x="56" y="51.5" text-anchor="middle" fill="${p ? "#0f6b5e" : "#334155"}" font-size="7.8" font-family="monospace" font-weight="700">${t === "sens" ? (p ? "NO FERMÉ" : "NF FERMÉ") : p ? "P → A ACTIF" : "P → A (repos)"}</text>
      `;
      if (isGalet) {
        s += `<line x1="24" y1="25" x2="${p ? 20 : 10}" y2="${p ? 15 : 8}" stroke="#1e293b" stroke-width="2.6" stroke-linecap="round"/>
              <circle cx="${p ? 20 : 10}" cy="${p ? 15 : 8}" r="5.5" fill="${p ? "#0f6b5e" : "#ffffff"}" stroke="#111827" stroke-width="1.6"/>
              ${c.latch ? `<text x="98" y="18" text-anchor="end" font-size="8" font-weight="700" fill="#b45309">verrou</text>` : ""}`;
      } else {
        s += `<rect x="44" y="${p ? 14 : 7}" width="24" height="15" rx="3" fill="#dc2626" stroke="#111827" stroke-width="1.6"/>
              ${c.latch ? `<text x="98" y="18" text-anchor="end" font-size="8" font-weight="700" fill="#b45309">verrou</text>` : ""}`;
      }
      const xs = t === "sens" ? [20, 56, 92] : [28, 84];
      return s + xs.map((x) => ln(x, 76, x, 56, t === "sens" ? "#111827" : "#0284c7", 2.4)).join("");
    },

    pneu_and: (c) => `
      ${ln(60, 14, 60, 26, c.on ? "#0284c7" : "#64748b", 3)}
      ${ln(20, 68, 20, 52, "#0284c7", 3)}
      ${ln(100, 68, 100, 52, "#0284c7", 3)}
      <rect x="14" y="26" width="92" height="30" rx="5" fill="${c.on ? "#bae6fd" : "#f8fafc"}" stroke="${c.on ? "#0284c7" : "#0369a1"}" stroke-width="1.8"/>
      <text x="60" y="45" text-anchor="middle" fill="#0c4a6e" font-size="11.5" font-weight="800">${c.id} · ET (&amp;)</text>
    `,

    pneu_or: (c) => `
      ${ln(60, 14, 60, 26, c.on ? "#0284c7" : "#64748b", 3)}
      ${ln(20, 68, 20, 52, "#0284c7", 3)}
      ${ln(100, 68, 100, 52, "#0284c7", 3)}
      <rect x="14" y="26" width="92" height="30" rx="5" fill="${c.on ? "#bae6fd" : "#f8fafc"}" stroke="${c.on ? "#0284c7" : "#0369a1"}" stroke-width="1.8"/>
      <text x="60" y="45" text-anchor="middle" fill="#0c4a6e" font-size="11.5" font-weight="800">${c.id} · OU (≥1)</text>
    `,
  };
  DR.v52e = DR.v52;
  DR.v32s = DR.v32m = DR.sens;

  return { DR, DR_IEC };
}


export function createEreaImages({ allowedKeys = [], basePath = "./assets/images" } = {}) {
  const files = Object.fromEntries(allowedKeys.map((k) => [k, `${basePath}/${k}.svg`]));
  return {
    files,
    iconPath: (key) => files[key] || `${basePath}/${key}.svg`,
    buildDrawers,
  };
}
