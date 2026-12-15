/**
 * shared/assets/indus/images.js — Dessins vectoriels haute définition (dégradés 3D,
 * matériaux métalliques/polycarbonate/verre fumé) inspirés des photos réelles du
 * matériel industriel (Hager CDA 440E / MWN 206A / BA760040G, Schneider TeSys
 * LC1D09 / LADT0 / LRD08, Harmony XB5, Wago TOPJOB S 2002/2006, Legrand 035960 / 375-13,
 * presse-étoupe OBO M20, rail DIN Huppertz) pour Labos 07, 08 et 09.
 */

import { DUCTS } from "./connectors.js";

export const INDUS_SVG_DEFS = `
  <defs>
    <filter id="lampGlow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="5" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <!-- Matériaux Hager (gris satiné RAL 7035, bleu corporate, porte-étiquette translucide) -->
    <linearGradient id="gHagerBody" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f2f4f7"/>
      <stop offset="48%" stop-color="#e5e9ee"/>
      <stop offset="100%" stop-color="#d4dae2"/>
    </linearGradient>
    <linearGradient id="gHagerFace" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fafbfd"/>
      <stop offset="100%" stop-color="#eceff4"/>
    </linearGradient>
    <linearGradient id="gHagerBlue" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1ca0e6"/>
      <stop offset="45%" stop-color="#0082c8"/>
      <stop offset="100%" stop-color="#00649d"/>
    </linearGradient>
    <linearGradient id="gHagerLever" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#c3cbd4"/>
      <stop offset="35%" stop-color="#9ca5b0"/>
      <stop offset="100%" stop-color="#6e7782"/>
    </linearGradient>
    <linearGradient id="gHagerGlass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#bce7fa" stop-opacity="0.72"/>
      <stop offset="40%" stop-color="#7ec8e8" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#4ba7d1" stop-opacity="0.58"/>
    </linearGradient>

    <!-- Matériaux Schneider TeSys (anthracite mat moulé, vert Schneider, capot fumé noir) -->
    <linearGradient id="gTesysBody" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#454e58"/>
      <stop offset="45%" stop-color="#363e47"/>
      <stop offset="100%" stop-color="#272d34"/>
    </linearGradient>
    <linearGradient id="gTesysDeck" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#242a31"/>
      <stop offset="100%" stop-color="#313942"/>
    </linearGradient>
    <linearGradient id="gTesysGreen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#16b847"/>
      <stop offset="45%" stop-color="#009530"/>
      <stop offset="100%" stop-color="#007324"/>
    </linearGradient>
    <linearGradient id="gTesysSmoke" x1="0" y1="0" x2="0.8" y2="1">
      <stop offset="0%" stop-color="#2a313a"/>
      <stop offset="40%" stop-color="#181c22"/>
      <stop offset="100%" stop-color="#111418"/>
    </linearGradient>

    <!-- Visserie métal (chrome Pozidriv & bronze laiton) + broches cuivre LRD08 -->
    <radialGradient id="gChromeScrew" cx="35%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="50%" stop-color="#cbd4de"/>
      <stop offset="100%" stop-color="#7f8a96"/>
    </radialGradient>
    <radialGradient id="gBronzeScrew" cx="35%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#ecd19b"/>
      <stop offset="55%" stop-color="#b48d53"/>
      <stop offset="100%" stop-color="#6b4e24"/>
    </radialGradient>
    <linearGradient id="gCopperPin" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#8c3f1c"/>
      <stop offset="32%" stop-color="#f4b58c"/>
      <stop offset="65%" stop-color="#d87544"/>
      <stop offset="100%" stop-color="#733012"/>
    </linearGradient>

    <!-- Boutons LRD08 RESET (bleu) & STOP (rouge) -->
    <linearGradient id="gBlueReset" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#4d94ff"/>
      <stop offset="45%" stop-color="#1d6fe2"/>
      <stop offset="100%" stop-color="#124ca3"/>
    </linearGradient>
    <linearGradient id="gRedStop" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f25757"/>
      <stop offset="45%" stop-color="#dc2626"/>
      <stop offset="100%" stop-color="#991b1b"/>
    </linearGradient>

    <!-- Cadran LADT0 -->
    <radialGradient id="gDialBezel" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#2c333c"/>
      <stop offset="60%" stop-color="#15191f"/>
      <stop offset="100%" stop-color="#0b0d10"/>
    </radialGradient>
    <radialGradient id="gDialFace" cx="40%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#434d58"/>
      <stop offset="100%" stop-color="#2a313a"/>
    </radialGradient>

    <!-- Collerette & têtes Harmony XB5 -->
    <radialGradient id="gXb5Bezel" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#5a6470"/>
      <stop offset="55%" stop-color="#353d46"/>
      <stop offset="100%" stop-color="#1c2127"/>
    </radialGradient>
    <radialGradient id="gBtnGreen" cx="36%" cy="30%" r="68%">
      <stop offset="0%" stop-color="#3de072"/>
      <stop offset="55%" stop-color="#16a34a"/>
      <stop offset="100%" stop-color="#0d6b30"/>
    </radialGradient>
    <radialGradient id="gBtnRed" cx="36%" cy="30%" r="68%">
      <stop offset="0%" stop-color="#f86363"/>
      <stop offset="55%" stop-color="#dc2626"/>
      <stop offset="100%" stop-color="#8f1818"/>
    </radialGradient>
    <radialGradient id="gBtnAmber" cx="36%" cy="30%" r="68%">
      <stop offset="0%" stop-color="#fbbf24"/>
      <stop offset="55%" stop-color="#ea580c"/>
      <stop offset="100%" stop-color="#9a3412"/>
    </radialGradient>
    <radialGradient id="gYellowCollar" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="55%" stop-color="#facc15"/>
      <stop offset="100%" stop-color="#ca8a04"/>
    </radialGradient>

    <!-- Rails DIN, goulottes, coffret Legrand, borniers Wago & moteur 3~ -->
    <linearGradient id="gDinSteel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#dce1e7"/>
      <stop offset="16%" stop-color="#eef1f5"/>
      <stop offset="28%" stop-color="#b4bcc6"/>
      <stop offset="55%" stop-color="#cfd6de"/>
      <stop offset="85%" stop-color="#a2abb6"/>
      <stop offset="100%" stop-color="#7f8894"/>
    </linearGradient>
    <linearGradient id="gDuctGrey" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#e3e7ec"/>
      <stop offset="50%" stop-color="#cfd5dc"/>
      <stop offset="100%" stop-color="#b9c0ca"/>
    </linearGradient>
    <linearGradient id="gBoxShell" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#eaedf1"/>
      <stop offset="100%" stop-color="#d2d7de"/>
    </linearGradient>
    <linearGradient id="gWagoGrey" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#cfd5dc"/>
      <stop offset="50%" stop-color="#b8bfc7"/>
      <stop offset="100%" stop-color="#9ea6b0"/>
    </linearGradient>
    <linearGradient id="gWagoBlue" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#22a7e8"/>
      <stop offset="55%" stop-color="#0088cc"/>
      <stop offset="100%" stop-color="#006aa0"/>
    </linearGradient>
    <linearGradient id="gWagoGreen" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#37b84f"/>
      <stop offset="60%" stop-color="#27943c"/>
      <stop offset="100%" stop-color="#1b6e2b"/>
    </linearGradient>
    <linearGradient id="gWagoOrange" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fb923c"/>
      <stop offset="100%" stop-color="#ea580c"/>
    </linearGradient>
    <linearGradient id="gMotorBody" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#64748b"/>
      <stop offset="28%" stop-color="#4b5868"/>
      <stop offset="72%" stop-color="#36414e"/>
      <stop offset="100%" stop-color="#1f2730"/>
    </linearGradient>
    <linearGradient id="gShaftSteel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#94a3b8"/>
      <stop offset="40%" stop-color="#f1f5f9"/>
      <stop offset="100%" stop-color="#64748b"/>
    </linearGradient>
  </defs>
`;

export function drawStaticPanelBackdrop(showMotor) {
  const { panelX, panelY, panelW, panelH, topY, midY, botY, leftX, rightX, boxX, boxY, boxW, boxH } = DUCTS;

  // Goulottes à peignes Hager BA760040G (PVC gris clair RAL 7035 avec relief 3D)
  const hComb = (x1, x2, cy) => {
    let s = `<rect x="${x1}" y="${cy - 13}" width="${x2 - x1}" height="26" rx="2" fill="url(#gDuctGrey)" stroke="#7c8692" stroke-width="1.1"/>
             <rect x="${x1 + 2}" y="${cy - 8.5}" width="${x2 - x1 - 4}" height="17" fill="#b4bcc6"/>
             <line x1="${x1 + 2}" y1="${cy - 7.5}" x2="${x2 - 2}" y2="${cy - 7.5}" stroke="#87919e" stroke-width="0.9"/>
             <line x1="${x1 + 2}" y1="${cy + 7.5}" x2="${x2 - 2}" y2="${cy + 7.5}" stroke="#e2e7ec" stroke-width="0.7"/>`;
    for (let x = x1 + 9; x < x2 - 8; x += 13) {
      s += `<rect x="${x}" y="${cy - 13}" width="6.5" height="5.4" rx="0.7" fill="#eef1f5" stroke="#8a94a0" stroke-width="0.65"/>
            <rect x="${x}" y="${cy + 7.6}" width="6.5" height="5.4" rx="0.7" fill="#eef1f5" stroke="#8a94a0" stroke-width="0.65"/>`;
    }
    return s;
  };
  const vComb = (cx, y1, y2) => {
    let s = `<rect x="${cx - 13}" y="${y1}" width="26" height="${y2 - y1}" rx="2" fill="#d3d8de" stroke="#7c8692" stroke-width="1.1"/>
             <rect x="${cx - 8.5}" y="${y1 + 2}" width="17" height="${y2 - y1 - 4}" fill="#b4bcc6"/>
             <line x1="${cx - 7.5}" y1="${y1 + 2}" x2="${cx - 7.5}" y2="${y2 - 2}" stroke="#87919e" stroke-width="0.9"/>`;
    for (let y = y1 + 15; y < y2 - 14; y += 13) {
      s += `<rect x="${cx - 13}" y="${y}" width="5.4" height="6.5" rx="0.7" fill="#eef1f5" stroke="#8a94a0" stroke-width="0.65"/>
            <rect x="${cx + 7.6}" y="${y}" width="5.4" height="6.5" rx="0.7" fill="#eef1f5" stroke="#8a94a0" stroke-width="0.65"/>`;
    }
    return s;
  };

  // Rail DIN Omega symétrique perforé M6 (HUPPERTZ TS35F6) avec reflet acier galvanisé
  const dinRail = (y, label) => {
    let slots = "";
    for (let x = 408; x < 1072; x += 32) {
      slots += `<rect x="${x}" y="${y - 3.6}" width="17" height="7.2" rx="3.4" fill="#5e6772" stroke="#3f4750" stroke-width="0.7"/>
                <rect x="${x + 1}" y="${y - 2.3}" width="15" height="4.8" rx="2.3" fill="#88919c"/>`;
    }
    return `
      <g>
        <rect x="394" y="${y - 13}" width="692" height="26" rx="1.8" fill="url(#gDinSteel)" stroke="#5c6570" stroke-width="1.1"/>
        <line x1="395" y1="${y - 8.6}" x2="1085" y2="${y - 8.6}" stroke="#6c7580" stroke-width="0.85"/>
        <line x1="395" y1="${y + 8.6}" x2="1085" y2="${y + 8.6}" stroke="#eef2f6" stroke-width="0.85"/>
        ${slots}
        <text x="1082" y="${y - 17}" text-anchor="end" fill="#6f7782" font-size="8.5" font-family="monospace" font-weight="700">${label}</text>
      </g>
    `;
  };

  // Gaine verte multi-conducteurs reliant le bornier X22 (platine) au Boîtier Poste 2
  const greenCable = `
    <path d="M 168,${boxY + boxH} L 168,698 Q 168,714 184,714 L 948,714 Q 964,714 964,698 L 964,638" fill="none" stroke="#14532d" stroke-width="10.5" stroke-linecap="round" opacity="0.92"/>
    <path d="M 168,${boxY + boxH} L 168,698 Q 168,714 184,714 L 948,714 Q 964,714 964,698 L 964,638" fill="none" stroke="#22c55e" stroke-width="4.6" stroke-linecap="round" opacity="0.62"/>
    <path d="M 168,${boxY + boxH} L 168,698 Q 168,714 184,714 L 948,714 Q 964,714 964,698 L 964,638" fill="none" stroke="#bbf7d0" stroke-width="1.1" stroke-linecap="round" opacity="0.45"/>
    <rect x="572" y="705" width="184" height="18" rx="9" fill="#eaf4f2" stroke="#bfe0da" stroke-width="1"/>
    <text x="664" y="717" text-anchor="middle" fill="#0f6b5e" font-size="8.5" font-family="monospace" font-weight="700">GAINE VERTE / POSTE 2 ↔ X22</text>
  `;

  // Câble d'alimentation secteur / 24V arrivant sous X21 (gauche)
  const supplyCable = `
    <path d="M 488,638 L 488,676 Q 488,692 470,692 L 368,692" fill="none" stroke="#475569" stroke-width="8" stroke-linecap="round"/>
    <path d="M 488,638 L 488,676 Q 488,692 470,692 L 368,692" fill="none" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round" opacity="0.45"/>
    <path d="M 442,638 L 442,652" stroke="#92400e" stroke-width="2.5"/>
    <path d="M 511,638 L 511,652" stroke="#2563eb" stroke-width="2.5"/>
    <path d="M 534,638 L 534,652" stroke="#16a34a" stroke-width="2.5" stroke-dasharray="3 2"/>
    <text x="364" y="695" text-anchor="end" fill="#57534c" font-size="8" font-family="monospace" font-weight="700">ALIM (L/N/PE)</text>
  `;

  return `
    <!-- Boîtier de commande déporté IP65 Legrand 035960 (Poste 2) -->
    <g>
      <!-- Pattes de fixation murales aux angles (Legrand 035960) -->
      ${[
        [boxX + 18, boxY - 5],
        [boxX + boxW - 44, boxY - 5],
        [boxX + 18, boxY + boxH - 4],
        [boxX + boxW - 44, boxY + boxH - 4],
      ]
        .map(
          ([tx, ty]) =>
            `<rect x="${tx}" y="${ty}" width="26" height="9" rx="4.5" fill="url(#gBoxShell)" stroke="#7c8692" stroke-width="1"/>
             <circle cx="${tx + 13}" cy="${ty + 4.5}" r="2.1" fill="#f8fafc" stroke="#7c8692" stroke-width="0.7"/>`
        )
        .join("")}
      <rect x="${boxX + 4}" y="${boxY + 5}" width="${boxW}" height="${boxH}" rx="13" fill="rgba(18,22,27,0.14)"/>
      <!-- Coque grise Legrand RAL 7035 -->
      <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="13" fill="url(#gBoxShell)" stroke="#475569" stroke-width="1.7"/>
      <!-- Joint d'étanchéité IP65 noir périmétrique -->
      <rect x="${boxX + 6}" y="${boxY + 6}" width="${boxW - 12}" height="${boxH - 12}" rx="9.5" fill="#ebedf0" stroke="#262c33" stroke-width="2.5"/>
      <rect x="${boxX + 12}" y="${boxY + 12}" width="${boxW - 24}" height="${boxH - 24}" rx="6.5" fill="#f7f8fa" stroke="#cbd5e1" stroke-width="0.9"/>
      <!-- 2 charnières noires à gauche + 2 vis quart-de-tour à droite -->
      ${[boxY + 12, boxY + boxH - 24]
        .map(
          (hy) =>
            `<rect x="${boxX + 1}" y="${hy}" width="11" height="12" rx="2.5" fill="#2b323a" stroke="#14181d" stroke-width="0.9"/>
             <line x1="${boxX + 4}" y1="${hy + 3}" x2="${boxX + 4}" y2="${hy + 9}" stroke="#64748b" stroke-width="1"/>`
        )
        .join("")}
      ${[boxY + 13, boxY + boxH - 13]
        .map(
          (vy) =>
            `<circle cx="${boxX + boxW - 13}" cy="${vy}" r="5.3" fill="url(#gChromeScrew)" stroke="#475569" stroke-width="1"/>
             <line x1="${boxX + boxW - 15.8}" y1="${vy}" x2="${boxX + boxW - 10.2}" y2="${vy}" stroke="#334155" stroke-width="1.3"/>`
        )
        .join("")}
      <!-- Entête étiquette gravée Poste 2 -->
      <rect x="${boxX + 24}" y="${boxY + 16}" width="${boxW - 48}" height="22" rx="4" fill="#e5e8ec" stroke="#c3cad3" stroke-width="0.9"/>
      <text x="${boxX + 32}" y="${boxY + 30.5}" fill="#1b1a17" font-size="9.5" font-family="monospace" font-weight="800">POSTE 2 / COMMANDE</text>
      <text x="${boxX + boxW - 32}" y="${boxY + 30.5}" text-anchor="end" fill="#0f6b5e" font-size="8.2" font-family="monospace" font-weight="700">LEGRAND IP65</text>
      <!-- Rail DIN interne miniature sous X22 -->
      <rect x="${boxX + 16}" y="${boxY + 334}" width="${boxW - 32}" height="16" rx="2" fill="url(#gDinSteel)" stroke="#6c7580" stroke-width="0.9"/>
      <!-- Presse-étoupe OBO Bettermann M20x1.5 gris strié en bas du boîtier -->
      <rect x="${boxX + boxW / 2 - 17}" y="${boxY + boxH - 5}" width="34" height="8" rx="1.8" fill="url(#gBoxShell)" stroke="#475569" stroke-width="1.1"/>
      <rect x="${boxX + boxW / 2 - 14}" y="${boxY + boxH + 3}" width="28" height="10" rx="2.5" fill="url(#gHagerBody)" stroke="#475569" stroke-width="1.1"/>
      ${[-9, -6, -3, 3, 6, 9]
        .map(
          (dx) =>
            `<line x1="${boxX + boxW / 2 + dx}" y1="${boxY + boxH + 4.5}" x2="${boxX + boxW / 2 + dx}" y2="${boxY + boxH + 11.5}" stroke="#7c8692" stroke-width="0.8"/>`
        )
        .join("")}
      <rect x="${boxX + boxW / 2 - 10}" y="${boxY + boxH + 12}" width="20" height="4.5" rx="2" fill="#aeb6c0" stroke="#475569" stroke-width="0.9"/>
    </g>

    ${showMotor ? "" : `
      <rect x="${boxX}" y="460" width="${boxW}" height="156" rx="10" fill="rgba(252,251,248,0.65)" stroke="#d6d1c6" stroke-width="1.2" stroke-dasharray="5 4"/>
      <text x="${boxX + boxW / 2}" y="532" text-anchor="middle" fill="#868077" font-size="10" font-family="monospace" font-weight="700">ZONE LIBRE / APPAREILLAGE</text>
      <text x="${boxX + boxW / 2}" y="550" text-anchor="middle" fill="#a8a296" font-size="9">Glissez boutons, voyants ou accessoires</text>
    `}

    <!-- Platine industrielle principale -->
    <g>
      <rect x="${panelX + 4}" y="${panelY + 5}" width="${panelW}" height="${panelH}" rx="12" fill="rgba(18,22,27,0.1)"/>
      <rect x="${panelX}" y="${panelY}" width="${panelW}" height="${panelH}" rx="12" fill="#f6f4ee" stroke="#2b2d31" stroke-width="1.8"/>
      <text x="${panelX + 18}" y="${panelY + 17}" fill="#57534c" font-size="9.5" font-family="monospace" font-weight="700">PLATINE INDUSTRIELLE / RAILS DIN &amp; GOULOTTES HAGER</text>
      <text x="${panelX + panelW - 18}" y="${panelY + 17}" text-anchor="end" fill="#868077" font-size="8.5" font-family="monospace">CÂBLAGE 1 mm²</text>

      <!-- Goulottes à peignes (Haut, Milieu, Bas, Gauche, Droite) -->
      ${vComb(leftX, topY - 13, botY + 13)}
      ${vComb(rightX, topY - 13, botY + 13)}
      ${hComb(leftX - 13, rightX + 13, topY)}
      ${hComb(leftX - 13, rightX + 13, midY)}
      ${hComb(leftX - 13, rightX + 13, botY)}

      <!-- 3 Rails DIN horizontaux -->
      ${dinRail(178, "RAIL DIN 1 / PROTECTION")}
      ${dinRail(390, "RAIL DIN 2 / CONTACTEURS &amp; TEMPO")}
      ${dinRail(602, "RAIL DIN 3 / BORNIERS X21 / X23 / X22")}
    </g>

    ${greenCable}
    ${supplyCable}
  `;
}

export function buildIndusDrawers(eng) {
  // Puits de vis métallique réaliste (chrome Pozidriv pour Hager MWN / Schneider TeSys, bronze pour Hager CDA 440E)
  const screwPocket = (cx, cy, r = 4.6, variant = "chrome") => {
    const isBronze = variant === "bronze";
    const headFill = isBronze ? "url(#gBronzeScrew)" : "url(#gChromeScrew)";
    const headRim = isBronze ? "#523a18" : "#55606c";
    const slotCol = isBronze ? "#33220c" : "#303842";
    return `
      <circle cx="${cx}" cy="${cy}" r="${(r + 2.4).toFixed(1)}" fill="#181d23" stroke="#47525e" stroke-width="0.75"/>
      <circle cx="${cx}" cy="${cy}" r="${(r + 1.1).toFixed(1)}" fill="#262d36"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${headFill}" stroke="${headRim}" stroke-width="0.75"/>
      <line x1="${(cx - r * 0.65).toFixed(1)}" y1="${cy}" x2="${(cx + r * 0.65).toFixed(1)}" y2="${cy}" stroke="${slotCol}" stroke-width="1.3" stroke-linecap="round"/>
      <line x1="${cx}" y1="${(cy - r * 0.65).toFixed(1)}" x2="${cx}" y2="${(cy + r * 0.65).toFixed(1)}" stroke="${slotCol}" stroke-width="1.3" stroke-linecap="round"/>
      <line x1="${(cx - r * 0.32).toFixed(1)}" y1="${(cy - r * 0.32).toFixed(1)}" x2="${(cx + r * 0.32).toFixed(1)}" y2="${(cy + r * 0.32).toFixed(1)}" stroke="${slotCol}" stroke-width="0.6" opacity="0.55"/>
      <line x1="${(cx + r * 0.32).toFixed(1)}" y1="${(cy - r * 0.32).toFixed(1)}" x2="${(cx - r * 0.32).toFixed(1)}" y2="${(cy + r * 0.32).toFixed(1)}" stroke="${slotCol}" stroke-width="0.6" opacity="0.55"/>
    `;
  };

  return {
    /* Différentiel Hager CDA 440E (photo 001 — haute fidélité + bouton T test interactif + manette basculante) */
    diff: (c) => {
      const cl = !!c.closed;
      const testTrip = !!c._testTripped && !cl;
      return `
        <rect x="4" y="10" width="108" height="106" rx="5" fill="rgba(18,22,27,0.16)"/>
        <!-- Corps modulaire Hager satiné 3D -->
        <rect x="2" y="7" width="108" height="106" rx="4.5" fill="url(#gHagerBody)" stroke="#47525e" stroke-width="1.4"/>
        <!-- Rainures de modules (4P) -->
        <line x1="30" y1="7" x2="30" y2="113" stroke="#c8cfd8" stroke-width="0.75"/>
        <line x1="56" y1="7" x2="56" y2="113" stroke="#c8cfd8" stroke-width="0.75"/>
        <line x1="82" y1="7" x2="82" y2="113" stroke="#c8cfd8" stroke-width="0.75"/>
        <!-- Épaulements bornes haut & bas + vis bronze -->
        <rect x="2" y="7" width="108" height="20" rx="3.5" fill="#d7dce3" stroke="#9aa3ae" stroke-width="0.8"/>
        <rect x="2" y="93" width="108" height="20" rx="3.5" fill="#d7dce3" stroke="#9aa3ae" stroke-width="0.8"/>
        ${screwPocket(32, 16, 4.3, "bronze")}
        ${screwPocket(80, 16, 4.3, "bronze")}
        ${screwPocket(32, 104, 4.3, "bronze")}
        ${screwPocket(80, 104, 4.3, "bronze")}

        <!-- Plastron avant surélevé avec ombre portée interne -->
        <rect x="4" y="27" width="104" height="66" rx="2.5" fill="url(#gHagerFace)" stroke="#a3adb8" stroke-width="0.95"/>
        <line x1="5" y1="28" x2="107" y2="28" stroke="#ffffff" stroke-width="1"/>
        <!-- Logo hager + bande bleue brillante -->
        <text x="8" y="36.5" fill="#0077be" font-size="7.8" font-weight="900" letter-spacing="-0.2">hager</text>
        <rect x="35" y="31.5" width="69" height="4.2" rx="0.9" fill="url(#gHagerBlue)"/>
        <!-- Référence CDA 440E + calibre + repère -->
        <text x="8" y="45" fill="#47525e" font-size="6.4" font-family="monospace" font-weight="700">CDA 440E</text>
        <text x="45" y="45" fill="#64707d" font-size="5.8" font-family="monospace">40A / 30mA</text>
        <rect x="85" y="37.5" width="19" height="9.5" rx="2" fill="#e2e8f0" stroke="#94a3b8" stroke-width="0.7"/>
        <text x="94.5" y="44.5" text-anchor="middle" fill="#1b1a17" font-size="7" font-family="monospace" font-weight="900">${c.id}</text>

        <!-- Fenêtre drapeau défaut différentiel sous CDA 440E -->
        <rect x="8" y="48.5" width="22" height="4.8" rx="1" fill="#262d36" stroke="#94a3b8" stroke-width="0.6"/>
        <rect x="9.5" y="49.7" width="19" height="2.4" rx="0.6" fill="${testTrip ? "#facc15" : cl ? "#16a34a" : "#dc2626"}"/>

        <!-- Bouton TEST bleu rectangulaire interactif (déclenche réellement le différentiel !) -->
        <g class="comp-action-btn" data-action="diff-test" data-comp="${c.id}">
          <title>Bouton TEST différentiel 30 mA — Cliquer pour tester le déclenchement</title>
          <rect x="46.5" y="47.5" width="25" height="11.5" rx="2.2" fill="rgba(0,0,0,0.22)"/>
          <rect x="47" y="46.5" width="24" height="11" rx="2" fill="url(#gHagerBlue)" stroke="#004a7a" stroke-width="0.9"/>
          <line x1="49" y1="48" x2="69" y2="48" stroke="#7dd3fc" stroke-width="1" opacity="0.75"/>
          <text x="59" y="54.8" text-anchor="middle" fill="#062842" font-size="7.4" font-weight="900">T</text>
        </g>

        <!-- Zone centrale bombée : manette interactive à gauche + schéma gravé à droite -->
        <rect x="4" y="60" width="104" height="21" fill="#e6eaef" stroke="#c3cad3" stroke-width="0.7"/>
        <g class="comp-action-btn" data-action="breaker-toggle" data-comp="${c.id}">
          <title>Manette ${c.id} (${cl ? "Fermé / ON" : "Ouvert / OFF"}) — Cliquer pour basculer</title>
          <rect x="10.5" y="61.2" width="25" height="18.6" rx="2.6" fill="#c5cdd6" stroke="#76818e" stroke-width="0.85"/>
          ${
            cl
              ? `<rect x="13" y="62.2" width="20" height="8.5" rx="2" fill="url(#gHagerLever)" stroke="#47525e" stroke-width="0.95"/>
                 <line x1="14.5" y1="63.6" x2="31.5" y2="63.6" stroke="#eef2f6" stroke-width="1" opacity="0.75"/>
                 <rect x="14" y="72.4" width="18" height="5.6" rx="1.2" fill="#16a34a"/>
                 <text x="23" y="77.2" text-anchor="middle" fill="#ffffff" font-size="6" font-weight="900">I</text>`
              : `<rect x="14" y="62.4" width="18" height="5.6" rx="1.2" fill="#dc2626"/>
                 <text x="23" y="67.2" text-anchor="middle" fill="#ffffff" font-size="6" font-weight="900">O</text>
                 <rect x="13" y="70" width="20" height="8.5" rx="2" fill="url(#gHagerLever)" stroke="#47525e" stroke-width="0.95"/>
                 <line x1="14.5" y1="76.8" x2="31.5" y2="76.8" stroke="#eef2f6" stroke-width="1" opacity="0.75"/>`
          }
        </g>

        <!-- Schéma différentiel gravé + Type A (photo 001) -->
        <g stroke="#75808d" stroke-width="0.8" fill="none">
          <line x1="48" y1="63" x2="48" y2="77"/>
          <line x1="56" y1="63" x2="56" y2="77"/>
          <line x1="64" y1="63" x2="64" y2="77"/>
          <line x1="45" y1="70" x2="72" y2="70" stroke-dasharray="2 1.5"/>
          <rect x="72" y="66.5" width="7" height="7" rx="0.8"/>
          <rect x="86" y="69" width="13" height="8" rx="1"/>
          <path d="M 88,74 Q 90,71 92.5,74 Q 95,77 97,74" stroke-width="0.9"/>
        </g>
        <text x="92.5" y="67.2" text-anchor="middle" fill="#5e6875" font-size="6.8" font-weight="800">A</text>

        <!-- Volet porte-étiquette bleu ciel translucide avec reflet vitré (photo 001) -->
        <rect x="6" y="81.5" width="100" height="10.5" rx="1.8" fill="url(#gHagerGlass)" stroke="#58a8cc" stroke-width="0.9"/>
        <line x1="8" y1="83.2" x2="104" y2="83.2" stroke="#ffffff" stroke-width="1.3" opacity="0.8"/>
        <text x="56" y="89.2" text-anchor="middle" fill="#13425a" font-size="5.8" font-family="monospace" font-weight="800">${testTrip ? "TEST T / DÉCLENCHÉ" : "DIFFÉRENTIEL 30 mA"}</text>
      `;
    },

    /* Disjoncteur Magnétothermique 2P Hager MWN 206A C6 (photo 002 — finition 3D + manette interactive) */
    mcb: (c) => {
      const cl = !!c.closed;
      return `
        <rect x="4" y="10" width="80" height="106" rx="5" fill="rgba(18,22,27,0.16)"/>
        <!-- Corps 2 modules Hager satiné -->
        <rect x="2" y="7" width="80" height="106" rx="4.5" fill="url(#gHagerBody)" stroke="#47525e" stroke-width="1.4"/>
        <line x1="42" y1="7" x2="42" y2="113" stroke="#b6bfca" stroke-width="1"/>
        <!-- Zones bornes haut & bas + vis chrome Pozidriv -->
        <rect x="2" y="7" width="80" height="20" rx="3.5" fill="#d7dce3" stroke="#9aa3ae" stroke-width="0.8"/>
        <rect x="2" y="93" width="80" height="20" rx="3.5" fill="#d7dce3" stroke="#9aa3ae" stroke-width="0.8"/>
        ${screwPocket(24, 16, 4.3, "chrome")}
        ${screwPocket(60, 16, 4.3, "chrome")}
        ${screwPocket(24, 104, 4.3, "chrome")}
        ${screwPocket(60, 104, 4.3, "chrome")}

        <!-- Plastron avant Hager MWN 206A -->
        <rect x="4" y="27" width="76" height="66" rx="2.5" fill="url(#gHagerFace)" stroke="#a3adb8" stroke-width="0.95"/>
        <line x1="42" y1="27" x2="42" y2="93" stroke="#d5dbe2" stroke-width="0.85"/>
        <rect x="7" y="31.5" width="42" height="4.2" rx="0.9" fill="url(#gHagerBlue)"/>
        <text x="77" y="36.3" text-anchor="end" fill="#0077be" font-size="7.4" font-weight="900" letter-spacing="-0.2">:hager</text>

        <!-- Marquages MWN 206A / C6 + badge repère -->
        <text x="8" y="45" fill="#47525e" font-size="6.4" font-family="monospace" font-weight="800">MWN 206A</text>
        <text x="8" y="53" fill="#27313c" font-size="7.2" font-family="monospace" font-weight="900">C6</text>
        <rect x="57" y="40" width="20" height="10" rx="2" fill="#e2e8f0" stroke="#94a3b8" stroke-width="0.7"/>
        <text x="67" y="47.3" text-anchor="middle" fill="#1b1a17" font-size="7.2" font-family="monospace" font-weight="900">${c.id}</text>

        <!-- Manette jumelée 2P grise crantée interactive (photo 002) -->
        <g class="comp-action-btn" data-action="breaker-toggle" data-comp="${c.id}">
          <title>Disjoncteur ${c.id} (${cl ? "Fermé / ON" : "Ouvert / OFF"}) — Cliquer pour basculer</title>
          <rect x="9" y="57" width="66" height="23" rx="3" fill="#d9dfe6" stroke="#8e98a4" stroke-width="0.85"/>
          <rect x="14" y="59" width="22" height="19" rx="2" fill="#c3ccd6" stroke="#7d8895" stroke-width="0.7"/>
          <rect x="48" y="59" width="22" height="19" rx="2" fill="#c3ccd6" stroke="#7d8895" stroke-width="0.7"/>
          ${
            cl
              ? `<rect x="11" y="58.5" width="62" height="9.5" rx="2.2" fill="url(#gHagerLever)" stroke="#47525e" stroke-width="1"/>
                 <line x1="13" y1="60.1" x2="71" y2="60.1" stroke="#eef2f6" stroke-width="1.1" opacity="0.75"/>
                 ${[20, 31, 42, 53, 64].map((x) => `<line x1="${x}" y1="60" x2="${x}" y2="67" stroke="#5b6571" stroke-width="0.75"/>`).join("")}
                 <rect x="16" y="70.5" width="18" height="6" rx="1.2" fill="#16a34a"/>
                 <rect x="50" y="70.5" width="18" height="6" rx="1.2" fill="#16a34a"/>
                 <text x="25" y="75.3" text-anchor="middle" fill="#ffffff" font-size="5.8" font-weight="900">I</text>
                 <text x="59" y="75.3" text-anchor="middle" fill="#ffffff" font-size="5.8" font-weight="900">I</text>`
              : `<rect x="16" y="60" width="18" height="6" rx="1.2" fill="#dc2626"/>
                 <rect x="50" y="60" width="18" height="6" rx="1.2" fill="#dc2626"/>
                 <text x="25" y="64.8" text-anchor="middle" fill="#ffffff" font-size="5.8" font-weight="900">O</text>
                 <text x="59" y="64.8" text-anchor="middle" fill="#ffffff" font-size="5.8" font-weight="900">O</text>
                 <rect x="11" y="68.5" width="62" height="9.5" rx="2.2" fill="url(#gHagerLever)" stroke="#47525e" stroke-width="1"/>
                 <line x1="13" y1="76.3" x2="71" y2="76.3" stroke="#eef2f6" stroke-width="1.1" opacity="0.75"/>
                 ${[20, 31, 42, 53, 64].map((x) => `<line x1="${x}" y1="69.5" x2="${x}" y2="76.5" stroke="#5b6571" stroke-width="0.75"/>`).join("")}`
          }
        </g>

        <!-- Volet porte-étiquette bleu translucide Hager (photo 002) -->
        <rect x="6" y="81.5" width="72" height="10.5" rx="1.8" fill="url(#gHagerGlass)" stroke="#58a8cc" stroke-width="0.9"/>
        <line x1="8" y1="83.2" x2="76" y2="83.2" stroke="#ffffff" stroke-width="1.3" opacity="0.8"/>
      `;
    },

    /* Contacteur Schneider Electric TeSys LC1D09 (photo 050 — dégradés 3D + plongeur de test manuel interactif !) */
    contactor: (c) => {
      const on = !!c.on;
      const man = !!c.manualPush;
      const active = on || man;
      const xs = [18, 50, 82, 114];
      const topScrews = xs.map((x) => screwPocket(x, 16, 4.3, "chrome")).join("");
      const botScrews = xs.map((x) => screwPocket(x, 110, 4.3, "chrome")).join("");
      const fins = [34, 66, 98]
        .map(
          (x) =>
            `<rect x="${x - 1.7}" y="7" width="3.4" height="20" rx="0.6" fill="#4f5a66" stroke="#1e242a" stroke-width="0.65"/>
             <rect x="${x - 1.7}" y="99" width="3.4" height="20" rx="0.6" fill="#4f5a66" stroke="#1e242a" stroke-width="0.65"/>`
        )
        .join("");
      return `
        <rect x="4" y="10" width="128" height="112" rx="6" fill="rgba(12,16,20,0.24)"/>
        <!-- Corps principal Schneider TeSys anthracite 3D -->
        <rect x="2" y="7" width="128" height="112" rx="5" fill="url(#gTesysBody)" stroke="#14181d" stroke-width="1.5"/>
        <!-- Épaulements latéraux moulés -->
        <rect x="2" y="28" width="6" height="70" fill="#262d34" stroke="#181c20" stroke-width="0.7"/>
        <rect x="124" y="28" width="6" height="70" fill="#262d34" stroke="#181c20" stroke-width="0.7"/>
        <!-- Étages bornes haut & bas + cloisons + vis chrome -->
        <rect x="4" y="8" width="124" height="20" rx="3" fill="url(#gTesysDeck)"/>
        <rect x="4" y="98" width="124" height="20" rx="3" fill="url(#gTesysDeck)"/>
        ${topScrews}
        ${botScrews}
        ${fins}

        <!-- Bande intermédiaire LC1 D09 -->
        <text x="12" y="36" fill="#e8edf2" font-size="7.2" font-family="monospace" font-weight="800">LC1 D09</text>
        <text x="119" y="36" text-anchor="end" fill="#9aa4b0" font-size="5.8" font-family="monospace" font-weight="700">13 NO / 21 NC</text>

        <!-- Capot avant Schneider Electric TeSys (bandeau vert brillant + vitre fumée Control) -->
        <rect x="9" y="39" width="114" height="46" rx="4.5" fill="url(#gTesysSmoke)" stroke="#0d1014" stroke-width="1.4"/>
        <path d="M 10,43.5 Q 10,40 13.5,40 L 118.5,40 Q 122,40 122,43.5 L 122,52 L 10,52 Z" fill="url(#gTesysGreen)"/>
        <line x1="12" y1="41.4" x2="120" y2="41.4" stroke="#6ee787" stroke-width="0.9" opacity="0.65"/>
        <text x="15" y="48.8" fill="#ffffff" font-size="8" font-weight="800" letter-spacing="0.1">TeSys</text>
        <text x="86" y="47.2" text-anchor="end" fill="#ecfdf5" font-size="5.6" font-weight="700">Schneider</text>
        <text x="86" y="51.2" text-anchor="end" fill="#bbf7d0" font-size="4.4" font-weight="600">Electric</text>
        <rect x="90" y="41.5" width="29" height="9" rx="2" fill="#ffffff"/>
        <text x="104.5" y="48.3" text-anchor="middle" fill="#1b1a17" font-size="7.4" font-family="monospace" font-weight="900">${c.id}</text>

        <!-- Vitre fumée noire Control + reflet vitré diagonal -->
        <rect x="12" y="53" width="108" height="30" rx="2.5" fill="#14181d" stroke="#2c353f" stroke-width="0.8"/>
        <path d="M 14,54 L 46,54 L 28,82 L 14,82 Z" fill="#ffffff" opacity="0.06"/>
        <text x="16" y="62.5" fill="#d2dae2" font-size="6.4" font-weight="700">Control</text>
        <text x="16" y="71.5" fill="${on ? "#34d399" : man ? "#fbbf24" : "#64748b"}" font-size="5.6" font-family="monospace" font-weight="800">${on ? "● BOBINE" : man ? "● MANUEL" : "○ REPOS"}</text>
        <text x="16" y="79" fill="#64748b" font-size="5.3" font-family="monospace">A1–A2</text>

        <!-- Plongeur mécanique central INTERACTIF (cliquer/maintenir ou Maj+clic pour test manuel hors tension !) -->
        <g class="comp-action-btn" data-action="contactor-test" data-comp="${c.id}">
          <title>Plongeur ${c.id} — Maintenir (ou Maj+clic) pour actionner mécaniquement les contacts hors tension</title>
          <rect x="56" y="56" width="60" height="24" rx="2.8" fill="#0a0d10" stroke="${active ? (on ? "#10b981" : "#f59e0b") : "#3b4550"}" stroke-width="1"/>
          <rect x="${active ? 62 : 59}" y="${active ? 60 : 58.2}" width="${active ? 48 : 54}" height="${active ? 16 : 19.5}" rx="2.2"
            fill="${on ? "url(#gTesysGreen)" : man ? "url(#gWagoOrange)" : "#3c4652"}"
            stroke="${active ? "#064e3b" : "#1c2228"}" stroke-width="1"/>
          <line x1="65" y1="${active ? 68 : 67.5}" x2="107" y2="${active ? 68 : 67.5}" stroke="${active ? "rgba(0,0,0,0.35)" : "#1f252c"}" stroke-width="1.3"/>
          <text x="86" y="${active ? 66.4 : 65.8}" text-anchor="middle" fill="${active ? "#ffffff" : "#d4dce4"}" font-size="6.1" font-family="monospace" font-weight="900">${on ? "COLLÉ" : man ? "TEST" : "OUVERT"}</text>
        </g>

        <!-- QR code blanc fidèle photo 050 + légende contacts -->
        <rect x="11" y="86.5" width="10" height="10" rx="1" fill="#e2e8f0"/>
        <rect x="12.2" y="87.7" width="2.8" height="2.8" fill="#1b2026"/>
        <rect x="17" y="87.7" width="2.8" height="2.8" fill="#1b2026"/>
        <rect x="12.2" y="92.5" width="2.8" height="2.8" fill="#1b2026"/>
        <rect x="16.2" y="91.8" width="1.6" height="1.6" fill="#1b2026"/>
        <rect x="18.3" y="93.5" width="1.5" height="1.8" fill="#1b2026"/>
        <text x="76" y="94" text-anchor="middle" fill="#cbd5e1" font-size="5.4" font-family="monospace" font-weight="700">13-14 NO / 21-22 NC / 33-34 NO</text>
      `;
    },

    /* Bloc temporisé travail Schneider Electric TeSys LADT0 (photo 053 — molette rotative interactive au glisser/molette souris !) */
    timer: (c) => {
      const on = !!c.on;
      const done = !!c.timedOut;
      const pct = c.delay > 0 ? Math.min(1, (c.elapsed || 0) / c.delay) : 0;
      const dialDeg = -135 + ((c.delay - 0.3) / 9.7) * 270;
      const cx = 58;
      const cy = 63;
      const rOuter = 24.2;
      const rArc = 19.6;
      const circ = 2 * Math.PI * (rOuter + 2.4);
      const dashOff = circ * (1 - pct);

      // Crans de préhension discrets autour de la couronne noire LADT0
      const bezelRidges = Array.from({ length: 16 }, (_, i) => {
        const ang = (i * 22.5 * Math.PI) / 180;
        const x1 = cx + Math.cos(ang) * (rOuter - 1.8);
        const y1 = cy + Math.sin(ang) * (rOuter - 1.8);
        const x2 = cx + Math.cos(ang) * rOuter;
        const y2 = cy + Math.sin(ang) * rOuter;
        return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#47525e" stroke-width="0.9" opacity="0.5"/>`;
      }).join("");

      return `
        <rect x="4" y="10" width="112" height="112" rx="6" fill="rgba(12,16,20,0.24)"/>
        <!-- Corps anthracite foncé 3D Schneider LADT0 -->
        <rect x="2" y="7" width="112" height="112" rx="5" fill="url(#gTesysBody)" stroke="#14181d" stroke-width="1.5"/>
        <rect x="4" y="8" width="108" height="20" rx="3" fill="url(#gTesysDeck)"/>
        <rect x="4" y="98" width="108" height="20" rx="3" fill="url(#gTesysDeck)"/>
        ${[22, 58, 94].map((x) => screwPocket(x, 16, 4.2, "chrome") + screwPocket(x, 110, 4.2, "chrome")).join("")}
        <rect x="39" y="7" width="3" height="19" fill="#4f5a66"/>
        <rect x="74" y="7" width="3" height="19" fill="#4f5a66"/>
        <rect x="39" y="100" width="3" height="19" fill="#4f5a66"/>
        <rect x="74" y="100" width="3" height="19" fill="#4f5a66"/>

        <!-- Flèches blanches − ◄ ▼ ► + (photo 053) -->
        <text x="27" y="36" text-anchor="middle" fill="#e2e8f0" font-size="9" font-weight="900">−</text>
        <path d="M 48,32.5 L 36,34.5 L 44,30.5 Z" fill="#e2e8f0"/>
        <polygon points="58,36.5 55.2,31 60.8,31" fill="#ffffff"/>
        <path d="M 68,32.5 L 80,34.5 L 72,30.5 Z" fill="#e2e8f0"/>
        <text x="89" y="36" text-anchor="middle" fill="#e2e8f0" font-size="9" font-weight="900">+</text>

        <rect x="7" y="29" width="18" height="9" rx="2" fill="#ffffff"/>
        <text x="16" y="36" text-anchor="middle" fill="#1b1a17" font-size="6.6" font-family="monospace" font-weight="900">${c.id}</text>
        <text x="12" y="47" fill="#cbd5e1" font-size="5.6" font-family="monospace" font-weight="700">NC</text>
        <text x="104" y="47" text-anchor="end" fill="#cbd5e1" font-size="5.6" font-family="monospace" font-weight="700">NO</text>

        <!-- Anneau de progression temps réel -->
        <circle cx="${cx}" cy="${cy}" r="${rOuter + 2.4}" fill="none" stroke="#1e242b" stroke-width="2.7"/>
        <circle cx="${cx}" cy="${cy}" r="${rOuter + 2.4}" fill="none" stroke="${done ? "#10b981" : on ? "#f59e0b" : "transparent"}" stroke-width="2.7"
          stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOff.toFixed(1)}" transform="rotate(-90 ${cx} ${cy})" stroke-linecap="round"/>

        <!-- Grande molette circulaire noire INTERACTIVE (glisser ou molette souris pour régler le temps !) -->
        <g class="comp-action-btn comp-dial-btn" data-action="timer-dial" data-comp="${c.id}">
          <title>Molette LADT0 (${c.delay.toFixed(1)} s) — Glisser ou utiliser la molette souris pour régler</title>
          <circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="url(#gDialBezel)" stroke="#0a0d10" stroke-width="1.4"/>
          ${bezelRidges}
          <circle cx="${cx}" cy="${cy}" r="${rOuter - 2.6}" fill="url(#gDialFace)" stroke="#4d5865" stroke-width="0.8"/>

          <!-- Arc blanc gradué rotatif (fidèle photo 053) -->
          <g transform="rotate(${dialDeg.toFixed(1)} ${cx} ${cy})">
            <circle cx="${cx}" cy="${cy}" r="${rArc}" fill="none" stroke="#f1f5f9" stroke-width="2.1"
              stroke-dasharray="84 40" stroke-dashoffset="-12" stroke-linecap="butt"/>
            <line x1="${cx}" y1="${cy - rArc - 1.8}" x2="${cx}" y2="${cy - rArc + 2.8}" stroke="#ffffff" stroke-width="2.1"/>
            <line x1="${cx + rArc - 2.4}" y1="${cy - 3.5}" x2="${cx + rArc + 1.2}" y2="${cy - 3.5}" stroke="#f1f5f9" stroke-width="1"/>
            <line x1="${cx + rArc - 2.4}" y1="${cy}" x2="${cx + rArc + 1.2}" y2="${cy}" stroke="#f1f5f9" stroke-width="1"/>
            <line x1="${cx + rArc - 2.4}" y1="${cy + 3.5}" x2="${cx + rArc + 1.2}" y2="${cy + 3.5}" stroke="#f1f5f9" stroke-width="1"/>
          </g>

          <text x="${cx}" y="${cy - 6.2}" text-anchor="middle" fill="#ffffff" font-size="5.2" font-weight="800">Schneider</text>
          <text x="${cx}" y="${cy + 1.2}" text-anchor="middle" fill="#e2e8f0" font-size="6.1" font-family="monospace" font-weight="800">LADT0</text>
          <text x="${cx}" y="${cy + 7.8}" text-anchor="middle" fill="#cbd5e1" font-size="4.8" font-weight="600">On delay</text>
          <text x="${cx}" y="${cy + 13.6}" text-anchor="middle" fill="${done ? "#34d399" : on ? "#fbbf24" : "#94a3b8"}" font-size="4.8" font-family="monospace" font-weight="800">${(c.elapsed || 0).toFixed(1)}s/${c.delay.toFixed(1)}s</text>
        </g>

        <!-- Boutons rapides − / + sur les flancs -->
        <g class="comp-action-btn" data-action="timer-minus" data-comp="${c.id}">
          <title>Diminuer temporisation (−0.5 s)</title>
          <rect x="6" y="54" width="19" height="18" rx="4" fill="#232a32" stroke="#64748b" stroke-width="1"/>
          <text x="15.5" y="66.5" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="800">−</text>
        </g>
        <g class="comp-action-btn" data-action="timer-plus" data-comp="${c.id}">
          <title>Augmenter temporisation (+0.5 s)</title>
          <rect x="91" y="54" width="19" height="18" rx="4" fill="#232a32" stroke="#64748b" stroke-width="1"/>
          <text x="100.5" y="66.5" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="800">+</text>
        </g>

        <rect x="16" y="88.5" width="84" height="9" rx="2" fill="#1b2026" stroke="#47525e" stroke-width="0.6"/>
        <text x="58" y="95" text-anchor="middle" fill="${done ? "#34d399" : on ? "#fbbf24" : "#cbd5e1"}" font-size="5.8" font-family="monospace" font-weight="800">${done ? "● TEMPO ÉCOULÉE" : on ? "◷ COMPTAGE…" : "55-56 NC / 67-68 NO"}</text>
      `;
    },

    /* Relais Thermique Schneider TeSys LRD08 (photo 057 — broches cuivre 3D, molette ampères 2.5–4A interactive, sélecteur H/A interactif, boutons RESET bleu & STOP rouge séparés !) */
    thermal: (c) => {
      const tr = !!c.tripped;
      const ir = Number(c.irSetting || 3.25);
      const mode = c.resetMode === "A" ? "A" : "H";
      // Angle de la flèche du cadran thermique (2.5 A -> -90°, 3.0 A -> 0°, 4.0 A -> +90°)
      const dialAngle = ((ir - 3.25) / 0.75) * 90;

      return `
        <rect x="4" y="9" width="112" height="98" rx="5" fill="rgba(12,16,20,0.24)"/>
        <!-- 3 broches cuivre cylindriques 3D + ergots isolants (photo 057) -->
        <rect x="15" y="3" width="6" height="6" rx="1" fill="#2b323a" stroke="#14181d" stroke-width="0.7"/>
        <rect x="95" y="3" width="6" height="6" rx="1" fill="#2b323a" stroke="#14181d" stroke-width="0.7"/>
        ${[28, 58, 88]
          .map(
            (x) =>
              `<rect x="${x - 3.2}" y="-3" width="6.4" height="12" rx="1.2" fill="url(#gCopperPin)" stroke="#703012" stroke-width="0.85"/>`
          )
          .join("")}

        <!-- Corps anthracite foncé 3D Schneider LRD08 -->
        <rect x="2" y="7" width="112" height="98" rx="4.5" fill="url(#gTesysBody)" stroke="${tr ? "#ef4444" : "#14181d"}" stroke-width="1.5"/>
        <!-- Bandeau vert Schneider Electric TeSys -->
        <path d="M 4,11 Q 4,8.5 6.5,8.5 L 109.5,8.5 Q 112,8.5 112,11 L 112,21.5 L 4,21.5 Z" fill="url(#gTesysGreen)"/>
        <line x1="6" y1="9.8" x2="110" y2="9.8" stroke="#6ee787" stroke-width="0.8" opacity="0.6"/>
        <text x="9" y="17.8" fill="#ffffff" font-size="7.6" font-weight="800">TeSys</text>
        <text x="82" y="16.5" text-anchor="end" fill="#ecfdf5" font-size="5.4" font-weight="700">Schneider</text>
        <rect x="85" y="10.2" width="23" height="9.2" rx="2" fill="#ffffff"/>
        <text x="96.5" y="17.1" text-anchor="middle" fill="#1b1a17" font-size="7.2" font-family="monospace" font-weight="900">${c.id}</text>

        <!-- Capot transparent fumé à gauche (LRD 08 + molette Ir interactive + sélecteur H/A interactif) -->
        <rect x="7" y="25" width="54" height="54" rx="3" fill="#444e5a" stroke="#1e242b" stroke-width="1"/>
        <path d="M 8,26 L 35,26 L 20,78 L 8,78 Z" fill="#ffffff" opacity="0.07"/>
        <text x="11" y="34.2" fill="#f1f5f9" font-size="6.8" font-family="monospace" font-weight="800">LRD 08</text>
        <text x="28.5" y="75.5" text-anchor="middle" fill="#93c5fd" font-size="5.2" font-family="monospace" font-weight="800">Ir ${ir.toFixed(2)}A</text>

        <!-- Molette rotative réglage courant 2.5 - 4.0 A INTERACTIVE -->
        <g class="comp-action-btn comp-dial-btn" data-action="thermal-dial" data-comp="${c.id}">
          <title>Réglage thermique Ir (${ir.toFixed(2)} A) — Cliquer ou molette souris pour ajuster (2.5–4.0 A)</title>
          <text x="28.5" y="45" text-anchor="middle" fill="#e2e8f0" font-size="4.8" font-family="monospace">3.2</text>
          <text x="14.2" y="58.5" text-anchor="middle" fill="#e2e8f0" font-size="4.5" font-family="monospace">2.5</text>
          <text x="41.8" y="58.5" text-anchor="middle" fill="#e2e8f0" font-size="4.6" font-family="monospace">4</text>
          <circle cx="28.5" cy="56.5" r="8.4" fill="url(#gDialFace)" stroke="#cbd5e1" stroke-width="0.95"/>
          <g transform="rotate(${dialAngle.toFixed(1)} 28.5 56.5)">
            <line x1="25.2" y1="56.5" x2="31.8" y2="56.5" stroke="#14181d" stroke-width="1.8" stroke-linecap="round"/>
            <line x1="28.5" y1="53.2" x2="28.5" y2="59.8" stroke="#14181d" stroke-width="1.8" stroke-linecap="round"/>
            <polygon points="28.5,48.6 26.8,52.2 30.2,52.2" fill="#ffffff"/>
          </g>
        </g>

        <!-- Sélecteur H (Manuel) / A (Auto) INTERACTIF -->
        <g class="comp-action-btn" data-action="thermal-mode" data-comp="${c.id}">
          <title>Mode réarmement : ${mode === "H" ? "H (Manuel — appuyer sur RESET)" : "A (Automatique — réarmement auto 3s)"} — Cliquer pour basculer</title>
          <rect x="46" y="33" width="11.5" height="41" rx="2" fill="#2a313a" stroke="#181c20" stroke-width="0.75"/>
          <text x="51.8" y="42.5" text-anchor="middle" fill="${mode === "H" ? "#ffffff" : "#94a3b8"}" font-size="6.4" font-weight="900">H</text>
          <rect x="48" y="${mode === "H" ? 45.5 : 53}" width="7.5" height="9" rx="1.4" fill="${tr ? "#ef4444" : mode === "A" ? "#38bdf8" : "#10b981"}" stroke="#14181d" stroke-width="0.65"/>
          <text x="51.8" y="70.5" text-anchor="middle" fill="${mode === "A" ? "#ffffff" : "#94a3b8"}" font-size="6.4" font-weight="900">A</text>
        </g>

        <!-- Bouton BLEU RESET dédié (réarme le relais thermique) -->
        <g class="comp-action-btn" data-action="thermal-reset" data-comp="${c.id}">
          <title>Bouton RESET bleu — Cliquer pour réarmer le relais thermique F1</title>
          <text x="77" y="34" text-anchor="end" fill="#e2e8f0" font-size="5.8" font-weight="800">RESET</text>
          <rect x="81" y="25.5" width="23" height="12.5" rx="2.5" fill="url(#gBlueReset)" stroke="${tr ? "#93c5fd" : "#0e2d5e"}" stroke-width="${tr ? "1.5" : "1"}"/>
          <line x1="83" y1="27.2" x2="102" y2="27.2" stroke="#93c5fd" stroke-width="1" opacity="0.7"/>
          <text x="92.5" y="34.2" text-anchor="middle" fill="#ffffff" font-size="5.3" font-weight="900">R</text>
        </g>

        <!-- Badge état 95-96 / 97-98 -->
        <rect x="65" y="42" width="43" height="12" rx="2" fill="${tr ? "#7f1d1d" : "#14532d"}" stroke="${tr ? "#f87171" : "#4ade80"}" stroke-width="0.8"/>
        <text x="86.5" y="50.2" text-anchor="middle" fill="#ffffff" font-size="5.6" font-family="monospace" font-weight="800">${tr ? "DÉFAUT 97-98" : "OK / 95-96"}</text>

        <!-- Bouton ROUGE STOP dédié (déclenche le défaut thermique F1) -->
        <g class="comp-action-btn" data-action="thermal-stop" data-comp="${c.id}">
          <title>Bouton STOP / TEST rouge — Cliquer pour simuler une surcharge thermique</title>
          <text x="79" y="68" text-anchor="end" fill="#e2e8f0" font-size="5.8" font-weight="800">STOP</text>
          <rect x="82" y="58" width="22" height="16" rx="2.5" fill="url(#gRedStop)" stroke="#7f1d1d" stroke-width="1"/>
          <line x1="84" y1="59.8" x2="102" y2="59.8" stroke="#fca5a5" stroke-width="1" opacity="0.7"/>
          <text x="93" y="68.8" text-anchor="middle" fill="#ffffff" font-size="5.4" font-weight="900">STOP</text>
        </g>

        <!-- Étage inférieur bornes auxiliaires 95-96-97-98 + vis chrome -->
        <rect x="4" y="84" width="108" height="20" rx="3" fill="url(#gTesysDeck)"/>
        ${[20, 46, 72, 98].map((x) => screwPocket(x, 96, 3.8, "chrome")).join("")}
      `;
    },

    // Bornier X21 (Wago TOPJOB S 2006 gris/bleu/terre + pontages cliquables + témoins de potentiel)
    tb_x21: (c) => {
      const liveMap = c.liveMap || {};
      const bridges = c.bridges || {};
      const liveDot = (cx, cy, st) => {
        if (!st) return `<circle cx="${cx}" cy="${cy}" r="1.9" fill="#334155" opacity="0.28"/>`;
        const col = st === 1 ? "#ef4444" : st === 2 ? "#38bdf8" : "#4ade80";
        return `<circle cx="${cx}" cy="${cy}" r="3.4" fill="${col}" opacity="0.32"/><circle cx="${cx}" cy="${cy}" r="2.1" fill="${col}" stroke="#ffffff" stroke-width="0.5"/>`;
      };
      const slices = [
        { fill: "url(#gWagoGrey)", dark: "#6c7480", earth: false },
        { fill: "url(#gWagoGrey)", dark: "#6c7480", earth: false },
        { fill: "url(#gWagoGrey)", dark: "#6c7480", earth: false },
        { fill: "url(#gWagoBlue)", dark: "#005685", earth: false },
        { fill: "url(#gWagoGreen)", dark: "#175924", earth: true },
      ]
        .map(
          ({ fill, dark, earth }, i) => `
          <g>
            <rect x="${9 + i * 23}" y="8" width="20" height="58" rx="2" fill="${fill}" stroke="#334155" stroke-width="1"/>
            ${
              earth
                ? `<rect x="${10 + i * 23}" y="9" width="7" height="56" rx="1" fill="#facc15" opacity="0.9"/>
                   <line x1="${10 + i * 23}" y1="52" x2="${28 + i * 23}" y2="61" stroke="#facc15" stroke-width="3"/>`
                : ""
            }
            <rect x="${12 + i * 23}" y="19" width="14" height="6.5" rx="1.2" fill="${dark}" opacity="0.7"/>
            <rect x="${14 + i * 23}" y="27.5" width="10" height="5.5" rx="1" fill="#1e242b" opacity="0.6"/>
            ${liveDot(19 + i * 23, 55.5, liveMap[i + 1])}
            <rect x="${12 + i * 23}" y="37" width="14" height="12" rx="1.5" fill="#ffffff" stroke="#64748b" stroke-width="0.7"/>
            <text x="${19 + i * 23}" y="46" text-anchor="middle" fill="#1b1a17" font-size="7.5" font-family="monospace" font-weight="800">${i + 1}</text>
          </g>`
        )
        .join("");
      const bridgeHtml = [1, 2, 3, 4]
        .map((n) => {
          const on = !!bridges[n];
          const x1 = 19 + (n - 1) * 23;
          const x2 = x1 + 23;
          const mx = (x1 + x2) / 2;
          return `
            <g class="comp-action-btn tb-bridge-slot ${on ? "is-bridged" : ""}" data-action="tb-bridge" data-comp="${c.id}" data-idx="${n}">
              <title>${on ? `Peigne de pontage ${c.id}:${n}–${n + 1} posé — Cliquer pour retirer` : `Cliquer pour poser un peigne de pontage Wago entre ${c.id}:${n} et ${c.id}:${n + 1}`}</title>
              <rect x="${mx - 6}" y="24" width="12" height="12" rx="2" fill="transparent"/>
              ${
                on
                  ? `<rect x="${x1 - 2}" y="27.8" width="${x2 - x1 + 4}" height="4.8" rx="1.6" fill="url(#gWagoOrange)" stroke="#7c2d12" stroke-width="0.8"/>
                     <circle cx="${x1}" cy="30.2" r="1.6" fill="#fef3c7"/>
                     <circle cx="${x2}" cy="30.2" r="1.6" fill="#fef3c7"/>`
                  : `<rect class="tb-bridge-hint" x="${mx - 3.5}" y="28.6" width="7" height="3.2" rx="1" fill="#475569" opacity="0.32"/>`
              }
            </g>`;
        })
        .join("");
      return `
        <rect x="0" y="14" width="9" height="48" rx="2" fill="#5d6875" stroke="#222830" stroke-width="1"/>
        <rect x="2" y="23" width="5" height="26" rx="1" fill="#e2e8f0" opacity="0.85"/>
        <rect x="122" y="14" width="8" height="48" rx="2" fill="#5d6875" stroke="#222830" stroke-width="1"/>
        <rect x="123.5" y="23" width="5" height="26" rx="1" fill="#e2e8f0" opacity="0.85"/>
        ${slices}
        ${bridgeHtml}
        <rect x="18" y="64" width="94" height="12" rx="3" fill="#f3f0e8" stroke="#cfc9bc" stroke-width="0.8"/>
        <text x="65" y="72.5" text-anchor="middle" fill="#1b1a17" font-size="7.2" font-family="monospace" font-weight="800">${c.id} / 1:L / 4:N / 5:PE</text>
      `;
    },

    /* Bornier X23 puissance Wago TOPJOB S 2006 + pontages cliquables + témoins potentiel */
    tb_x23: (c) => {
      const liveMap = c.liveMap || {};
      const bridges = c.bridges || {};
      const liveDot = (cx, cy, st) => {
        if (!st) return `<circle cx="${cx}" cy="${cy}" r="1.9" fill="#334155" opacity="0.28"/>`;
        const col = st === 1 ? "#ef4444" : st === 2 ? "#38bdf8" : "#4ade80";
        return `<circle cx="${cx}" cy="${cy}" r="3.4" fill="${col}" opacity="0.32"/><circle cx="${cx}" cy="${cy}" r="2.1" fill="${col}" stroke="#ffffff" stroke-width="0.5"/>`;
      };
      const slices = Array.from({ length: 6 }, (_, i) => {
        const isEarth = i === 5;
        const isBlue = i === 4;
        const fill = isEarth ? "url(#gWagoGreen)" : isBlue ? "url(#gWagoBlue)" : "url(#gWagoGrey)";
        const dark = isEarth ? "#175924" : isBlue ? "#005685" : "#6c7480";
        return `
          <rect x="${9 + i * 23}" y="8" width="20" height="58" rx="2" fill="${fill}" stroke="#334155" stroke-width="1"/>
          ${isEarth ? `<rect x="${10 + i * 23}" y="9" width="7" height="56" rx="1" fill="#facc15" opacity="0.9"/>` : ""}
          <rect x="${12 + i * 23}" y="19" width="14" height="6.5" rx="1.2" fill="${dark}" opacity="0.7"/>
          <rect x="${14 + i * 23}" y="27.5" width="10" height="5.5" rx="1" fill="#1e242b" opacity="0.6"/>
          ${liveDot(19 + i * 23, 55.5, liveMap[i + 1])}
          <rect x="${12 + i * 23}" y="37" width="14" height="12" rx="1.5" fill="#ffffff" stroke="#64748b" stroke-width="0.7"/>
          <text x="${19 + i * 23}" y="46" text-anchor="middle" fill="#1b1a17" font-size="7.5" font-family="monospace" font-weight="800">${i + 1}</text>
        `;
      }).join("");
      const bridgeHtml = [1, 2, 3, 4, 5]
        .map((n) => {
          const on = !!bridges[n];
          const x1 = 19 + (n - 1) * 23;
          const x2 = x1 + 23;
          const mx = (x1 + x2) / 2;
          return `
            <g class="comp-action-btn tb-bridge-slot ${on ? "is-bridged" : ""}" data-action="tb-bridge" data-comp="${c.id}" data-idx="${n}">
              <title>${on ? `Peigne de pontage ${c.id}:${n}–${n + 1} posé — Cliquer pour retirer` : `Cliquer pour poser un peigne de pontage Wago entre ${c.id}:${n} et ${c.id}:${n + 1}`}</title>
              <rect x="${mx - 6}" y="24" width="12" height="12" rx="2" fill="transparent"/>
              ${
                on
                  ? `<rect x="${x1 - 2}" y="27.8" width="${x2 - x1 + 4}" height="4.8" rx="1.6" fill="url(#gWagoOrange)" stroke="#7c2d12" stroke-width="0.8"/>
                     <circle cx="${x1}" cy="30.2" r="1.6" fill="#fef3c7"/>
                     <circle cx="${x2}" cy="30.2" r="1.6" fill="#fef3c7"/>`
                  : `<rect class="tb-bridge-hint" x="${mx - 3.5}" y="28.6" width="7" height="3.2" rx="1" fill="#475569" opacity="0.32"/>`
              }
            </g>`;
        })
        .join("");
      return `
        <rect x="0" y="14" width="9" height="48" rx="2" fill="#5d6875" stroke="#222830" stroke-width="1"/>
        <rect x="2" y="23" width="5" height="26" rx="1" fill="#e2e8f0" opacity="0.85"/>
        <rect x="145" y="14" width="8" height="48" rx="2" fill="#5d6875" stroke="#222830" stroke-width="1"/>
        <rect x="146.5" y="23" width="5" height="26" rx="1" fill="#e2e8f0" opacity="0.85"/>
        ${slices}
        ${bridgeHtml}
        <rect x="30" y="64" width="94" height="12" rx="3" fill="#f3f0e8" stroke="#cfc9bc" stroke-width="0.8"/>
        <text x="77" y="72.5" text-anchor="middle" fill="#1b1a17" font-size="7.2" font-family="monospace" font-weight="800">${c.id} / PUISSANCE</text>
      `;
    },

    // Bornier X22 commande (Wago TOPJOB S 2002-1671 : 10 sectionneurs orange cliquables + pontages + témoins potentiel)
    tb_x22: (c) => {
      const liveMap = c.liveMap || {};
      const openKnives = c.openKnives || {};
      const bridges = c.bridges || {};
      const slices = Array.from({ length: 10 }, (_, i) => {
        const num = i + 1;
        const isOpen = !!openKnives[num];
        const st = liveMap[num] || 0;
        const cx = 16.5 + i * 21.5;
        const ledCol = st === 1 ? "#ef4444" : st === 2 ? "#38bdf8" : st === 3 ? "#4ade80" : "";
        return `
          <rect x="${7 + i * 21.5}" y="8" width="19" height="58" rx="2" fill="url(#gWagoGrey)" stroke="${isOpen ? "#dc2626" : "#334155"}" stroke-width="${isOpen ? "1.1" : "0.95"}"/>
          <rect x="${10.5 + i * 21.5}" y="19" width="12" height="4" rx="1" fill="#5d6875" opacity="0.68"/>
          <!-- Sectionneur à couteau orange Wago 2002-1671 INTERACTIF -->
          <g class="comp-action-btn" data-action="tb-knife" data-comp="${c.id}" data-idx="${num}">
            <title>Sectionneur ${c.id}:${num} (${isOpen ? "OUVERT — liaison Poste 2 isolée" : "FERMÉ — liaison Poste 2 active"}) — Cliquer pour basculer</title>
            <rect x="${10 + i * 21.5}" y="24" width="13" height="11" rx="1.5" fill="transparent"/>
            ${
              isOpen
                ? `<rect x="${11.5 + i * 21.5}" y="25.5" width="10" height="7" rx="1.2" fill="#450a0a" stroke="#dc2626" stroke-width="0.7"/>
                   <g transform="rotate(-38 ${cx} 29)">
                     <rect x="${11.5 + i * 21.5}" y="23.5" width="10" height="4.8" rx="1.2" fill="#fb923c" stroke="#9a3412" stroke-width="0.7"/>
                   </g>`
                : `<rect x="${11.5 + i * 21.5}" y="25.5" width="10" height="7" rx="1.4" fill="url(#gWagoOrange)" stroke="#9a3412" stroke-width="0.7"/>
                   <line x1="${13 + i * 21.5}" y1="27.2" x2="${20 + i * 21.5}" y2="27.2" stroke="#fed7aa" stroke-width="0.8" opacity="0.75"/>`
            }
          </g>
          <circle cx="${13 + i * 21.5}" cy="35" r="1.35" fill="${isOpen ? "#dc2626" : "#f97316"}"/>
          <circle cx="${20 + i * 21.5}" cy="35" r="1.35" fill="${isOpen ? "#dc2626" : "#f97316"}"/>
          <rect x="${10 + i * 21.5}" y="38.5" width="13" height="12" rx="1.2" fill="${isOpen ? "#fee2e2" : "#ffffff"}" stroke="${isOpen ? "#dc2626" : "#64748b"}" stroke-width="0.65"/>
          <text x="${cx}" y="47" text-anchor="middle" fill="${isOpen ? "#991b1b" : "#1b1a17"}" font-size="6.8" font-family="monospace" font-weight="800">${num}</text>
          ${ledCol ? `<circle cx="${cx}" cy="56" r="3" fill="${ledCol}" opacity="0.3"/><circle cx="${cx}" cy="56" r="1.9" fill="${ledCol}" stroke="#ffffff" stroke-width="0.45"/>` : `<circle cx="${cx}" cy="56" r="1.6" fill="#334155" opacity="0.25"/>`}
        `;
      }).join("");
      const bridgeHtml = Array.from({ length: 9 }, (_, i) => {
        const n = i + 1;
        const on = !!bridges[n];
        const x1 = 16.5 + i * 21.5;
        const x2 = x1 + 21.5;
        const mx = (x1 + x2) / 2;
        return `
          <g class="comp-action-btn tb-bridge-slot ${on ? "is-bridged" : ""}" data-action="tb-bridge" data-comp="${c.id}" data-idx="${n}">
            <title>${on ? `Peigne de pontage ${c.id}:${n}–${n + 1} posé — Cliquer pour retirer` : `Cliquer pour poser un peigne de pontage entre ${c.id}:${n} et ${c.id}:${n + 1}`}</title>
            <rect x="${mx - 4}" y="18" width="8" height="6.5" rx="1.5" fill="transparent"/>
            ${
              on
                ? `<rect x="${x1 - 1.5}" y="19.3" width="${x2 - x1 + 3}" height="3.8" rx="1.3" fill="url(#gWagoOrange)" stroke="#7c2d12" stroke-width="0.7"/>`
                : `<rect class="tb-bridge-hint" x="${mx - 3}" y="19.8" width="6" height="2.6" rx="0.8" fill="#475569" opacity="0.28"/>`
            }
          </g>`;
      }).join("");
      return `
        <rect x="0" y="14" width="7" height="48" rx="2" fill="#5d6875" stroke="#222830" stroke-width="1"/>
        <rect x="221" y="14" width="7" height="48" rx="2" fill="#5d6875" stroke="#222830" stroke-width="1"/>
        ${slices}
        ${bridgeHtml}
        <rect x="44" y="64" width="140" height="12" rx="3" fill="#eaf4f2" stroke="#bfe0da" stroke-width="0.8"/>
        <text x="114" y="72.5" text-anchor="middle" fill="#0f6b5e" font-size="7.2" font-family="monospace" font-weight="800">${c.id} / POSTE 2 (1..10)</text>
      `;
    },

    /* Bornier interne X22 dans le boîtier Poste 2 (sectionneurs orange + pontages + témoins potentiel) */
    p2_x22: (c) => {
      const liveMap = c.liveMap || {};
      const openKnives = c.openKnives || {};
      const bridges = c.bridges || {};
      const slices = Array.from({ length: 10 }, (_, i) => {
        const num = i + 1;
        const isOpen = !!openKnives[num];
        const st = liveMap[num] || 0;
        const cx = 16.5 + i * 23.5;
        const ledCol = st === 1 ? "#ef4444" : st === 2 ? "#38bdf8" : st === 3 ? "#4ade80" : "";
        return `
          <rect x="${6 + i * 23.5}" y="6" width="21" height="48" rx="2" fill="url(#gWagoGrey)" stroke="${isOpen ? "#dc2626" : "#334155"}" stroke-width="${isOpen ? "1.1" : "0.95"}"/>
          <rect x="${10 + i * 23.5}" y="15.5" width="13" height="3.8" rx="1" fill="#5d6875" opacity="0.68"/>
          <g class="comp-action-btn" data-action="tb-knife" data-comp="${c.id}" data-idx="${num}">
            <title>Sectionneur Poste 2 X22:${num} (${isOpen ? "OUVERT — isolé du tableau" : "FERMÉ — relié au tableau"}) — Cliquer pour basculer</title>
            <rect x="${10 + i * 23.5}" y="20" width="13" height="10" rx="1.5" fill="transparent"/>
            ${
              isOpen
                ? `<rect x="${11 + i * 23.5}" y="21.2" width="11" height="6.5" rx="1.2" fill="#450a0a" stroke="#dc2626" stroke-width="0.7"/>
                   <g transform="rotate(-38 ${cx} 24.5)">
                     <rect x="${11 + i * 23.5}" y="19.5" width="11" height="4.4" rx="1.1" fill="#fb923c" stroke="#9a3412" stroke-width="0.7"/>
                   </g>`
                : `<rect x="${11 + i * 23.5}" y="21.2" width="11" height="6.5" rx="1.3" fill="url(#gWagoOrange)" stroke="#9a3412" stroke-width="0.7"/>
                   <line x1="${12.5 + i * 23.5}" y1="22.8" x2="${20.5 + i * 23.5}" y2="22.8" stroke="#fed7aa" stroke-width="0.8" opacity="0.75"/>`
            }
          </g>
          <circle cx="${13 + i * 23.5}" cy="30" r="1.25" fill="${isOpen ? "#dc2626" : "#f97316"}"/>
          <circle cx="${20 + i * 23.5}" cy="30" r="1.25" fill="${isOpen ? "#dc2626" : "#f97316"}"/>
          <rect x="${9.5 + i * 23.5}" y="32.8" width="14" height="11" rx="1.2" fill="${isOpen ? "#fee2e2" : "#ffffff"}" stroke="${isOpen ? "#dc2626" : "#64748b"}" stroke-width="0.65"/>
          <text x="${cx}" y="40.8" text-anchor="middle" fill="${isOpen ? "#991b1b" : "#1b1a17"}" font-size="6.8" font-family="monospace" font-weight="800">${num}</text>
          ${ledCol ? `<circle cx="${cx}" cy="48.2" r="2.7" fill="${ledCol}" opacity="0.32"/><circle cx="${cx}" cy="48.2" r="1.7" fill="${ledCol}" stroke="#ffffff" stroke-width="0.4"/>` : `<circle cx="${cx}" cy="48.2" r="1.4" fill="#334155" opacity="0.25"/>`}
        `;
      }).join("");
      const bridgeHtml = Array.from({ length: 9 }, (_, i) => {
        const n = i + 1;
        const on = !!bridges[n];
        const x1 = 16.5 + i * 23.5;
        const x2 = x1 + 23.5;
        const mx = (x1 + x2) / 2;
        return `
          <g class="comp-action-btn tb-bridge-slot ${on ? "is-bridged" : ""}" data-action="tb-bridge" data-comp="${c.id}" data-idx="${n}">
            <title>${on ? `Peigne de pontage Poste 2 X22:${n}–${n + 1} posé — Cliquer pour retirer` : `Cliquer pour poser un peigne de pontage entre Poste 2 X22:${n} et ${n + 1}`}</title>
            <rect x="${mx - 4}" y="14.5" width="8" height="6.2" rx="1.5" fill="transparent"/>
            ${
              on
                ? `<rect x="${x1 - 1.5}" y="15.6" width="${x2 - x1 + 3}" height="3.6" rx="1.2" fill="url(#gWagoOrange)" stroke="#7c2d12" stroke-width="0.7"/>`
                : `<rect class="tb-bridge-hint" x="${mx - 3}" y="16.1" width="6" height="2.4" rx="0.8" fill="#475569" opacity="0.28"/>`
            }
          </g>`;
      }).join("");
      return `
        <rect x="0" y="12" width="6" height="38" rx="1.5" fill="#5d6875" stroke="#222830" stroke-width="1"/>
        <rect x="239" y="12" width="6" height="38" rx="1.5" fill="#5d6875" stroke="#222830" stroke-width="1"/>
        ${slices}
        ${bridgeHtml}
        <rect x="34" y="51" width="176" height="12" rx="3" fill="#eaf4f2" stroke="#bfe0da" stroke-width="0.8"/>
        <text x="122" y="59.5" text-anchor="middle" fill="#0f6b5e" font-size="7" font-family="monospace" font-weight="800">BORNIER X22 ↔ TABLEAU</text>
      `;
    },

    /* Bouton poussoir Schneider Harmony XB5 (photos 064/065/069/070 — tête 3D interactive même hors tension pour test Ω !) */
    btn: (c) => {
      const p = !!c.pressed;
      const cy = p ? 35.4 : 34;
      const capGrad = c.color === "#dc2626" ? "url(#gBtnRed)" : c.color === "#16a34a" ? "url(#gBtnGreen)" : c.color;
      return `
        <text x="48" y="10.5" text-anchor="middle" fill="#1b1a17" font-size="10" font-family="monospace" font-weight="800">${c.id}${c.latch ? " [V]" : ""}</text>
        <!-- Bloc contact arrière ZB5 anthracite + bague verte + cosses -->
        <rect x="19" y="24" width="58" height="20" rx="3" fill="url(#gTesysBody)" stroke="#181c20" stroke-width="1"/>
        <rect x="24" y="21" width="48" height="26" rx="4" fill="url(#gTesysGreen)" opacity="0.9"/>
        <line x1="14" y1="34" x2="24" y2="34" stroke="#94a3b8" stroke-width="2.4"/>
        <line x1="72" y1="34" x2="82" y2="34" stroke="#94a3b8" stroke-width="2.4"/>
        <!-- Collerette plastique noir-anthracite 3D Harmony XB5 -->
        <circle cx="48" cy="34.8" r="21.2" fill="rgba(0,0,0,0.2)"/>
        <circle cx="48" cy="34" r="21" fill="url(#gXb5Bezel)" stroke="#14181d" stroke-width="1.4"/>
        <circle cx="48" cy="34" r="17.5" fill="#181d23"/>
        <!-- Tête poussoir affleurante 3D INTERACTIVE (actif même hors tension pour testeur Ω !) -->
        <g class="comp-action-btn" data-action="btn-press" data-comp="${c.id}">
          <title>Bouton ${c.id} (${c.no ? "NO 13-14" : "NF 11-12"}) — Appuyer (ou Maj+clic pour maintenir, fonctionne aussi hors tension)</title>
          <circle cx="48" cy="${cy}" r="${p ? 14.5 : 16.3}" fill="${capGrad}" stroke="#14181d" stroke-width="1.1"/>
          <circle cx="48" cy="${cy}" r="${p ? 12.6 : 14.4}" fill="none" stroke="#ffffff" stroke-width="0.9" opacity="${p ? "0.14" : "0.28"}"/>
          <path d="M 37,${cy - 5} A 13,13 0 0,1 59,${cy - 5}" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" opacity="${p ? "0.18" : "0.38"}"/>
          ${c.sym === "I" ? `<line x1="48" y1="${cy - 6.2}" x2="48" y2="${cy + 6.2}" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>` : ""}
          ${c.sym === "O" ? `<circle cx="48" cy="${cy}" r="5.8" fill="none" stroke="#ffffff" stroke-width="2.4"/>` : ""}
        </g>
      `;
    },

    /* Arrêt d'urgence coup de poing Schneider Harmony XB5 XB5AS8445 (photo 075 — coup de poing + déverrouillage 1/4 de tour animé !) */
    au: (c) => {
      const p = !!c.pressed;
      const cy = p ? 35.4 : 34;
      const rHead = p ? 14.4 : 16.2;
      const twistDeg = p ? -45 : 0;
      const notches = Array.from({ length: 12 }, (_, i) => {
        const ang = ((i * 30 + twistDeg) * Math.PI) / 180;
        const nx = 48 + Math.cos(ang) * rHead;
        const ny = cy + Math.sin(ang) * rHead;
        return `<circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="1.5" fill="#8f1818"/>`;
      }).join("");
      return `
        <text x="48" y="10.5" text-anchor="middle" fill="#1b1a17" font-size="9.5" font-family="monospace" font-weight="800">${c.id}</text>
        <rect x="20" y="24" width="56" height="20" rx="3" fill="url(#gTesysBody)" stroke="#181c20" stroke-width="1"/>
        <line x1="14" y1="34" x2="24" y2="34" stroke="#94a3b8" stroke-width="2.4"/>
        <line x1="72" y1="34" x2="82" y2="34" stroke="#94a3b8" stroke-width="2.4"/>
        <!-- Collerette verte XB5 + embase jaune sécurité 3D -->
        <circle cx="48" cy="34.8" r="21.6" fill="rgba(0,0,0,0.2)"/>
        <circle cx="48" cy="34" r="21.5" fill="url(#gTesysGreen)" stroke="#14532d" stroke-width="0.9"/>
        <circle cx="48" cy="34" r="19.5" fill="url(#gYellowCollar)" stroke="#a16207" stroke-width="1.2"/>
        <!-- Tête champignon rouge crantée INTERACTIVE (actif même hors tension !) -->
        <g class="comp-action-btn" data-action="au-toggle" data-comp="${c.id}">
          <title>Arrêt d'urgence ${c.id} (${p ? "VERROUILLÉ — cliquer pour tourner 1/4 de tour et déverrouiller" : "Prêt — cliquer pour enclencher"})</title>
          ${notches}
          <circle cx="48" cy="${cy}" r="${rHead}" fill="url(#gBtnRed)" stroke="#7f1d1d" stroke-width="1.2"/>
          <path d="M 38,${cy - 5} A 11,11 0 0,1 58,${cy - 5}" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.32"/>
          <g transform="rotate(${twistDeg} 48 ${cy})">
            <path d="M 55,${cy - 3} A 8,8 0 1,1 45,${cy - 7}" fill="none" stroke="#6b1111" stroke-width="2" stroke-linecap="round"/>
            <polygon points="46,${cy - 10} 41.5,${cy - 6} 47.2,${cy - 4.5}" fill="#6b1111"/>
            <path d="M 55,${cy - 3.6} A 8,8 0 1,1 45,${cy - 7.6}" fill="none" stroke="#fca5a5" stroke-width="0.9" stroke-linecap="round" opacity="0.65"/>
          </g>
          ${p ? `<rect x="34" y="${cy + 2}" width="28" height="8.5" rx="2" fill="#7f1d1d" stroke="#fef08a" stroke-width="0.6"/><text x="48" y="${cy + 8.3}" text-anchor="middle" fill="#fef08a" font-size="6" font-weight="900">STOP</text>` : ""}
        </g>
      `;
    },

    /* Voyant LED Schneider Harmony XB5 (photos 071/072/073 — cabochon cylindrique translucide lumineux) */
    lamp: (c) => {
      const on = !!c.on;
      const lensGrad = c.color === "#16a34a" ? "url(#gBtnGreen)" : c.color === "#dc2626" ? "url(#gBtnRed)" : "url(#gBtnAmber)";
      return `
        <text x="48" y="10.5" text-anchor="middle" fill="#1b1a17" font-size="10" font-family="monospace" font-weight="800">${c.id}</text>
        <rect x="19" y="24" width="58" height="20" rx="3" fill="url(#gTesysBody)" stroke="#181c20" stroke-width="1"/>
        <rect x="25" y="21.5" width="46" height="25" rx="4" fill="url(#gTesysGreen)" opacity="0.85"/>
        <line x1="14" y1="34" x2="24" y2="34" stroke="#94a3b8" stroke-width="2.4"/>
        <line x1="72" y1="34" x2="82" y2="34" stroke="#94a3b8" stroke-width="2.4"/>
        ${on ? `<circle cx="48" cy="34" r="26" fill="${c.color}" opacity="0.45" filter="url(#lampGlow)"/>` : ""}
        <circle cx="48" cy="34" r="20.4" fill="url(#gXb5Bezel)" stroke="#14181d" stroke-width="1.3"/>
        <circle cx="48" cy="34" r="18" fill="${lensGrad}" fill-opacity="${on ? "1" : "0.52"}" stroke="${on ? "#ffffff" : "#1f252c"}" stroke-width="${on ? "1.1" : "1.2"}"/>
        <circle cx="48" cy="34" r="15.2" fill="none" stroke="#ffffff" stroke-width="${on ? "1.7" : "1"}" opacity="${on ? "0.8" : "0.35"}"/>
        <circle cx="48" cy="34" r="11" fill="${on ? "#ffffff" : "#000000"}" fill-opacity="${on ? "0.36" : "0.18"}"/>
        ${on ? `<circle cx="48" cy="34" r="5.8" fill="#ffffff" fill-opacity="0.72"/>` : ""}
        <path d="M 37,27 A 13,13 0 0,1 57,24.5" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="${on ? "0.88" : "0.48"}"/>
      `;
    },

    /* Moteur Asynchrone Triphasé TEFC 3D + Ampèremètre temps réel */
    motor3: (c) => {
      const run = c.dir !== 0;
      const isFault = c.mode && c.mode.includes("DÉFAUT");
      const modeCol = isFault ? "#dc2626" : run ? "#0f6b5e" : "#57534c";
      const curA = Number(c.currentA || 0);
      const peakA = Number(c.peakA || 0);
      const barPct = Math.min(100, (curA / 45) * 100);
      const barCol = curA > 22 ? "#dc2626" : curA > 10 ? "#d97706" : "#0f6b5e";
      const fins = [61, 67, 73, 79, 85, 91, 97, 103, 109]
        .map((y) => `<line x1="42" y1="${y}" x2="122" y2="${y}" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" opacity="0.75"/>`)
        .join("");
      return `
        <rect x="4" y="5" width="262" height="172" rx="12" fill="rgba(18,22,27,0.1)"/>
        <rect x="2" y="2" width="262" height="172" rx="12" fill="#fbfaf7" stroke="#2b2d31" stroke-width="1.6"/>
        <rect x="10" y="10" width="246" height="23" rx="5" fill="#edf0f3"/>
        <text x="18" y="25" fill="#1b1a17" font-size="9" font-family="monospace" font-weight="800">MOTEUR 3~ / ${c.id}</text>
        <text x="248" y="25" text-anchor="end" fill="${modeCol}" font-size="9" font-family="monospace" font-weight="800">${c.mode || "ARRÊT"}</text>

        <!-- Boîte à bornes supérieure + presse-étoupe -->
        <rect x="64" y="40" width="38" height="14" rx="2.5" fill="url(#gHagerBody)" stroke="#334155" stroke-width="1.3"/>
        <rect x="62" y="38" width="42" height="5" rx="1.5" fill="#94a3b8" stroke="#334155" stroke-width="1"/>
        <rect x="102" y="43" width="7" height="7" rx="1.5" fill="#64748b" stroke="#334155" stroke-width="0.9"/>

        <!-- Capot ventilateur arrière -->
        <path d="M 38,55 L 24,60 Q 16,64 16,85 Q 16,106 24,110 L 38,115 Z" fill="url(#gMotorBody)" stroke="#1e293b" stroke-width="1.4"/>
        ${[68, 76, 85, 94, 102].map((y) => `<line x1="20" y1="${y}" x2="32" y2="${y}" stroke="#1e293b" stroke-width="1.7" stroke-linecap="round"/>`).join("")}

        <!-- Carcasse statorique 3D à ailettes -->
        <rect x="38" y="53" width="88" height="64" rx="6" fill="url(#gMotorBody)" stroke="#1e293b" stroke-width="1.5"/>
        ${fins}
        <rect x="64" y="75" width="36" height="18" rx="1.5" fill="#f1f5f9" stroke="#1e293b" stroke-width="0.9"/>
        <text x="82" y="83" text-anchor="middle" fill="#1b1a17" font-size="5.5" font-family="monospace" font-weight="800">400V 50Hz</text>
        <text x="82" y="90" text-anchor="middle" fill="#0f6b5e" font-size="5.5" font-family="monospace" font-weight="800">In 7.2A</text>

        <!-- Flasque avant + arbre acier brillant -->
        <path d="M 126,55 L 136,61 L 136,109 L 126,115 Z" fill="url(#gMotorBody)" stroke="#1e293b" stroke-width="1.4"/>
        <rect x="136" y="78" width="20" height="14" rx="2" fill="url(#gShaftSteel)" stroke="#334155" stroke-width="1.2"/>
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
