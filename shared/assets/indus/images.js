/**
 * shared/assets/indus/images.js — Dessins vectoriels haute fidélité de la platine
 * vide à goulottes et de l'appareillage industriel (Hager, Schneider LC1D, KT1, F1,
 * boutons, LEDs, borniers, moteur triphasé) pour Labos 07, 08 et 09.
 */

import { DUCTS } from "./connectors.js";

export const INDUS_SVG_DEFS = `
  <defs>
    <filter id="lampGlow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="4"/>
    </filter>
  </defs>
`;

export function drawStaticPanelBackdrop(showMotor) {
  const { panelX, panelY, panelW, panelH, topY, midY, botY, leftX, rightX, boxX, boxY, boxW, boxH } = DUCTS;

  // Peignes de goulottes horizontales & verticales (fidèles à la platine industrielle de la photo)
  const hComb = (x1, x2, cy) => {
    let s = `<rect x="${x1}" y="${cy - 13}" width="${x2 - x1}" height="26" rx="2" fill="#d8d4cb" stroke="#868077" stroke-width="1.1"/>
             <rect x="${x1 + 2}" y="${cy - 8}" width="${x2 - x1 - 4}" height="16" fill="#c7c2b7"/>`;
    for (let x = x1 + 10; x < x2 - 8; x += 14) {
      s += `<rect x="${x}" y="${cy - 13}" width="6" height="5" fill="#ece9e1" stroke="#999286" stroke-width="0.6"/>
            <rect x="${x}" y="${cy + 8}" width="6" height="5" fill="#ece9e1" stroke="#999286" stroke-width="0.6"/>`;
    }
    return s;
  };
  const vComb = (cx, y1, y2) => {
    let s = `<rect x="${cx - 13}" y="${y1}" width="26" height="${y2 - y1}" rx="2" fill="#d8d4cb" stroke="#868077" stroke-width="1.1"/>
             <rect x="${cx - 8}" y="${y1 + 2}" width="16" height="${y2 - y1 - 4}" fill="#c7c2b7"/>`;
    for (let y = y1 + 16; y < y2 - 14; y += 14) {
      s += `<rect x="${cx - 13}" y="${y}" width="5" height="6" fill="#ece9e1" stroke="#999286" stroke-width="0.6"/>
            <rect x="${cx + 8}" y="${y}" width="5" height="6" fill="#ece9e1" stroke="#999286" stroke-width="0.6"/>`;
    }
    return s;
  };

  const dinRail = (y, label) => {
    let slots = "";
    for (let x = 408; x < 1072; x += 34) {
      slots += `<rect x="${x}" y="${y - 4}" width="18" height="8" rx="4" fill="#d6d1c6" stroke="#8c877c" stroke-width="0.8"/>`;
    }
    return `
      <g>
        <rect x="394" y="${y - 13}" width="692" height="26" rx="2" fill="#e4e2dc" stroke="#868077" stroke-width="1.2"/>
        <rect x="394" y="${y - 9}" width="692" height="18" fill="#f1efe9" stroke="#a6a197" stroke-width="0.8"/>
        ${slots}
        <text x="1082" y="${y - 17}" text-anchor="end" fill="#868077" font-size="8.5" font-family="monospace" font-weight="700">${label}</text>
      </g>
    `;
  };

  // Gaine verte multi-conducteurs reliant le bornier X22 (platine) au Boîtier Poste 2 (sous la platine, sans croiser X21)
  const greenCable = `
    <path d="M 168,${boxY + boxH} L 168,698 Q 168,714 184,714 L 948,714 Q 964,714 964,698 L 964,638" fill="none" stroke="#166534" stroke-width="10" stroke-linecap="round" opacity="0.9"/>
    <path d="M 168,${boxY + boxH} L 168,698 Q 168,714 184,714 L 948,714 Q 964,714 964,698 L 964,638" fill="none" stroke="#22c55e" stroke-width="4.8" stroke-linecap="round" opacity="0.55"/>
    <rect x="572" y="705" width="184" height="18" rx="9" fill="#eaf4f2" stroke="#bfe0da" stroke-width="1"/>
    <text x="664" y="717" text-anchor="middle" fill="#0f6b5e" font-size="8.5" font-family="monospace" font-weight="700">GAINE VERTE · POSTE 2 ↔ X22</text>
  `;

  // Câble d'alimentation secteur / 24V arrivant sous X21 (gauche)
  const supplyCable = `
    <path d="M 488,638 L 488,676 Q 488,692 470,692 L 368,692" fill="none" stroke="#64748b" stroke-width="7.5" stroke-linecap="round"/>
    <path d="M 442,638 L 442,652" stroke="#92400e" stroke-width="2.4"/>
    <path d="M 511,638 L 511,652" stroke="#2563eb" stroke-width="2.4"/>
    <path d="M 534,638 L 534,652" stroke="#16a34a" stroke-width="2.4" stroke-dasharray="3 2"/>
    <text x="364" y="695" text-anchor="end" fill="#57534c" font-size="8" font-family="monospace" font-weight="700">ALIM (L/N/PE)</text>
  `;

  return `
    <!-- Boîtier de commande déporté IP65 (Poste 2) -->
    <g>
      <rect x="${boxX + 3}" y="${boxY + 4}" width="${boxW}" height="${boxH}" rx="14" fill="rgba(24,23,21,0.09)"/>
      <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="14" fill="#d9dde2" stroke="#475569" stroke-width="1.8"/>
      <rect x="${boxX + 6}" y="${boxY + 6}" width="${boxW - 12}" height="${boxH - 12}" rx="10" fill="#eef0f3" stroke="#94a3b8" stroke-width="1.1"/>
      <rect x="${boxX + 13}" y="${boxY + 13}" width="${boxW - 26}" height="${boxH - 26}" rx="7" fill="#f9fafb" stroke="#cbd5e1" stroke-width="1"/>
      <!-- 4 vis de couvercle aux angles -->
      ${[
        [boxX + 12, boxY + 12],
        [boxX + boxW - 12, boxY + 12],
        [boxX + 12, boxY + boxH - 12],
        [boxX + boxW - 12, boxY + boxH - 12],
      ]
        .map(
          ([vx, vy]) =>
            `<circle cx="${vx}" cy="${vy}" r="4.8" fill="#cbd5e1" stroke="#64748b" stroke-width="1"/>
             <line x1="${vx - 2.5}" y1="${vy}" x2="${vx + 2.5}" y2="${vy}" stroke="#475569" stroke-width="1"/>`
        )
        .join("")}
      <!-- Entête étiquette gravée Poste 2 -->
      <rect x="${boxX + 24}" y="${boxY + 16}" width="${boxW - 48}" height="22" rx="4" fill="#e5e7eb" stroke="#cbd5e1" stroke-width="0.9"/>
      <text x="${boxX + 32}" y="${boxY + 30.5}" fill="#1b1a17" font-size="9.5" font-family="monospace" font-weight="800">POSTE 2 · COMMANDE</text>
      <text x="${boxX + boxW - 32}" y="${boxY + 30.5}" text-anchor="end" fill="#0f6b5e" font-size="8.5" font-family="monospace" font-weight="700">IP65 · X22</text>
      <!-- Rail DIN interne miniature sous X22 -->
      <rect x="${boxX + 16}" y="${boxY + 334}" width="${boxW - 32}" height="16" rx="2" fill="#e2e8f0" stroke="#94a3b8" stroke-width="0.9"/>
      <!-- Presse-étoupe M20 en bas du boîtier -->
      <rect x="${boxX + boxW / 2 - 16}" y="${boxY + boxH - 5}" width="32" height="9" rx="2" fill="#94a3b8" stroke="#334155" stroke-width="1.1"/>
      <rect x="${boxX + boxW / 2 - 12}" y="${boxY + boxH + 4}" width="24" height="9" rx="2.5" fill="#cbd5e1" stroke="#334155" stroke-width="1.1"/>
      <line x1="${boxX + boxW / 2 - 5}" y1="${boxY + boxH + 4}" x2="${boxX + boxW / 2 - 5}" y2="${boxY + boxH + 13}" stroke="#64748b" stroke-width="0.9"/>
      <line x1="${boxX + boxW / 2 + 5}" y1="${boxY + boxH + 4}" x2="${boxX + boxW / 2 + 5}" y2="${boxY + boxH + 13}" stroke="#64748b" stroke-width="0.9"/>
    </g>

    ${showMotor ? "" : `
      <rect x="${boxX}" y="460" width="${boxW}" height="156" rx="10" fill="rgba(252,251,248,0.65)" stroke="#d6d1c6" stroke-width="1.2" stroke-dasharray="5 4"/>
      <text x="${boxX + boxW / 2}" y="532" text-anchor="middle" fill="#868077" font-size="10" font-family="monospace" font-weight="700">ZONE LIBRE / APPAREILLAGE</text>
      <text x="${boxX + boxW / 2}" y="550" text-anchor="middle" fill="#a8a296" font-size="9">Glissez boutons, voyants ou accessoires</text>
    `}

    <!-- Platine industrielle principale -->
    <g>
      <rect x="${panelX + 3}" y="${panelY + 4}" width="${panelW}" height="${panelH}" rx="12" fill="rgba(24,23,21,0.08)"/>
      <rect x="${panelX}" y="${panelY}" width="${panelW}" height="${panelH}" rx="12" fill="#f6f4ee" stroke="#2b2d31" stroke-width="1.8"/>
      <text x="${panelX + 18}" y="${panelY + 17}" fill="#57534c" font-size="9.5" font-family="monospace" font-weight="700">PLATINE INDUSTRIELLE · RAILS DIN &amp; GOULOTTES À PEIGNES</text>
      <text x="${panelX + panelW - 18}" y="${panelY + 17}" text-anchor="end" fill="#868077" font-size="8.5" font-family="monospace">CÂBLAGE 1 mm²</text>

      <!-- Goulottes à peignes (Haut, Milieu, Bas, Gauche, Droite) -->
      ${vComb(leftX, topY - 13, botY + 13)}
      ${vComb(rightX, topY - 13, botY + 13)}
      ${hComb(leftX - 13, rightX + 13, topY)}
      ${hComb(leftX - 13, rightX + 13, midY)}
      ${hComb(leftX - 13, rightX + 13, botY)}

      <!-- 3 Rails DIN horizontaux -->
      ${dinRail(178, "RAIL DIN 1 · PROTECTION")}
      ${dinRail(390, "RAIL DIN 2 · CONTACTEURS &amp; TEMPO")}
      ${dinRail(602, "RAIL DIN 3 · BORNIERS X21 / X23 / X22")}
    </g>

    ${greenCable}
    ${supplyCable}
  `;
}

export function buildIndusDrawers(eng) {
  const screwCage = (cx, cy, r = 5.4) => `
    <rect x="${cx - 7.5}" y="${cy - 7.5}" width="15" height="15" rx="2.2" fill="#dce1e7" stroke="#64748b" stroke-width="0.9"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#c9b47a" stroke="#715c2b" stroke-width="0.9"/>
    <line x1="${cx - 3.2}" y1="${cy}" x2="${cx + 3.2}" y2="${cy}" stroke="#52411c" stroke-width="1.1"/>
    <line x1="${cx}" y1="${cy - 3.2}" x2="${cx}" y2="${cy + 3.2}" stroke="#52411c" stroke-width="1.1"/>
  `;

  return {
    /* Différentiel Hager vectorisé (boîtier blanc modulaire, bouton Test bleu, manette 3D) */
    diff: (c) => {
      const cl = !!c.closed;
      return `
        <rect x="4" y="9" width="108" height="106" rx="5" fill="rgba(24,23,21,0.1)"/>
        <rect x="2" y="7" width="108" height="106" rx="5" fill="#f5f6f8" stroke="#334155" stroke-width="1.5"/>
        <!-- Rainures de séparation de modules -->
        <line x1="56" y1="7" x2="56" y2="113" stroke="#d5dbe3" stroke-width="1"/>
        <!-- Bande supérieure + cages à vis -->
        <rect x="2" y="7" width="108" height="22" rx="4" fill="#e8ecf1" stroke="#94a3b8" stroke-width="0.9"/>
        ${screwCage(32, 16, 4.4)}
        ${screwCage(80, 16, 4.4)}
        <!-- Bande inférieure + cages à vis -->
        <rect x="2" y="91" width="108" height="22" rx="4" fill="#e8ecf1" stroke="#94a3b8" stroke-width="0.9"/>
        ${screwCage(32, 104, 4.4)}
        ${screwCage(80, 104, 4.4)}
        <!-- Façade Hager blanche -->
        <rect x="6" y="29" width="100" height="62" rx="2" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.9"/>
        <!-- Logo Hager bleu + repère -->
        <text x="12" y="39" fill="#1d4ed8" font-size="8.5" font-weight="900" letter-spacing="-0.2">hager</text>
        <text x="100" y="39" text-anchor="end" fill="#1b1a17" font-size="8.5" font-family="monospace" font-weight="800">${c.id}</text>
        <text x="12" y="48.5" fill="#64748b" font-size="6.8" font-family="monospace">CDA 240F · 30mA</text>
        <!-- Bouton TEST rond bleu + voyant état mécanique -->
        <rect x="13" y="54" width="18" height="18" rx="4" fill="#e2e8f0" stroke="#64748b" stroke-width="0.9"/>
        <circle cx="22" cy="63" r="6" fill="#2563eb" stroke="#1e3a8a" stroke-width="1"/>
        <text x="22" y="65.5" text-anchor="middle" fill="#ffffff" font-size="7" font-weight="800">T</text>
        <rect x="13" y="76" width="18" height="8" rx="1.5" fill="${cl ? "#dcfce7" : "#fee2e2"}" stroke="#94a3b8" stroke-width="0.8"/>
        <rect x="15" y="78" width="14" height="4" rx="1" fill="${cl ? "#16a34a" : "#dc2626"}"/>
        <!-- Niche & manette basculante 3D -->
        <rect x="38" y="52" width="60" height="33" rx="4" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1"/>
        <rect x="43" y="56" width="50" height="25" rx="2.5" fill="#cbd5e1"/>
        ${
          cl
            ? `<rect x="45" y="56" width="46" height="12" rx="2.5" fill="#1e293b" stroke="#0f172a" stroke-width="1"/>
               <rect x="45" y="56" width="46" height="3.5" rx="1.5" fill="#475569"/>
               <rect x="47" y="71" width="42" height="7" rx="1.5" fill="#16a34a"/>
               <text x="68" y="77" text-anchor="middle" fill="#ffffff" font-size="6.5" font-weight="800">I · ON</text>`
            : `<rect x="47" y="58" width="42" height="7" rx="1.5" fill="#dc2626"/>
               <text x="68" y="64" text-anchor="middle" fill="#ffffff" font-size="6.5" font-weight="800">O · OFF</text>
               <rect x="45" y="68" width="46" height="12" rx="2.5" fill="#1e293b" stroke="#0f172a" stroke-width="1"/>
               <rect x="45" y="76.5" width="46" height="3.5" rx="1.5" fill="#475569"/>`
        }
      `;
    },

    /* Disjoncteur Magnétothermique Hager MWN 206A / C6 vectorisé */
    mcb: (c) => {
      const cl = !!c.closed;
      return `
        <rect x="4" y="9" width="80" height="106" rx="5" fill="rgba(24,23,21,0.1)"/>
        <rect x="2" y="7" width="80" height="106" rx="5" fill="#f5f6f8" stroke="#334155" stroke-width="1.5"/>
        <line x1="42" y1="7" x2="42" y2="113" stroke="#d5dbe3" stroke-width="1"/>
        <rect x="2" y="7" width="80" height="22" rx="4" fill="#e8ecf1" stroke="#94a3b8" stroke-width="0.9"/>
        ${screwCage(24, 16, 4.2)}
        ${screwCage(60, 16, 4.2)}
        <rect x="2" y="91" width="80" height="22" rx="4" fill="#e8ecf1" stroke="#94a3b8" stroke-width="0.9"/>
        ${screwCage(24, 104, 4.2)}
        ${screwCage(60, 104, 4.2)}
        <rect x="6" y="29" width="72" height="62" rx="2" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.9"/>
        <text x="11" y="39" fill="#1d4ed8" font-size="8" font-weight="900">hager</text>
        <text x="73" y="39" text-anchor="end" fill="#1b1a17" font-size="8.5" font-family="monospace" font-weight="800">${c.id}</text>
        <rect x="11" y="42.5" width="24" height="10" rx="2" fill="#dbeafe" stroke="#93c5fd" stroke-width="0.7"/>
        <text x="23" y="50" text-anchor="middle" fill="#1e40af" font-size="7.2" font-family="monospace" font-weight="800">C6</text>
        <text x="73" y="49.5" text-anchor="end" fill="#64748b" font-size="6.4" font-family="monospace">MWN 206</text>
        <!-- Niche & manette jumelée 2P -->
        <rect x="13" y="56" width="58" height="30" rx="3.5" fill="#e2e8f0" stroke="#94a3b8" stroke-width="0.9"/>
        ${
          cl
            ? `<rect x="17" y="59" width="50" height="11" rx="2.5" fill="#1e293b" stroke="#0f172a" stroke-width="1"/>
               <rect x="17" y="59" width="50" height="3" rx="1" fill="#475569"/>
               <rect x="20" y="73" width="44" height="8" rx="1.5" fill="#16a34a"/>
               <text x="42" y="79.5" text-anchor="middle" fill="#ffffff" font-size="6.5" font-weight="800">I · ON</text>`
            : `<rect x="20" y="59" width="44" height="8" rx="1.5" fill="#dc2626"/>
               <text x="42" y="65.5" text-anchor="middle" fill="#ffffff" font-size="6.5" font-weight="800">O · OFF</text>
               <rect x="17" y="70" width="50" height="11" rx="2.5" fill="#1e293b" stroke="#0f172a" stroke-width="1"/>
               <rect x="17" y="78" width="50" height="3" rx="1" fill="#475569"/>`
        }
      `;
    },

    /* Contacteur Schneider Electric TeSys LC1D vectorisé (façade sculptée grise/blanche + bande verte + plongeur mobile) */
    contactor: (c) => {
      const on = !!c.on;
      const xs = [18, 50, 82, 114];
      const topCages = xs.map((x) => screwCage(x, 16, 4.3)).join("");
      const botCages = xs.map((x) => screwCage(x, 110, 4.3)).join("");
      const fins = [34, 66, 98]
        .map(
          (x) =>
            `<rect x="${x - 1.5}" y="7" width="3" height="20" fill="#cbd5e1" stroke="#64748b" stroke-width="0.6"/>
             <rect x="${x - 1.5}" y="99" width="3" height="20" fill="#cbd5e1" stroke="#64748b" stroke-width="0.6"/>`
        )
        .join("");
      return `
        <rect x="4" y="9" width="128" height="112" rx="6" fill="rgba(24,23,21,0.11)"/>
        <!-- Corps principal TeSys gris industriel clair -->
        <rect x="2" y="7" width="128" height="112" rx="5" fill="#e6eaef" stroke="#334155" stroke-width="1.5"/>
        <!-- Épaulements latéraux moulés -->
        <rect x="2" y="28" width="7" height="70" fill="#cbd5e1" stroke="#64748b" stroke-width="0.7"/>
        <rect x="123" y="28" width="7" height="70" fill="#cbd5e1" stroke="#64748b" stroke-width="0.7"/>
        <!-- Cages à vis supérieures et inférieures + ailettes isolantes -->
        <rect x="4" y="8" width="124" height="20" rx="3" fill="#d5dce4"/>
        <rect x="4" y="98" width="124" height="20" rx="3" fill="#d5dce4"/>
        ${topCages}
        ${botCages}
        ${fins}
        <!-- Plastron central Schneider Electric TeSys D -->
        <rect x="10" y="28" width="112" height="70" rx="3" fill="#f8fafc" stroke="#64748b" stroke-width="1"/>
        <!-- Bandeau vert Schneider Electric -->
        <rect x="10" y="28" width="112" height="13" rx="2" fill="#16a34a"/>
        <text x="16" y="37.5" fill="#ffffff" font-size="7.5" font-weight="800" letter-spacing="0.2">TeSys · LC1D</text>
        <rect x="86" y="30" width="32" height="9" rx="2" fill="#ffffff"/>
        <text x="102" y="37" text-anchor="middle" fill="#1b1a17" font-size="7.5" font-family="monospace" font-weight="900">${c.id}</text>
        <!-- Capot porte-étiquette & fenêtre plongeur électromagnétique -->
        <rect x="16" y="46" width="44" height="32" rx="3" fill="#eef2f6" stroke="#94a3b8" stroke-width="0.9"/>
        <text x="38" y="57" text-anchor="middle" fill="#475569" font-size="6.8" font-family="monospace" font-weight="700">BOBINE</text>
        <text x="38" y="67" text-anchor="middle" fill="#1b1a17" font-size="7.2" font-family="monospace" font-weight="800">24V / 230V</text>
        <text x="38" y="75" text-anchor="middle" fill="${on ? "#0f6b5e" : "#94a3b8"}" font-size="6.5" font-family="monospace" font-weight="800">${on ? "● ACTIF" : "○ REPOS"}</text>
        <!-- Plongeur mécanique mobile central (s'enfonce quand excité) -->
        <rect x="66" y="46" width="50" height="32" rx="3" fill="#334155" stroke="#1e293b" stroke-width="1"/>
        <rect x="${on ? 72 : 70}" y="${on ? 52 : 49}" width="${on ? 38 : 42}" height="${on ? 20 : 25}" rx="2.5" fill="${on ? "#10b981" : "#e2e8f0"}" stroke="#0f172a" stroke-width="1"/>
        <line x1="76" y1="62" x2="106" y2="62" stroke="${on ? "#064e3b" : "#64748b"}" stroke-width="1.4"/>
        <text x="91" y="${on ? 60 : 58.5}" text-anchor="middle" fill="${on ? "#ffffff" : "#334155"}" font-size="6.8" font-family="monospace" font-weight="900">${on ? "COLLÉ" : "OUVERT"}</text>
        <!-- Légende gravée des contacts auxiliaires -->
        <rect x="16" y="82" width="100" height="12" rx="2" fill="#eef1f5" stroke="#cbd5e1" stroke-width="0.7"/>
        <text x="66" y="90.5" text-anchor="middle" fill="#475569" font-size="6.8" font-family="monospace" font-weight="700">13-14 NO · 21-22 NF · 33-34 NO</text>
      `;
    },

    /* Bloc temporisé ON-DELAY Telemecanique LA2 DT0 vectorisé avec cadran rotatif gradué + aiguille */
    timer: (c) => {
      const on = !!c.on;
      const done = !!c.timedOut;
      const pct = c.delay > 0 ? Math.min(1, (c.elapsed || 0) / c.delay) : 0;
      // Angle du potentiomètre rotatif selon c.delay (0.5s -> -135°, 10s -> +135°)
      const dialDeg = -135 + ((c.delay - 0.5) / 9.5) * 270;
      const cx = 58;
      const cy = 62;
      const rDial = 20;
      const ticks = Array.from({ length: 9 }, (_, i) => {
        const ang = ((-135 + i * 33.75 - 90) * Math.PI) / 180;
        const x1 = cx + Math.cos(ang) * (rDial - 2);
        const y1 = cy + Math.sin(ang) * (rDial - 2);
        const x2 = cx + Math.cos(ang) * (rDial + 2.5);
        const y2 = cy + Math.sin(ang) * (rDial + 2.5);
        return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#475569" stroke-width="1"/>`;
      }).join("");
      const circ = 2 * Math.PI * (rDial + 3.5);
      const dashOff = circ * (1 - pct);

      return `
        <rect x="4" y="9" width="112" height="112" rx="6" fill="rgba(24,23,21,0.11)"/>
        <rect x="2" y="7" width="112" height="112" rx="5" fill="#e8ebef" stroke="#334155" stroke-width="1.5"/>
        <rect x="4" y="8" width="108" height="20" rx="3" fill="#d5dce4"/>
        <rect x="4" y="98" width="108" height="20" rx="3" fill="#d5dce4"/>
        ${[22, 58, 94].map((x) => screwCage(x, 16, 4.2) + screwCage(x, 110, 4.2)).join("")}
        <!-- Plastron LA2 DT0 blanc + bandeau rouge Travail ON-DELAY -->
        <rect x="8" y="28" width="100" height="70" rx="3" fill="#ffffff" stroke="#64748b" stroke-width="1"/>
        <rect x="8" y="28" width="100" height="13" rx="2" fill="${done ? "#0f6b5e" : "#dc2626"}"/>
        <text x="14" y="37" fill="#ffffff" font-size="7.2" font-weight="800">LA2 DT0 · ON</text>
        <rect x="78" y="30" width="26" height="9" rx="2" fill="#ffffff"/>
        <text x="91" y="37" text-anchor="middle" fill="#1b1a17" font-size="7.2" font-family="monospace" font-weight="900">${c.id}</text>
        <!-- Anneau de progression temps réel autour du cadran -->
        <circle cx="${cx}" cy="${cy}" r="${rDial + 3.5}" fill="none" stroke="#e2e8f0" stroke-width="3"/>
        <circle cx="${cx}" cy="${cy}" r="${rDial + 3.5}" fill="none" stroke="${done ? "#0f6b5e" : on ? "#f59e0b" : "transparent"}" stroke-width="3"
          stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOff.toFixed(1)}" transform="rotate(-90 ${cx} ${cy})" stroke-linecap="round"/>
        <!-- Cadran gradué + molette rotative fendue -->
        ${ticks}
        <circle cx="${cx}" cy="${cy}" r="${rDial - 4.5}" fill="#f1f5f9" stroke="#334155" stroke-width="1.3"/>
        <g transform="rotate(${dialDeg.toFixed(1)} ${cx} ${cy})">
          <rect x="${cx - 2.2}" y="${cy - 12}" width="4.4" height="24" rx="1.5" fill="#cbd5e1" stroke="#475569" stroke-width="0.9"/>
          <polygon points="${cx},${cy - 14.5} ${cx - 3.5},${cy - 8.5} ${cx + 3.5},${cy - 8.5}" fill="#dc2626"/>
        </g>
        <!-- Boutons - / + discrets sur les côtés + affichage numérique en bas -->
        <g class="comp-action-btn" data-action="timer-minus" data-comp="${c.id}">
          <rect x="11" y="54" width="18" height="17" rx="4" fill="#f3f0e8" stroke="#94a3b8" stroke-width="1"/>
          <text x="20" y="66" text-anchor="middle" fill="#1b1a17" font-size="11" font-weight="800">−</text>
        </g>
        <g class="comp-action-btn" data-action="timer-plus" data-comp="${c.id}">
          <rect x="87" y="54" width="18" height="17" rx="4" fill="#f3f0e8" stroke="#94a3b8" stroke-width="1"/>
          <text x="96" y="66" text-anchor="middle" fill="#1b1a17" font-size="11" font-weight="800">+</text>
        </g>
        <text x="${cx}" y="94" text-anchor="middle" fill="${done ? "#0f6b5e" : "#1b1a17"}" font-size="8" font-family="monospace" font-weight="800">${(c.elapsed || 0).toFixed(1)}s / ${c.delay.toFixed(1)}s</text>
      `;
    },

    /* Relais Thermique Schneider TeSys LRD vectorisé (capot transparent, molette ampères, bouton RESET bleu, TEST rouge) */
    thermal: (c) => {
      const tr = !!c.tripped;
      return `
        <rect x="4" y="8" width="112" height="98" rx="5" fill="rgba(24,23,21,0.11)"/>
        <!-- Broches cuivre de raccordement supérieures (visuel réaliste LRD) -->
        ${[28, 58, 88].map((x) => `<rect x="${x - 3}" y="1" width="6" height="8" rx="1" fill="#d97706" stroke="#78350f" stroke-width="0.9"/>`).join("")}
        <rect x="2" y="7" width="112" height="98" rx="5" fill="#e5e9ee" stroke="#334155" stroke-width="1.5"/>
        <!-- Cages à vis inférieures 95-96-97-98 -->
        <rect x="4" y="86" width="108" height="18" rx="3" fill="#d5dce4"/>
        ${[20, 46, 72, 98].map((x) => screwCage(x, 96, 3.8)).join("")}
        <!-- Plastron LRD clair + bandeau supérieur -->
        <rect x="7" y="12" width="102" height="74" rx="3" fill="${tr ? "#fef2f2" : "#ffffff"}" stroke="${tr ? "#dc2626" : "#64748b"}" stroke-width="1.1"/>
        <rect x="7" y="12" width="102" height="13" rx="2" fill="#334155"/>
        <text x="13" y="21.2" fill="#ffffff" font-size="7.2" font-weight="800">LRD · THERMIQUE</text>
        <rect x="82" y="14" width="23" height="9" rx="2" fill="#ffffff"/>
        <text x="93.5" y="21" text-anchor="middle" fill="#1b1a17" font-size="7.2" font-family="monospace" font-weight="900">${c.id}</text>
        <!-- Cadran réglage courant (A) à gauche -->
        <circle cx="29" cy="48" r="14" fill="#f1f5f9" stroke="#64748b" stroke-width="1.1"/>
        <circle cx="29" cy="48" r="9.5" fill="#e2e8f0" stroke="#475569" stroke-width="1"/>
        <line x1="29" y1="48" x2="35" y2="41" stroke="#dc2626" stroke-width="2" stroke-linecap="round"/>
        <text x="29" y="69" text-anchor="middle" fill="#64748b" font-size="6.5" font-family="monospace" font-weight="700">2.5–4 A</text>
        <!-- Bouton interactif TEST (rouge) / RESET (bleu) + voyant drapeau -->
        <rect x="50" y="30" width="53" height="11" rx="2" fill="${tr ? "#fee2e2" : "#dcfce7"}" stroke="${tr ? "#dc2626" : "#16a34a"}" stroke-width="0.8"/>
        <text x="76.5" y="38" text-anchor="middle" fill="${tr ? "#b91c1c" : "#15803d"}" font-size="6.8" font-family="monospace" font-weight="800">${tr ? "DÉFAUT 97-98" : "OK · 95-96"}</text>
        <g class="comp-action-btn" data-action="thermal-toggle" data-comp="${c.id}">
          <rect x="50" y="45" width="53" height="22" rx="4" fill="${tr ? "#2563eb" : "#dc2626"}" stroke="#1b1a17" stroke-width="1.1"/>
          <rect x="52" y="47" width="49" height="4" rx="1.5" fill="#ffffff" opacity="0.22"/>
          <text x="76.5" y="59.5" text-anchor="middle" fill="#ffffff" font-size="7.5" font-weight="800">${tr ? "RESET" : "TEST STOP"}</text>
        </g>
        <text x="76.5" y="79" text-anchor="middle" fill="#64748b" font-size="6.5" font-family="monospace">95-96 NF · 97-98 NO</text>
      `;
    },

    // Bornier X21 (alimentation 1..5)
    tb_x21: (c) => {
      const cols = ["#b8bec7", "#b8bec7", "#b8bec7", "#3b82f6", "#84cc16"];
      const slices = cols
        .map(
          (fill, i) => `
          <g>
            <rect x="${9 + i * 23}" y="8" width="20" height="58" rx="2" fill="${fill}" stroke="#334155" stroke-width="1"/>
            <rect x="${12 + i * 23}" y="22" width="14" height="12" rx="1.5" fill="#334155" opacity="0.32"/>
            <rect x="${12 + i * 23}" y="38" width="14" height="12" rx="1.5" fill="#ffffff" stroke="#64748b" stroke-width="0.7"/>
            <text x="${19 + i * 23}" y="47" text-anchor="middle" fill="#1b1a17" font-size="7.5" font-family="monospace" font-weight="800">${i + 1}</text>
            ${i === 4 ? `<line x1="${10 + i * 23}" y1="53" x2="${28 + i * 23}" y2="62" stroke="#facc15" stroke-width="3.2"/>` : ""}
          </g>`
        )
        .join("");
      return `
        <!-- Butées d'arrêt gauche & droite -->
        <rect x="0" y="16" width="9" height="44" rx="2" fill="#475569" stroke="#1b1a17" stroke-width="1.1"/>
        <rect x="122" y="16" width="8" height="44" rx="2" fill="#475569" stroke="#1b1a17" stroke-width="1.1"/>
        ${slices}
        <rect x="18" y="64" width="94" height="12" rx="3" fill="#f3f0e8" stroke="#cfc9bc" stroke-width="0.8"/>
        <text x="65" y="72.5" text-anchor="middle" fill="#1b1a17" font-size="7.2" font-family="monospace" font-weight="800">${c.id} · 1:L · 4:N · 5:PE</text>
      `;
    },

    /* Bornier X23 puissance vectorisé */
    tb_x23: (c) => {
      const slices = Array.from({ length: 6 }, (_, i) => {
        const fill = i === 5 ? "#84cc16" : i === 4 ? "#3b82f6" : "#b8bec7";
        return `
          <rect x="${9 + i * 23}" y="8" width="20" height="58" rx="2" fill="${fill}" stroke="#334155" stroke-width="1"/>
          <rect x="${12 + i * 23}" y="22" width="14" height="12" rx="1.5" fill="#334155" opacity="0.32"/>
          <rect x="${12 + i * 23}" y="38" width="14" height="12" rx="1.5" fill="#ffffff" stroke="#64748b" stroke-width="0.7"/>
          <text x="${19 + i * 23}" y="47" text-anchor="middle" fill="#1b1a17" font-size="7.5" font-family="monospace" font-weight="800">${i + 1}</text>
        `;
      }).join("");
      return `
        <rect x="0" y="16" width="9" height="44" rx="2" fill="#475569" stroke="#1b1a17" stroke-width="1.1"/>
        <rect x="145" y="16" width="8" height="44" rx="2" fill="#475569" stroke="#1b1a17" stroke-width="1.1"/>
        ${slices}
        <rect x="30" y="64" width="94" height="12" rx="3" fill="#f3f0e8" stroke="#cfc9bc" stroke-width="0.8"/>
        <text x="77" y="72.5" text-anchor="middle" fill="#1b1a17" font-size="7.2" font-family="monospace" font-weight="800">${c.id} · PUISSANCE</text>
      `;
    },

    // Bornier X22 (10 bornes à leviers)
    tb_x22: (c) => {
      const slices = Array.from({ length: 10 }, (_, i) => `
        <rect x="${7 + i * 21.5}" y="8" width="19" height="58" rx="2" fill="#bcc3cc" stroke="#334155" stroke-width="0.95"/>
        <rect x="${11.5 + i * 21.5}" y="24" width="10" height="9" rx="1.5" fill="#f97316" stroke="#9a3412" stroke-width="0.7"/>
        <rect x="${10 + i * 21.5}" y="38" width="13" height="12" rx="1.2" fill="#ffffff" stroke="#64748b" stroke-width="0.65"/>
        <text x="${16.5 + i * 21.5}" y="46.5" text-anchor="middle" fill="#1b1a17" font-size="6.8" font-family="monospace" font-weight="800">${i + 1}</text>
      `).join("");
      return `
        <rect x="0" y="16" width="7" height="44" rx="2" fill="#475569" stroke="#1b1a17" stroke-width="1.1"/>
        <rect x="221" y="16" width="7" height="44" rx="2" fill="#475569" stroke="#1b1a17" stroke-width="1.1"/>
        ${slices}
        <rect x="44" y="64" width="140" height="12" rx="3" fill="#eaf4f2" stroke="#bfe0da" stroke-width="0.8"/>
        <text x="114" y="72.5" text-anchor="middle" fill="#0f6b5e" font-size="7.2" font-family="monospace" font-weight="800">${c.id} · POSTE 2 (1..10)</text>
      `;
    },

    /* Bornier interne X22 dans le boîtier Poste 2 */
    p2_x22: () => {
      const slices = Array.from({ length: 10 }, (_, i) => `
        <rect x="${6 + i * 23.5}" y="6" width="21" height="48" rx="2" fill="#bcc3cc" stroke="#334155" stroke-width="0.95"/>
        <rect x="${11 + i * 23.5}" y="21" width="11" height="8" rx="1.5" fill="#f97316" stroke="#9a3412" stroke-width="0.7"/>
        <rect x="${9.5 + i * 23.5}" y="33" width="14" height="11" rx="1.2" fill="#ffffff" stroke="#64748b" stroke-width="0.65"/>
        <text x="${16.5 + i * 23.5}" y="41" text-anchor="middle" fill="#1b1a17" font-size="6.8" font-family="monospace" font-weight="800">${i + 1}</text>
      `).join("");
      return `
        <rect x="0" y="13" width="6" height="36" rx="1.5" fill="#475569" stroke="#1b1a17" stroke-width="1"/>
        <rect x="239" y="13" width="6" height="36" rx="1.5" fill="#475569" stroke="#1b1a17" stroke-width="1"/>
        ${slices}
        <rect x="34" y="51" width="176" height="12" rx="3" fill="#eaf4f2" stroke="#bfe0da" stroke-width="0.8"/>
        <text x="122" y="59.5" text-anchor="middle" fill="#0f6b5e" font-size="7" font-family="monospace" font-weight="800">BORNIER X22 ↔ TABLEAU</text>
      `;
    },

    /* Bouton poussoir industriel Harmony XB4 (collerette chromée + tête bombée + bornes laiton) */
    btn: (c) => {
      const p = !!c.pressed;
      const cy = p ? 35.2 : 34;
      return `
        <text x="48" y="10.5" text-anchor="middle" fill="#1b1a17" font-size="10" font-family="monospace" font-weight="800">${c.id}${c.latch ? " 🔒" : ""}</text>
        <!-- Bloc contact arrière + pattes laiton -->
        <rect x="20" y="25" width="56" height="18" rx="3" fill="#e2e8f0" stroke="#64748b" stroke-width="1"/>
        <line x1="14" y1="34" x2="25" y2="34" stroke="#b45309" stroke-width="2.2"/>
        <line x1="71" y1="34" x2="82" y2="34" stroke="#b45309" stroke-width="2.2"/>
        <!-- Collerette métallique chromée -->
        <circle cx="48" cy="34" r="21" fill="#cbd5e1" stroke="#334155" stroke-width="1.4"/>
        <circle cx="48" cy="34" r="18" fill="#475569"/>
        <!-- Tête poussoir bombée -->
        <circle cx="48" cy="${cy}" r="${p ? 15 : 16.5}" fill="${c.color}" stroke="#1b1a17" stroke-width="1.2"/>
        <path d="M 37,${cy - 5} A 13,13 0 0,1 59,${cy - 5}" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.32"/>
        ${c.sym === "I" ? `<line x1="48" y1="${cy - 6.5}" x2="48" y2="${cy + 6.5}" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>` : ""}
        ${c.sym === "O" ? `<circle cx="48" cy="${cy}" r="6" fill="none" stroke="#ffffff" stroke-width="2.3"/>` : ""}
      `;
    },

    /* Arrêt d'urgence coup de poing vectorisé (collerette jaune + tête champignon rouge) */
    au: (c) => {
      const p = !!c.pressed;
      const cy = p ? 35 : 34;
      return `
        <text x="48" y="10.5" text-anchor="middle" fill="#1b1a17" font-size="9.5" font-family="monospace" font-weight="800">${c.id}</text>
        <line x1="14" y1="34" x2="26" y2="34" stroke="#b45309" stroke-width="2.2"/>
        <line x1="70" y1="34" x2="82" y2="34" stroke="#b45309" stroke-width="2.2"/>
        <rect x="24" y="15" width="48" height="38" rx="6" fill="#facc15" stroke="#854d0e" stroke-width="1.4"/>
        <circle cx="48" cy="34" r="16.5" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>
        <circle cx="48" cy="${cy}" r="${p ? 12.5 : 14}" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.3"/>
        <path d="M 39,${cy - 4} A 10,10 0 0,1 57,${cy - 4}" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.35"/>
        ${p ? `<text x="48" y="36.8" text-anchor="middle" fill="#fef08a" font-size="6.2" font-weight="900">STOP</text>` : ""}
      `;
    },

    /* Voyant LED industriel à lentille Fresnel striée + collerette chromée */
    lamp: (c) => {
      const on = !!c.on;
      return `
        <text x="48" y="10.5" text-anchor="middle" fill="#1b1a17" font-size="10" font-family="monospace" font-weight="800">${c.id}</text>
        <rect x="20" y="25" width="56" height="18" rx="3" fill="#e2e8f0" stroke="#64748b" stroke-width="1"/>
        <line x1="14" y1="34" x2="25" y2="34" stroke="#b45309" stroke-width="2.2"/>
        <line x1="71" y1="34" x2="82" y2="34" stroke="#b45309" stroke-width="2.2"/>
        ${on ? `<circle cx="48" cy="34" r="25" fill="${c.color}" opacity="0.35" filter="url(#lampGlow)"/>` : ""}
        <circle cx="48" cy="34" r="20" fill="#cbd5e1" stroke="#334155" stroke-width="1.4"/>
        <circle cx="48" cy="34" r="16.5" fill="${c.color}" fill-opacity="${on ? "1" : "0.28"}" stroke="#1b1a17" stroke-width="1.2"/>
        <!-- Anneaux concentriques de lentille Fresnel -->
        <circle cx="48" cy="34" r="11.5" fill="none" stroke="#ffffff" stroke-width="1" opacity="${on ? "0.6" : "0.35"}"/>
        <circle cx="48" cy="34" r="6" fill="${on ? "#ffffff" : "none"}" fill-opacity="${on ? "0.48" : "0"}" stroke="#ffffff" stroke-width="1" opacity="0.65"/>
        <path d="M 39,28 A 11,11 0 0,1 55,25" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
      `;
    },

    /* Moteur Asynchrone Triphasé TEFC vectorisé + Ampèremètre de courant d'appel en direct */
    motor3: (c) => {
      const run = c.dir !== 0;
      const isFault = c.mode && c.mode.includes("DÉFAUT");
      const modeCol = isFault ? "#dc2626" : run ? "#0f6b5e" : "#57534c";
      const curA = Number(c.currentA || 0);
      const peakA = Number(c.peakA || 0);
      const barPct = Math.min(100, (curA / 45) * 100);
      const barCol = curA > 22 ? "#dc2626" : curA > 10 ? "#d97706" : "#0f6b5e";
      const fins = [61, 67, 73, 79, 85, 91, 97, 103, 109]
        .map((y) => `<line x1="42" y1="${y}" x2="122" y2="${y}" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>`)
        .join("");
      return `
        <rect x="4" y="4" width="262" height="172" rx="12" fill="rgba(24,23,21,0.08)"/>
        <rect x="2" y="2" width="262" height="172" rx="12" fill="#fbfaf7" stroke="#2b2d31" stroke-width="1.6"/>
        <rect x="10" y="10" width="246" height="23" rx="5" fill="#efece4"/>
        <text x="18" y="25" fill="#1b1a17" font-size="9" font-family="monospace" font-weight="800">MOTEUR 3~ · ${c.id}</text>
        <text x="248" y="25" text-anchor="end" fill="${modeCol}" font-size="9" font-family="monospace" font-weight="800">${c.mode || "ARRÊT"}</text>

        <!-- Boîte à bornes supérieure + presse-étoupe -->
        <rect x="64" y="40" width="38" height="14" rx="2.5" fill="#cbd5e1" stroke="#334155" stroke-width="1.3"/>
        <rect x="62" y="38" width="42" height="5" rx="1.5" fill="#94a3b8" stroke="#334155" stroke-width="1"/>
        <rect x="102" y="43" width="7" height="7" rx="1.5" fill="#64748b" stroke="#334155" stroke-width="0.9"/>

        <!-- Capot ventilateur arrière (gauche) -->
        <path d="M 38,55 L 24,60 Q 16,64 16,85 Q 16,106 24,110 L 38,115 Z" fill="#64748b" stroke="#1e293b" stroke-width="1.4"/>
        ${[68, 76, 85, 94, 102].map((y) => `<line x1="20" y1="${y}" x2="32" y2="${y}" stroke="#334155" stroke-width="1.7" stroke-linecap="round"/>`).join("")}

        <!-- Carcasse statorique à ailettes de refroidissement -->
        <rect x="38" y="53" width="88" height="64" rx="6" fill="#475569" stroke="#1e293b" stroke-width="1.5"/>
        ${fins}
        <!-- Plaque signalétique alu -->
        <rect x="64" y="75" width="36" height="18" rx="1.5" fill="#f1f5f9" stroke="#1e293b" stroke-width="0.9"/>
        <text x="82" y="83" text-anchor="middle" fill="#1b1a17" font-size="5.5" font-family="monospace" font-weight="800">400V 50Hz</text>
        <text x="82" y="90" text-anchor="middle" fill="#0f6b5e" font-size="5.5" font-family="monospace" font-weight="800">In 7.2A</text>

        <!-- Flasque avant + arbre claveté -->
        <path d="M 126,55 L 136,61 L 136,109 L 126,115 Z" fill="#64748b" stroke="#1e293b" stroke-width="1.4"/>
        <rect x="136" y="78" width="20" height="14" rx="2" fill="#cbd5e1" stroke="#334155" stroke-width="1.2"/>
        <rect x="141" y="82" width="12" height="3.5" rx="1" fill="#64748b"/>

        <!-- Pattes de fixation + socle -->
        <path d="M 44,117 L 38,127 L 60,127 L 56,117 Z" fill="#475569" stroke="#1e293b" stroke-width="1.2"/>
        <path d="M 106,117 L 102,127 L 124,127 L 118,117 Z" fill="#475569" stroke="#1e293b" stroke-width="1.2"/>
        <line x1="24" y1="128" x2="144" y2="128" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>

        <!-- Tachymètre / vue en bout d'arbre animée -->
        <circle cx="208" cy="84" r="33" fill="${run ? "#eaf4f2" : "#f3f0e8"}" stroke="${modeCol}" stroke-width="2"/>
        <circle cx="208" cy="84" r="27" fill="none" stroke="${modeCol}" stroke-width="0.9" stroke-dasharray="4 3" opacity="0.5"/>
        <g transform="rotate(${Math.round(c.angle || 0)} 208 84)">
          <line x1="208" y1="58" x2="208" y2="110" stroke="${modeCol}" stroke-width="3" stroke-linecap="round"/>
          <line x1="182" y1="84" x2="234" y2="84" stroke="${modeCol}" stroke-width="3" stroke-linecap="round"/>
          <circle cx="208" cy="64" r="4.2" fill="${run ? "#0f6b5e" : "#868077"}"/>
        </g>
        <circle cx="208" cy="84" r="9" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.5"/>

        <!-- Compteur de courant d'appel en temps réel (I / Pic) -->
        <rect x="12" y="135" width="242" height="30" rx="5" fill="#181715" stroke="#334155" stroke-width="1"/>
        <text x="20" y="147" fill="#94a3b8" font-size="7.2" font-family="monospace" font-weight="700">COURANT M3~</text>
        <text x="150" y="147" text-anchor="end" fill="${curA > 20 ? "#fca5a5" : "#6ee7b7"}" font-size="8.5" font-family="monospace" font-weight="800">I = ${curA.toFixed(1)} A</text>
        <text x="246" y="147" text-anchor="end" fill="#fbbf24" font-size="7.4" font-family="monospace" font-weight="700">Pic ${peakA.toFixed(1)} A</text>
        <rect x="20" y="153" width="226" height="6" rx="3" fill="#27272a"/>
        <rect x="20" y="153" width="${((226 * barPct) / 100).toFixed(1)}" height="6" rx="3" fill="${barCol}"/>
        <!-- Repère In = 7.2 A -->
        <line x1="${(20 + (226 * 7.2) / 45).toFixed(1)}" y1="151.5" x2="${(20 + (226 * 7.2) / 45).toFixed(1)}" y2="160.5" stroke="#f8fafc" stroke-width="1.1"/>
      `;
    },
  };
}


export { buildIndusDrawers as buildDrawers };

export function createIndusImages({ allowedKeys = [], showMotor = false, basePath = "./assets/images" } = {}) {
  const files = Object.fromEntries(allowedKeys.map((k) => [k, `${basePath}/${k}.svg`]));
  files.panel_empty = `${basePath}/panel_empty.svg`;
  return {
    files,
    iconPath: (key) => files[key] || `${basePath}/${key}.svg`,
    drawStaticPanelBackdrop: (motor = showMotor) => drawStaticPanelBackdrop(motor),
    buildDrawers: buildIndusDrawers,
  };
}
