/**
 * shared/assets/indus/images.js — Dessins vectoriels haute fidélité inspirés des photos
 * réelles du matériel industriel (Hager CDA 440E / MWN 206A / BA760040G, Schneider TeSys
 * LC1D09 / LADT0 / LRD08, Harmony XB5, Wago TOPJOB S 2002/2006, Legrand 035960 / 375-13,
 * presse-étoupe OBO M20, rail DIN Huppertz) pour Labos 07, 08 et 09.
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

  // Goulottes à peignes Hager BA760040G (PVC gris clair RAL 7035 avec dents de peigne régulières)
  const hComb = (x1, x2, cy) => {
    let s = `<rect x="${x1}" y="${cy - 13}" width="${x2 - x1}" height="26" rx="2" fill="#d3d8de" stroke="#7c8692" stroke-width="1.1"/>
             <rect x="${x1 + 2}" y="${cy - 8.5}" width="${x2 - x1 - 4}" height="17" fill="#bac1ca"/>
             <line x1="${x1 + 2}" y1="${cy - 7.5}" x2="${x2 - 2}" y2="${cy - 7.5}" stroke="#8d96a2" stroke-width="0.7"/>`;
    for (let x = x1 + 9; x < x2 - 8; x += 13) {
      s += `<rect x="${x}" y="${cy - 13}" width="6.5" height="5.2" rx="0.6" fill="#edf0f3" stroke="#8d96a2" stroke-width="0.65"/>
            <rect x="${x}" y="${cy + 7.8}" width="6.5" height="5.2" rx="0.6" fill="#edf0f3" stroke="#8d96a2" stroke-width="0.65"/>`;
    }
    return s;
  };
  const vComb = (cx, y1, y2) => {
    let s = `<rect x="${cx - 13}" y="${y1}" width="26" height="${y2 - y1}" rx="2" fill="#d3d8de" stroke="#7c8692" stroke-width="1.1"/>
             <rect x="${cx - 8.5}" y="${y1 + 2}" width="17" height="${y2 - y1 - 4}" fill="#bac1ca"/>
             <line x1="${cx - 7.5}" y1="${y1 + 2}" x2="${cx - 7.5}" y2="${y2 - 2}" stroke="#8d96a2" stroke-width="0.7"/>`;
    for (let y = y1 + 15; y < y2 - 14; y += 13) {
      s += `<rect x="${cx - 13}" y="${y}" width="5.2" height="6.5" rx="0.6" fill="#edf0f3" stroke="#8d96a2" stroke-width="0.65"/>
            <rect x="${cx + 7.8}" y="${y}" width="5.2" height="6.5" rx="0.6" fill="#edf0f3" stroke="#8d96a2" stroke-width="0.65"/>`;
    }
    return s;
  };

  // Rail DIN Omega symétrique perforé M6 (HUPPERTZ TS35F6)
  const dinRail = (y, label) => {
    let slots = "";
    for (let x = 408; x < 1072; x += 32) {
      slots += `<rect x="${x}" y="${y - 3.6}" width="17" height="7.2" rx="3.4" fill="#6f7782" stroke="#47505a" stroke-width="0.7"/>
                <rect x="${x + 1}" y="${y - 2.6}" width="15" height="5.2" rx="2.4" fill="#8b939e"/>`;
    }
    return `
      <g>
        <!-- Ailes extérieures profil Omega -->
        <rect x="394" y="${y - 13}" width="692" height="26" rx="1.8" fill="#b4bcc6" stroke="#626b75" stroke-width="1.1"/>
        <!-- Rebord métallique brillant -->
        <rect x="394" y="${y - 11.5}" width="692" height="2.4" fill="#e5e9ee"/>
        <rect x="394" y="${y + 9.2}" width="692" height="2.3" fill="#8f98a3"/>
        <!-- Fond central acier galvanisé -->
        <rect x="394" y="${y - 8.5}" width="692" height="17" fill="#ced5dd" stroke="#7c8591" stroke-width="0.8"/>
        <line x1="395" y1="${y - 6.8}" x2="1085" y2="${y - 6.8}" stroke="#eef1f5" stroke-width="0.9"/>
        ${slots}
        <text x="1082" y="${y - 17}" text-anchor="end" fill="#6f7782" font-size="8.5" font-family="monospace" font-weight="700">${label}</text>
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
            `<rect x="${tx}" y="${ty}" width="26" height="9" rx="4.5" fill="#d5dae0" stroke="#7c8692" stroke-width="1"/>
             <circle cx="${tx + 13}" cy="${ty + 4.5}" r="2" fill="#f3f4f6" stroke="#7c8692" stroke-width="0.7"/>`
        )
        .join("")}
      <rect x="${boxX + 3}" y="${boxY + 4}" width="${boxW}" height="${boxH}" rx="13" fill="rgba(24,23,21,0.1)"/>
      <!-- Coque grise Legrand RAL 7035 -->
      <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="13" fill="#dcdfe4" stroke="#475569" stroke-width="1.7"/>
      <!-- Joint d'étanchéité IP65 noir périmétrique (photo Legrand ouvert) -->
      <rect x="${boxX + 6}" y="${boxY + 6}" width="${boxW - 12}" height="${boxH - 12}" rx="9.5" fill="#ebedf0" stroke="#2e353d" stroke-width="2.4"/>
      <rect x="${boxX + 12}" y="${boxY + 12}" width="${boxW - 24}" height="${boxH - 24}" rx="6.5" fill="#f6f7f9" stroke="#cbd5e1" stroke-width="0.9"/>
      <!-- 2 charnières noires à gauche + 2 vis quart-de-tour à droite -->
      ${[boxY + 12, boxY + boxH - 24]
        .map(
          (hy) =>
            `<rect x="${boxX + 1}" y="${hy}" width="11" height="12" rx="2.5" fill="#2e353d" stroke="#181c20" stroke-width="0.9"/>
             <line x1="${boxX + 4}" y1="${hy + 3}" x2="${boxX + 4}" y2="${hy + 9}" stroke="#64748b" stroke-width="0.9"/>`
        )
        .join("")}
      ${[boxY + 13, boxY + boxH - 13]
        .map(
          (vy) =>
            `<circle cx="${boxX + boxW - 13}" cy="${vy}" r="5.2" fill="#e2e6eb" stroke="#475569" stroke-width="1.1"/>
             <line x1="${boxX + boxW - 15.8}" y1="${vy}" x2="${boxX + boxW - 10.2}" y2="${vy}" stroke="#334155" stroke-width="1.2"/>`
        )
        .join("")}
      <!-- Entête étiquette gravée Poste 2 -->
      <rect x="${boxX + 24}" y="${boxY + 16}" width="${boxW - 48}" height="22" rx="4" fill="#e5e8ec" stroke="#c3cad3" stroke-width="0.9"/>
      <text x="${boxX + 32}" y="${boxY + 30.5}" fill="#1b1a17" font-size="9.5" font-family="monospace" font-weight="800">POSTE 2 · COMMANDE</text>
      <text x="${boxX + boxW - 32}" y="${boxY + 30.5}" text-anchor="end" fill="#0f6b5e" font-size="8.2" font-family="monospace" font-weight="700">LEGRAND IP65</text>
      <!-- Rail DIN interne miniature sous X22 -->
      <rect x="${boxX + 16}" y="${boxY + 334}" width="${boxW - 32}" height="16" rx="2" fill="#cfd5dd" stroke="#7c8591" stroke-width="0.9"/>
      <!-- Presse-étoupe OBO Bettermann M20x1.5 gris strié en bas du boîtier -->
      <rect x="${boxX + boxW / 2 - 17}" y="${boxY + boxH - 5}" width="34" height="8" rx="1.8" fill="#aeb6c0" stroke="#475569" stroke-width="1.1"/>
      <rect x="${boxX + boxW / 2 - 14}" y="${boxY + boxH + 3}" width="28" height="10" rx="2.5" fill="#cfd5dc" stroke="#475569" stroke-width="1.1"/>
      ${[-9, -6, -3, 3, 6, 9]
        .map(
          (dx) =>
            `<line x1="${boxX + boxW / 2 + dx}" y1="${boxY + boxH + 4.5}" x2="${boxX + boxW / 2 + dx}" y2="${boxY + boxH + 11.5}" stroke="#7c8692" stroke-width="0.8"/>`
        )
        .join("")}
      <rect x="${boxX + boxW / 2 - 10}" y="${boxY + boxH + 12}" width="20" height="4.5" rx="2" fill="#b7bfc8" stroke="#475569" stroke-width="0.9"/>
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
      <text x="${panelX + 18}" y="${panelY + 17}" fill="#57534c" font-size="9.5" font-family="monospace" font-weight="700">PLATINE INDUSTRIELLE · RAILS DIN &amp; GOULOTTES HAGER</text>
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
  // Puits de vis réaliste (chrome Pozidriv pour Hager MWN / Schneider TeSys, bronze pour Hager CDA 440E)
  const screwPocket = (cx, cy, r = 4.6, variant = "chrome") => {
    const isBronze = variant === "bronze";
    const headFill = isBronze ? "#a5834e" : "#cfd6de";
    const headRim = isBronze ? "#5c431f" : "#64707d";
    const slotCol = isBronze ? "#3a2910" : "#3a434d";
    const shine = isBronze ? "#dfc18c" : "#f1f5f9";
    return `
      <circle cx="${cx}" cy="${cy}" r="${(r + 2.3).toFixed(1)}" fill="#1f252c" stroke="#47525e" stroke-width="0.7"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${headFill}" stroke="${headRim}" stroke-width="0.8"/>
      <path d="M ${(cx - r * 0.55).toFixed(1)},${(cy - r * 0.55).toFixed(1)} A ${r},${r} 0 0,1 ${(cx + r * 0.45).toFixed(1)},${(cy - r * 0.6).toFixed(1)}" fill="none" stroke="${shine}" stroke-width="1" stroke-linecap="round" opacity="0.75"/>
      <line x1="${(cx - r * 0.65).toFixed(1)}" y1="${cy}" x2="${(cx + r * 0.65).toFixed(1)}" y2="${cy}" stroke="${slotCol}" stroke-width="1.25" stroke-linecap="round"/>
      <line x1="${cx}" y1="${(cy - r * 0.65).toFixed(1)}" x2="${cx}" y2="${(cy + r * 0.65).toFixed(1)}" stroke="${slotCol}" stroke-width="1.25" stroke-linecap="round"/>
    `;
  };

  return {
    /* Différentiel Hager CDA 440E (photo 001 : boîtier gris-blanc, bande bleue Hager, bouton Test bleu rectangulaire, manette grise à gauche, porte-étiquette bleu translucide) */
    diff: (c) => {
      const cl = !!c.closed;
      return `
        <rect x="4" y="9" width="108" height="106" rx="5" fill="rgba(24,23,21,0.12)"/>
        <!-- Corps modulaire Hager gris très clair -->
        <rect x="2" y="7" width="108" height="106" rx="4.5" fill="#e6e9ed" stroke="#4a5562" stroke-width="1.4"/>
        <!-- Rainures de modules (4P visuel) -->
        <line x1="30" y1="7" x2="30" y2="113" stroke="#d0d5dc" stroke-width="0.7"/>
        <line x1="56" y1="7" x2="56" y2="113" stroke="#d0d5dc" stroke-width="0.7"/>
        <line x1="82" y1="7" x2="82" y2="113" stroke="#d0d5dc" stroke-width="0.7"/>
        <!-- Épaulements bornes haut & bas + puits de vis bronze -->
        <rect x="2" y="7" width="108" height="20" rx="3.5" fill="#dce0e6" stroke="#9aa3ae" stroke-width="0.8"/>
        <rect x="2" y="93" width="108" height="20" rx="3.5" fill="#dce0e6" stroke="#9aa3ae" stroke-width="0.8"/>
        ${screwPocket(32, 16, 4.3, "bronze")}
        ${screwPocket(80, 16, 4.3, "bronze")}
        ${screwPocket(32, 104, 4.3, "bronze")}
        ${screwPocket(80, 104, 4.3, "bronze")}

        <!-- Plastron avant surélevé Hager -->
        <rect x="4" y="27" width="104" height="66" rx="2.5" fill="#f3f5f8" stroke="#aeb6c0" stroke-width="0.9"/>
        <!-- Logo hager + bande bleue emblématique Hager -->
        <text x="8" y="36.5" fill="#0077be" font-size="7.8" font-weight="900" letter-spacing="-0.2">hager</text>
        <rect x="35" y="31.5" width="69" height="4.2" rx="0.8" fill="#0082c8"/>
        <!-- Référence CDA 440E + calibre + repère composant -->
        <text x="8" y="45" fill="#525d69" font-size="6.4" font-family="monospace" font-weight="700">CDA 440E</text>
        <text x="45" y="45" fill="#64707d" font-size="5.8" font-family="monospace">40A·30mA</text>
        <rect x="85" y="37.5" width="19" height="9.5" rx="2" fill="#e2e8f0" stroke="#94a3b8" stroke-width="0.7"/>
        <text x="94.5" y="44.5" text-anchor="middle" fill="#1b1a17" font-size="7" font-family="monospace" font-weight="900">${c.id}</text>

        <!-- Fenêtre d'état mécanique fine sous CDA 440E -->
        <rect x="8" y="48.5" width="22" height="4.5" rx="1" fill="#334155" stroke="#94a3b8" stroke-width="0.6"/>
        <rect x="9.5" y="49.5" width="19" height="2.5" rx="0.6" fill="${cl ? "#16a34a" : "#dc2626"}"/>

        <!-- Bouton TEST rectangulaire bleu Hager (photo 001) -->
        <rect x="47" y="47" width="24" height="11" rx="2" fill="#006db3" stroke="#004d80" stroke-width="0.9"/>
        <rect x="48" y="47.8" width="22" height="3.2" rx="1" fill="#2ea0e6" opacity="0.85"/>
        <text x="59" y="55.3" text-anchor="middle" fill="#0b3554" font-size="7.2" font-weight="900">T</text>

        <!-- Zone centrale bombée : manette grise Hager à gauche + schéma gravé à droite -->
        <rect x="4" y="60" width="104" height="21" fill="#e8ecef" stroke="#c3cad3" stroke-width="0.7"/>
        <!-- Manette basculante grise gauche (photo 001) -->
        <rect x="11" y="61.5" width="24" height="18" rx="2.5" fill="#cbd2da" stroke="#7c8692" stroke-width="0.8"/>
        ${
          cl
            ? `<rect x="13" y="62.2" width="20" height="8.5" rx="2" fill="#9ca4ae" stroke="#525d69" stroke-width="0.9"/>
               <rect x="14" y="62.8" width="18" height="2.4" rx="1" fill="#cfd6de"/>
               <rect x="14" y="72.5" width="18" height="5.5" rx="1.2" fill="#16a34a"/>
               <text x="23" y="77.2" text-anchor="middle" fill="#ffffff" font-size="6" font-weight="900">I</text>`
            : `<rect x="14" y="62.5" width="18" height="5.5" rx="1.2" fill="#dc2626"/>
               <text x="23" y="67.2" text-anchor="middle" fill="#ffffff" font-size="6" font-weight="900">O</text>
               <rect x="13" y="70" width="20" height="8.5" rx="2" fill="#9ca4ae" stroke="#525d69" stroke-width="0.9"/>
               <rect x="14" y="75.8" width="18" height="2.2" rx="1" fill="#cfd6de"/>`
        }
        <!-- Schéma interne gravé discret + symbole Type A (photo 001) -->
        <g stroke="#7c8692" stroke-width="0.8" fill="none">
          <line x1="48" y1="63" x2="48" y2="77"/>
          <line x1="56" y1="63" x2="56" y2="77"/>
          <line x1="64" y1="63" x2="64" y2="77"/>
          <line x1="45" y1="70" x2="72" y2="70" stroke-dasharray="2 1.5"/>
          <rect x="72" y="66.5" width="7" height="7" rx="0.8"/>
          <rect x="86" y="69" width="13" height="8" rx="1"/>
          <path d="M 88,74 Q 90,71 92.5,74 Q 95,77 97,74" stroke-width="0.85"/>
        </g>
        <text x="92.5" y="67.2" text-anchor="middle" fill="#64707d" font-size="6.8" font-weight="800">A</text>

        <!-- Volet porte-étiquette bleu ciel translucide Hager en bas de façade (photo 001) -->
        <rect x="6" y="81.5" width="100" height="10.5" rx="1.8" fill="#7dc6e6" fill-opacity="0.46" stroke="#5eaed1" stroke-width="0.9"/>
        <line x1="8" y1="83.3" x2="104" y2="83.3" stroke="#ffffff" stroke-width="1.2" opacity="0.75"/>
        <text x="56" y="89.2" text-anchor="middle" fill="#1e4f68" font-size="5.8" font-family="monospace" font-weight="800">DIFFÉRENTIEL 30 mA</text>
      `;
    },

    /* Disjoncteur Magnétothermique 2P Hager MWN 206A C6 (photo 002 : boîtier 2 modules gris-blanc, bande bleue + :hager, manette grise crantée, porte-étiquette bleu translucide) */
    mcb: (c) => {
      const cl = !!c.closed;
      return `
        <rect x="4" y="9" width="80" height="106" rx="5" fill="rgba(24,23,21,0.12)"/>
        <!-- Corps 2 modules Hager gris très clair -->
        <rect x="2" y="7" width="80" height="106" rx="4.5" fill="#e6e9ed" stroke="#4a5562" stroke-width="1.4"/>
        <!-- Rainure centrale séparant les 2 pôles -->
        <line x1="42" y1="7" x2="42" y2="113" stroke="#bcc4ce" stroke-width="1"/>
        <!-- Zones bornes haut & bas + puits de vis chrome (photo 002) -->
        <rect x="2" y="7" width="80" height="20" rx="3.5" fill="#dce0e6" stroke="#9aa3ae" stroke-width="0.8"/>
        <rect x="2" y="93" width="80" height="20" rx="3.5" fill="#dce0e6" stroke="#9aa3ae" stroke-width="0.8"/>
        ${screwPocket(24, 16, 4.3, "chrome")}
        ${screwPocket(60, 16, 4.3, "chrome")}
        ${screwPocket(24, 104, 4.3, "chrome")}
        ${screwPocket(60, 104, 4.3, "chrome")}

        <!-- Plastron avant Hager MWN 206A -->
        <rect x="4" y="27" width="76" height="66" rx="2.5" fill="#f3f5f8" stroke="#aeb6c0" stroke-width="0.9"/>
        <line x1="42" y1="27" x2="42" y2="93" stroke="#d5dbe2" stroke-width="0.8"/>
        <!-- Bande bleue Hager à gauche + :hager à droite (exactement comme photo 002) -->
        <rect x="7" y="31.5" width="42" height="4.2" rx="0.8" fill="#0082c8"/>
        <text x="77" y="36.3" text-anchor="end" fill="#0077be" font-size="7.4" font-weight="900" letter-spacing="-0.2">:hager</text>

        <!-- Marquages MWN 206A / C6 + badge repère -->
        <text x="8" y="45" fill="#525d69" font-size="6.4" font-family="monospace" font-weight="800">MWN 206A</text>
        <text x="8" y="53" fill="#334155" font-size="7.2" font-family="monospace" font-weight="900">C6</text>
        <rect x="57" y="40" width="20" height="10" rx="2" fill="#e2e8f0" stroke="#94a3b8" stroke-width="0.7"/>
        <text x="67" y="47.3" text-anchor="middle" fill="#1b1a17" font-size="7.2" font-family="monospace" font-weight="900">${c.id}</text>

        <!-- Manette jumelée 2P grise crantée Hager (photo 002) -->
        <rect x="9" y="57" width="66" height="23" rx="3" fill="#dde2e8" stroke="#9aa3ae" stroke-width="0.85"/>
        <!-- Tambours cylindriques des 2 pôles -->
        <rect x="14" y="59" width="22" height="19" rx="2" fill="#c7cfd8" stroke="#85909d" stroke-width="0.7"/>
        <rect x="48" y="59" width="22" height="19" rx="2" fill="#c7cfd8" stroke="#85909d" stroke-width="0.7"/>
        ${
          cl
            ? `<!-- Manette en position HAUTE (I · ON) -->
               <rect x="11" y="58.5" width="62" height="9.5" rx="2.2" fill="#949da8" stroke="#47525e" stroke-width="1"/>
               <rect x="12" y="59.3" width="60" height="2.4" rx="1" fill="#c7cfd8"/>
               ${[20, 31, 42, 53, 64].map((x) => `<line x1="${x}" y1="60" x2="${x}" y2="67" stroke="#64707d" stroke-width="0.7"/>`).join("")}
               <rect x="16" y="70.5" width="18" height="6" rx="1.2" fill="#16a34a"/>
               <rect x="50" y="70.5" width="18" height="6" rx="1.2" fill="#16a34a"/>
               <text x="25" y="75.3" text-anchor="middle" fill="#ffffff" font-size="5.8" font-weight="900">I</text>
               <text x="59" y="75.3" text-anchor="middle" fill="#ffffff" font-size="5.8" font-weight="900">I</text>`
            : `<!-- Manette en position BASSE (O · OFF) -->
               <rect x="16" y="60" width="18" height="6" rx="1.2" fill="#dc2626"/>
               <rect x="50" y="60" width="18" height="6" rx="1.2" fill="#dc2626"/>
               <text x="25" y="64.8" text-anchor="middle" fill="#ffffff" font-size="5.8" font-weight="900">O</text>
               <text x="59" y="64.8" text-anchor="middle" fill="#ffffff" font-size="5.8" font-weight="900">O</text>
               <rect x="11" y="68.5" width="62" height="9.5" rx="2.2" fill="#949da8" stroke="#47525e" stroke-width="1"/>
               <rect x="12" y="75" width="60" height="2.2" rx="1" fill="#c7cfd8"/>
               ${[20, 31, 42, 53, 64].map((x) => `<line x1="${x}" y1="69.5" x2="${x}" y2="76.5" stroke="#64707d" stroke-width="0.7"/>`).join("")}`
        }

        <!-- Volet porte-étiquette bleu translucide Hager (photo 002) -->
        <rect x="6" y="81.5" width="72" height="10.5" rx="1.8" fill="#7dc6e6" fill-opacity="0.46" stroke="#5eaed1" stroke-width="0.9"/>
        <line x1="8" y1="83.3" x2="76" y2="83.3" stroke="#ffffff" stroke-width="1.2" opacity="0.75"/>
      `;
    },

    /* Contacteur Schneider Electric TeSys LC1D09 (photo 050/051 : boîtier gris anthracite foncé, bandeau vert Schneider TeSys, capot fumé Control, QR code bas gauche, vis chrome) */
    contactor: (c) => {
      const on = !!c.on;
      const xs = [18, 50, 82, 114];
      const topScrews = xs.map((x) => screwPocket(x, 16, 4.3, "chrome")).join("");
      const botScrews = xs.map((x) => screwPocket(x, 110, 4.3, "chrome")).join("");
      const fins = [34, 66, 98]
        .map(
          (x) =>
            `<rect x="${x - 1.6}" y="7" width="3.2" height="20" rx="0.6" fill="#4b5563" stroke="#222830" stroke-width="0.65"/>
             <rect x="${x - 1.6}" y="99" width="3.2" height="20" rx="0.6" fill="#4b5563" stroke="#222830" stroke-width="0.65"/>`
        )
        .join("");
      return `
        <rect x="4" y="9" width="128" height="112" rx="6" fill="rgba(15,18,22,0.18)"/>
        <!-- Corps principal Schneider TeSys gris anthracite foncé (photo 050) -->
        <rect x="2" y="7" width="128" height="112" rx="5" fill="#373f47" stroke="#181c20" stroke-width="1.5"/>
        <!-- Épaulements latéraux moulés anthracite -->
        <rect x="2" y="28" width="6" height="70" fill="#2c333b" stroke="#1f252c" stroke-width="0.7"/>
        <rect x="124" y="28" width="6" height="70" fill="#2c333b" stroke="#1f252c" stroke-width="0.7"/>
        <!-- Étages bornes haut et bas + cloisons isolantes + vis chrome -->
        <rect x="4" y="8" width="124" height="20" rx="3" fill="#2b323a"/>
        <rect x="4" y="98" width="124" height="20" rx="3" fill="#2b323a"/>
        ${topScrews}
        ${botScrews}
        ${fins}

        <!-- Bande intermédiaire supérieure LC1 D09 (sérigraphie blanche sur anthracite) -->
        <rect x="8" y="28" width="116" height="11" fill="#373f47"/>
        <text x="12" y="36" fill="#e2e8f0" font-size="7.2" font-family="monospace" font-weight="800">LC1 D09</text>
        <text x="119" y="36" text-anchor="end" fill="#94a3b8" font-size="5.8" font-family="monospace" font-weight="700">13 NO · 21 NC</text>

        <!-- Capot avant Schneider Electric TeSys (bandeau vert + vitre fumée noire Control) -->
        <rect x="9" y="39" width="114" height="46" rx="4.5" fill="#1b2026" stroke="#111519" stroke-width="1.3"/>
        <!-- Bandeau vert Schneider Electric -->
        <path d="M 10,43.5 Q 10,40 13.5,40 L 118.5,40 Q 122,40 122,43.5 L 122,52 L 10,52 Z" fill="#009530"/>
        <line x1="12" y1="41.4" x2="120" y2="41.4" stroke="#34d366" stroke-width="0.9" opacity="0.65"/>
        <text x="15" y="48.8" fill="#ffffff" font-size="8" font-weight="800" letter-spacing="0.1">TeSys</text>
        <text x="86" y="47.2" text-anchor="end" fill="#e8fce8" font-size="5.6" font-weight="700">Schneider</text>
        <text x="86" y="51.2" text-anchor="end" fill="#bbf7d0" font-size="4.4" font-weight="600">Electric</text>
        <!-- Repère composant KM1/KM2/KM3 haute lisibilité -->
        <rect x="90" y="41.5" width="29" height="9" rx="2" fill="#ffffff"/>
        <text x="104.5" y="48.3" text-anchor="middle" fill="#1b1a17" font-size="7.4" font-family="monospace" font-weight="900">${c.id}</text>

        <!-- Vitre fumée noire Control + fenêtre plongeur électromagnétique -->
        <rect x="12" y="53" width="108" height="30" rx="2.5" fill="#171b20" stroke="#2c343d" stroke-width="0.8"/>
        <!-- Reflet diagonal subtil sur le capot fumé -->
        <path d="M 14,54 L 44,54 L 28,82 L 14,82 Z" fill="#ffffff" opacity="0.045"/>
        <text x="16" y="62.5" fill="#cbd5e1" font-size="6.4" font-weight="700">Control</text>
        <text x="16" y="71.5" fill="${on ? "#34d399" : "#64748b"}" font-size="5.8" font-family="monospace" font-weight="800">${on ? "● ACTIF" : "○ REPOS"}</text>
        <text x="16" y="79" fill="#64748b" font-size="5.4" font-family="monospace">A1–A2</text>

        <!-- Fenêtre interne du plongeur mobile (s'enfonce et s'illumine en vert quand excité) -->
        <rect x="57" y="56.5" width="58" height="23" rx="2.5" fill="#0d1014" stroke="#363f49" stroke-width="0.9"/>
        <rect x="${on ? 63 : 60}" y="${on ? 60 : 58.5}" width="${on ? 46 : 52}" height="${on ? 16 : 19}" rx="2" fill="${on ? "#10b981" : "#3a434e"}" stroke="${on ? "#047857" : "#1f252c"}" stroke-width="1"/>
        <line x1="66" y1="68" x2="106" y2="68" stroke="${on ? "#064e3b" : "#1f252c"}" stroke-width="1.3"/>
        <text x="86" y="${on ? 66.5 : 65.8}" text-anchor="middle" fill="${on ? "#ffffff" : "#cbd5e1"}" font-size="6.5" font-family="monospace" font-weight="900">${on ? "COLLÉ" : "OUVERT"}</text>

        <!-- QR code blanc stylisé en bas à gauche + légende contacts (fidèle photo 050) -->
        <rect x="11" y="86.5" width="10" height="10" rx="1" fill="#e2e8f0"/>
        <rect x="12.2" y="87.7" width="2.8" height="2.8" fill="#1b2026"/>
        <rect x="17" y="87.7" width="2.8" height="2.8" fill="#1b2026"/>
        <rect x="12.2" y="92.5" width="2.8" height="2.8" fill="#1b2026"/>
        <rect x="16.2" y="91.8" width="1.6" height="1.6" fill="#1b2026"/>
        <rect x="18.3" y="93.5" width="1.5" height="1.8" fill="#1b2026"/>
        <text x="76" y="94" text-anchor="middle" fill="#cbd5e1" font-size="5.4" font-family="monospace" font-weight="700">13-14 NO · 21-22 NC · 33-34 NO</text>
      `;
    },

    /* Bloc temporisé travail Schneider Electric TeSys LADT0 (photo 053 : corps anthracite foncé, grande molette noire à arc blanc 0,3–3s, flèches blanches -/+ en haut, vis chrome) */
    timer: (c) => {
      const on = !!c.on;
      const done = !!c.timedOut;
      const pct = c.delay > 0 ? Math.min(1, (c.elapsed || 0) / c.delay) : 0;
      const dialDeg = -135 + ((c.delay - 0.5) / 9.5) * 270;
      const cx = 58;
      const cy = 63;
      const rOuter = 24;
      const rArc = 19.6;
      const circ = 2 * Math.PI * (rOuter + 2.4);
      const dashOff = circ * (1 - pct);

      return `
        <rect x="4" y="9" width="112" height="112" rx="6" fill="rgba(15,18,22,0.18)"/>
        <!-- Corps anthracite foncé Schneider LADT0 (photo 053) -->
        <rect x="2" y="7" width="112" height="112" rx="5" fill="#373f47" stroke="#181c20" stroke-width="1.5"/>
        <!-- Étages bornes haut & bas + vis chrome (A1, 55, 67 / A2, 56, 68) -->
        <rect x="4" y="8" width="108" height="20" rx="3" fill="#2b323a"/>
        <rect x="4" y="98" width="108" height="20" rx="3" fill="#2b323a"/>
        ${[22, 58, 94].map((x) => screwPocket(x, 16, 4.2, "chrome") + screwPocket(x, 110, 4.2, "chrome")).join("")}
        <!-- Cloisons moulées latérales -->
        <rect x="39" y="7" width="3" height="19" fill="#4b5563"/>
        <rect x="74" y="7" width="3" height="19" fill="#4b5563"/>
        <rect x="39" y="100" width="3" height="19" fill="#4b5563"/>
        <rect x="74" y="100" width="3" height="19" fill="#4b5563"/>

        <!-- Sérigraphie blanche flèches -  ◄ ▼ ►  + au-dessus du cadran (photo 053) -->
        <text x="27" y="36" text-anchor="middle" fill="#e2e8f0" font-size="9" font-weight="900">−</text>
        <path d="M 48,32.5 L 36,34.5 L 44,30.5 Z" fill="#e2e8f0"/>
        <polygon points="58,36.5 55.2,31 60.8,31" fill="#ffffff"/>
        <path d="M 68,32.5 L 80,34.5 L 72,30.5 Z" fill="#e2e8f0"/>
        <text x="89" y="36" text-anchor="middle" fill="#e2e8f0" font-size="9" font-weight="900">+</text>

        <!-- Badge repère KT1 + mentions NC / NO blanches -->
        <rect x="7" y="29" width="18" height="9" rx="2" fill="#ffffff"/>
        <text x="16" y="36" text-anchor="middle" fill="#1b1a17" font-size="6.6" font-family="monospace" font-weight="900">${c.id}</text>
        <text x="12" y="47" fill="#cbd5e1" font-size="5.6" font-family="monospace" font-weight="700">NC</text>
        <text x="104" y="47" text-anchor="end" fill="#cbd5e1" font-size="5.6" font-family="monospace" font-weight="700">NO</text>

        <!-- Anneau de progression temps réel autour de la molette -->
        <circle cx="${cx}" cy="${cy}" r="${rOuter + 2.4}" fill="none" stroke="#222830" stroke-width="2.6"/>
        <circle cx="${cx}" cy="${cy}" r="${rOuter + 2.4}" fill="none" stroke="${done ? "#10b981" : on ? "#f59e0b" : "transparent"}" stroke-width="2.6"
          stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOff.toFixed(1)}" transform="rotate(-90 ${cx} ${cy})" stroke-linecap="round"/>

        <!-- Grande molette circulaire noire LADT0 (photo 053) -->
        <circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="#14181d" stroke="#0b0d10" stroke-width="1.4"/>
        <circle cx="${cx}" cy="${cy}" r="${rOuter - 2.6}" fill="#323a43" stroke="#47525e" stroke-width="0.8"/>

        <!-- Arc blanc gradué rotatif (fidèle au cadran blanc épais de la photo LADT0) -->
        <g transform="rotate(${dialDeg.toFixed(1)} ${cx} ${cy})">
          <circle cx="${cx}" cy="${cy}" r="${rArc}" fill="none" stroke="#f1f5f9" stroke-width="2.1"
            stroke-dasharray="84 40" stroke-dashoffset="-12" stroke-linecap="butt"/>
          <!-- Repère index blanc en haut de l'arc -->
          <line x1="${cx}" y1="${cy - rArc - 1.8}" x2="${cx}" y2="${cy - rArc + 2.8}" stroke="#ffffff" stroke-width="2"/>
          <!-- Traits de graduation sur la droite -->
          <line x1="${cx + rArc - 2.4}" y1="${cy - 3.5}" x2="${cx + rArc + 1.2}" y2="${cy - 3.5}" stroke="#f1f5f9" stroke-width="1"/>
          <line x1="${cx + rArc - 2.4}" y1="${cy}" x2="${cx + rArc + 1.2}" y2="${cy}" stroke="#f1f5f9" stroke-width="1"/>
          <line x1="${cx + rArc - 2.4}" y1="${cy + 3.5}" x2="${cx + rArc + 1.2}" y2="${cy + 3.5}" stroke="#f1f5f9" stroke-width="1"/>
        </g>

        <!-- Marquages blancs centraux Schneider / LADT0 / On delay (photo 053) -->
        <text x="${cx}" y="${cy - 6.2}" text-anchor="middle" fill="#ffffff" font-size="5.2" font-weight="800">Schneider</text>
        <text x="${cx}" y="${cy + 1.2}" text-anchor="middle" fill="#e2e8f0" font-size="6.1" font-family="monospace" font-weight="800">LADT0</text>
        <text x="${cx}" y="${cy + 7.8}" text-anchor="middle" fill="#cbd5e1" font-size="4.8" font-weight="600">On delay</text>
        <text x="${cx}" y="${cy + 13.6}" text-anchor="middle" fill="${done ? "#34d399" : on ? "#fbbf24" : "#94a3b8"}" font-size="4.8" font-family="monospace" font-weight="800">${(c.elapsed || 0).toFixed(1)}s/${c.delay.toFixed(1)}s</text>

        <!-- Boutons interactifs − / + sur les flancs -->
        <g class="comp-action-btn" data-action="timer-minus" data-comp="${c.id}">
          <rect x="6" y="54" width="19" height="18" rx="4" fill="#252c34" stroke="#64748b" stroke-width="1"/>
          <text x="15.5" y="66.5" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="800">−</text>
        </g>
        <g class="comp-action-btn" data-action="timer-plus" data-comp="${c.id}">
          <rect x="91" y="54" width="19" height="18" rx="4" fill="#252c34" stroke="#64748b" stroke-width="1"/>
          <text x="100.5" y="66.5" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="800">+</text>
        </g>

        <!-- Bandeau état bas -->
        <rect x="16" y="88.5" width="84" height="9" rx="2" fill="#20262d" stroke="#47525e" stroke-width="0.6"/>
        <text x="58" y="95" text-anchor="middle" fill="${done ? "#34d399" : on ? "#fbbf24" : "#cbd5e1"}" font-size="5.8" font-family="monospace" font-weight="800">${done ? "● TEMPO ÉCOULÉE" : on ? "◷ COMPTAGE…" : "55-56 NC · 67-68 NO"}</text>
      `;
    },

    /* Relais Thermique Schneider Electric TeSys LRD08 (photo 057 : 3 broches cuivre en haut, corps anthracite, bandeau vert TeSys, capot fumé gauche avec cadran 2.5–4A & H/A, bouton bleu RESET & bouton rouge STOP à droite) */
    thermal: (c) => {
      const tr = !!c.tripped;
      return `
        <rect x="4" y="8" width="112" height="98" rx="5" fill="rgba(15,18,22,0.18)"/>
        <!-- 3 broches cuivre rigides supérieures + pattes isolantes (photo 057) -->
        <rect x="15" y="4" width="6" height="6" rx="1" fill="#2c333b" stroke="#181c20" stroke-width="0.7"/>
        <rect x="95" y="4" width="6" height="6" rx="1" fill="#2c333b" stroke="#181c20" stroke-width="0.7"/>
        ${[28, 58, 88]
          .map(
            (x) =>
              `<rect x="${x - 3.2}" y="-3" width="6.4" height="12" rx="1.2" fill="#d97a4a" stroke="#7c3618" stroke-width="0.9"/>
               <rect x="${x - 1.6}" y="-2" width="1.8" height="9.5" rx="0.6" fill="#f4b38b" opacity="0.75"/>`
          )
          .join("")}

        <!-- Corps anthracite foncé Schneider LRD08 -->
        <rect x="2" y="7" width="112" height="98" rx="4.5" fill="#373f47" stroke="${tr ? "#ef4444" : "#181c20"}" stroke-width="1.5"/>
        <!-- Bandeau vert Schneider Electric TeSys -->
        <path d="M 4,11 Q 4,8.5 6.5,8.5 L 109.5,8.5 Q 112,8.5 112,11 L 112,21.5 L 4,21.5 Z" fill="#009530"/>
        <line x1="6" y1="9.8" x2="110" y2="9.8" stroke="#34d366" stroke-width="0.8" opacity="0.6"/>
        <text x="9" y="17.8" fill="#ffffff" font-size="7.6" font-weight="800">TeSys</text>
        <text x="82" y="16.5" text-anchor="end" fill="#e8fce8" font-size="5.4" font-weight="700">Schneider</text>
        <rect x="85" y="10.2" width="23" height="9.2" rx="2" fill="#ffffff"/>
        <text x="96.5" y="17.1" text-anchor="middle" fill="#1b1a17" font-size="7.2" font-family="monospace" font-weight="900">${c.id}</text>

        <!-- Capot transparent fumé à gauche : LRD 08 + molette ampères + curseur H / A (photo 057) -->
        <rect x="7" y="25" width="54" height="54" rx="3" fill="#46505b" stroke="#222830" stroke-width="1"/>
        <path d="M 8,26 L 34,26 L 20,78 L 8,78 Z" fill="#ffffff" opacity="0.06"/>
        <text x="11" y="34.5" fill="#f1f5f9" font-size="7" font-family="monospace" font-weight="800">LRD 08</text>
        <!-- Cadran de réglage thermique 2.5 - 3 - 4 A -->
        <text x="28.5" y="45.5" text-anchor="middle" fill="#e2e8f0" font-size="5" font-family="monospace">3</text>
        <text x="14.5" y="59" text-anchor="middle" fill="#e2e8f0" font-size="4.6" font-family="monospace">2.5</text>
        <text x="41.5" y="59" text-anchor="middle" fill="#e2e8f0" font-size="4.8" font-family="monospace">4</text>
        <circle cx="28.5" cy="57" r="8.2" fill="#3a434d" stroke="#cbd5e1" stroke-width="0.9"/>
        <!-- Croix de réglage tournevis -->
        <line x1="25.2" y1="57" x2="31.8" y2="57" stroke="#1b2026" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="28.5" y1="53.7" x2="28.5" y2="60.3" stroke="#1b2026" stroke-width="1.8" stroke-linecap="round"/>
        <polygon points="20.6,57 24,55.4 24,58.6" fill="#ffffff"/>
        <!-- Sélecteur H / A + voyant drapeau état à droite du capot -->
        <rect x="46" y="34" width="11" height="39" rx="1.8" fill="#303841" stroke="#222830" stroke-width="0.7"/>
        <text x="51.5" y="43.5" text-anchor="middle" fill="#e2e8f0" font-size="6.4" font-weight="800">H</text>
        <rect x="48" y="47" width="7" height="9" rx="1.2" fill="${tr ? "#ef4444" : "#10b981"}" stroke="#181c20" stroke-width="0.6"/>
        <text x="51.5" y="69" text-anchor="middle" fill="#e2e8f0" font-size="6.4" font-weight="800">A</text>

        <!-- Colonne droite : bouton bleu RESET + statut + bouton rouge STOP (photo 057) -->
        <g class="comp-action-btn" data-action="thermal-toggle" data-comp="${c.id}">
          <text x="77" y="34" text-anchor="end" fill="#e2e8f0" font-size="5.8" font-weight="800">RESET</text>
          <rect x="81" y="25.5" width="23" height="12.5" rx="2.5" fill="${tr ? "#2563eb" : "#1d5fbf"}" stroke="${tr ? "#93c5fd" : "#0f2e66"}" stroke-width="${tr ? "1.4" : "1"}"/>
          <rect x="82.5" y="26.8" width="20" height="3.2" rx="1" fill="#60a5fa" opacity="0.6"/>
          <text x="92.5" y="34.2" text-anchor="middle" fill="#ffffff" font-size="5.2" font-weight="900">R</text>
        </g>

        <!-- Badge état 95-96 / 97-98 -->
        <rect x="65" y="42" width="43" height="12" rx="2" fill="${tr ? "#7f1d1d" : "#14532d"}" stroke="${tr ? "#f87171" : "#4ade80"}" stroke-width="0.8"/>
        <text x="86.5" y="50.2" text-anchor="middle" fill="#ffffff" font-size="5.7" font-family="monospace" font-weight="800">${tr ? "DÉFAUT" : "OK · 95-96"}</text>

        <!-- Bouton rouge STOP saillant (photo 057) -->
        <g class="comp-action-btn" data-action="thermal-toggle" data-comp="${c.id}">
          <text x="79" y="68" text-anchor="end" fill="#e2e8f0" font-size="5.8" font-weight="800">STOP</text>
          <rect x="82" y="58" width="22" height="16" rx="2.5" fill="#dc2626" stroke="#7f1d1d" stroke-width="1"/>
          <rect x="83.5" y="59.3" width="19" height="4" rx="1" fill="#f87171" opacity="0.55"/>
          <text x="93" y="69" text-anchor="middle" fill="#ffffff" font-size="5.5" font-weight="900">${tr ? "RST" : "TEST"}</text>
        </g>

        <!-- Étage inférieur bornes auxiliaires 95-96-97-98 + vis chrome -->
        <rect x="4" y="84" width="108" height="20" rx="3" fill="#2b323a"/>
        ${[20, 46, 72, 98].map((x) => screwPocket(x, 96, 3.8, "chrome")).join("")}
      `;
    },

    // Bornier X21 (Wago TOPJOB S 2006 gris/bleu/terre + butées Legrand 375-13, photos 082/083/084/090)
    tb_x21: (c) => {
      const slices = [
        { fill: "#b9bec4", dark: "#7d8590", earth: false },
        { fill: "#b9bec4", dark: "#7d8590", earth: false },
        { fill: "#b9bec4", dark: "#7d8590", earth: false },
        { fill: "#008fd5", dark: "#006194", earth: false },
        { fill: "#2ea043", dark: "#1d6b2d", earth: true },
      ]
        .map(
          ({ fill, dark, earth }, i) => `
          <g>
            <rect x="${9 + i * 23}" y="8" width="20" height="58" rx="2" fill="${fill}" stroke="#334155" stroke-width="1"/>
            ${
              earth
                ? `<rect x="${10 + i * 23}" y="9" width="7" height="56" rx="1" fill="#facc15" opacity="0.9"/>
                   <line x1="${10 + i * 23}" y1="50" x2="${28 + i * 23}" y2="60" stroke="#facc15" stroke-width="3.2"/>`
                : ""
            }
            <!-- Fentes push-in TOPJOB S (entrée conducteur + fente tournevis carrée) -->
            <rect x="${12 + i * 23}" y="19" width="14" height="7" rx="1.2" fill="${dark}" opacity="0.65"/>
            <rect x="${14 + i * 23}" y="28" width="10" height="6" rx="1" fill="#252c34" opacity="0.55"/>
            <!-- Repère blanc WMB Wago -->
            <rect x="${12 + i * 23}" y="38" width="14" height="12" rx="1.5" fill="#ffffff" stroke="#64748b" stroke-width="0.7"/>
            <text x="${19 + i * 23}" y="47" text-anchor="middle" fill="#1b1a17" font-size="7.5" font-family="monospace" font-weight="800">${i + 1}</text>
          </g>`
        )
        .join("");
      return `
        <!-- Butées de blocage Legrand 375-13 (gris ardoise + fenêtre porte-étiquette) -->
        <rect x="0" y="14" width="9" height="48" rx="2" fill="#5d6875" stroke="#222830" stroke-width="1"/>
        <rect x="2" y="23" width="5" height="26" rx="1" fill="#e2e8f0" opacity="0.8"/>
        <rect x="122" y="14" width="8" height="48" rx="2" fill="#5d6875" stroke="#222830" stroke-width="1"/>
        <rect x="123.5" y="23" width="5" height="26" rx="1" fill="#e2e8f0" opacity="0.8"/>
        ${slices}
        <rect x="18" y="64" width="94" height="12" rx="3" fill="#f3f0e8" stroke="#cfc9bc" stroke-width="0.8"/>
        <text x="65" y="72.5" text-anchor="middle" fill="#1b1a17" font-size="7.2" font-family="monospace" font-weight="800">${c.id} · 1:L · 4:N · 5:PE</text>
      `;
    },

    /* Bornier X23 puissance Wago TOPJOB S 2006 + butées Legrand 375-13 */
    tb_x23: (c) => {
      const slices = Array.from({ length: 6 }, (_, i) => {
        const isEarth = i === 5;
        const isBlue = i === 4;
        const fill = isEarth ? "#2ea043" : isBlue ? "#008fd5" : "#b9bec4";
        const dark = isEarth ? "#1d6b2d" : isBlue ? "#006194" : "#7d8590";
        return `
          <rect x="${9 + i * 23}" y="8" width="20" height="58" rx="2" fill="${fill}" stroke="#334155" stroke-width="1"/>
          ${isEarth ? `<rect x="${10 + i * 23}" y="9" width="7" height="56" rx="1" fill="#facc15" opacity="0.9"/>` : ""}
          <rect x="${12 + i * 23}" y="19" width="14" height="7" rx="1.2" fill="${dark}" opacity="0.65"/>
          <rect x="${14 + i * 23}" y="28" width="10" height="6" rx="1" fill="#252c34" opacity="0.55"/>
          <rect x="${12 + i * 23}" y="38" width="14" height="12" rx="1.5" fill="#ffffff" stroke="#64748b" stroke-width="0.7"/>
          <text x="${19 + i * 23}" y="47" text-anchor="middle" fill="#1b1a17" font-size="7.5" font-family="monospace" font-weight="800">${i + 1}</text>
        `;
      }).join("");
      return `
        <rect x="0" y="14" width="9" height="48" rx="2" fill="#5d6875" stroke="#222830" stroke-width="1"/>
        <rect x="2" y="23" width="5" height="26" rx="1" fill="#e2e8f0" opacity="0.8"/>
        <rect x="145" y="14" width="8" height="48" rx="2" fill="#5d6875" stroke="#222830" stroke-width="1"/>
        <rect x="146.5" y="23" width="5" height="26" rx="1" fill="#e2e8f0" opacity="0.8"/>
        ${slices}
        <rect x="30" y="64" width="94" height="12" rx="3" fill="#f3f0e8" stroke="#cfc9bc" stroke-width="0.8"/>
        <text x="77" y="72.5" text-anchor="middle" fill="#1b1a17" font-size="7.2" font-family="monospace" font-weight="800">${c.id} · PUISSANCE</text>
      `;
    },

    // Bornier X22 commande (10 bornes Wago TOPJOB S 2002-1671 avec sectionneur orange + 2 points test orange, photo 079)
    tb_x22: (c) => {
      const slices = Array.from({ length: 10 }, (_, i) => `
        <rect x="${7 + i * 21.5}" y="8" width="19" height="58" rx="2" fill="#b9bec4" stroke="#334155" stroke-width="0.95"/>
        <rect x="${10.5 + i * 21.5}" y="19" width="12" height="4.5" rx="1" fill="#5d6875" opacity="0.65"/>
        <!-- Sectionneur orange + 2 plots test orange Wago 2002-1671 (photo 079) -->
        <rect x="${11.5 + i * 21.5}" y="25.5" width="10" height="7" rx="1.4" fill="#f97316" stroke="#9a3412" stroke-width="0.7"/>
        <circle cx="${13 + i * 21.5}" cy="35" r="1.4" fill="#f97316"/>
        <circle cx="${20 + i * 21.5}" cy="35" r="1.4" fill="#f97316"/>
        <!-- Marquage blanc WMB 4mm -->
        <rect x="${10 + i * 21.5}" y="38.5" width="13" height="12" rx="1.2" fill="#ffffff" stroke="#64748b" stroke-width="0.65"/>
        <text x="${16.5 + i * 21.5}" y="47" text-anchor="middle" fill="#1b1a17" font-size="6.8" font-family="monospace" font-weight="800">${i + 1}</text>
      `).join("");
      return `
        <rect x="0" y="14" width="7" height="48" rx="2" fill="#5d6875" stroke="#222830" stroke-width="1"/>
        <rect x="221" y="14" width="7" height="48" rx="2" fill="#5d6875" stroke="#222830" stroke-width="1"/>
        ${slices}
        <rect x="44" y="64" width="140" height="12" rx="3" fill="#eaf4f2" stroke="#bfe0da" stroke-width="0.8"/>
        <text x="114" y="72.5" text-anchor="middle" fill="#0f6b5e" font-size="7.2" font-family="monospace" font-weight="800">${c.id} · POSTE 2 (1..10)</text>
      `;
    },

    /* Bornier interne X22 dans le boîtier Poste 2 (Wago 2002-1671) */
    p2_x22: () => {
      const slices = Array.from({ length: 10 }, (_, i) => `
        <rect x="${6 + i * 23.5}" y="6" width="21" height="48" rx="2" fill="#b9bec4" stroke="#334155" stroke-width="0.95"/>
        <rect x="${10 + i * 23.5}" y="16" width="13" height="4" rx="1" fill="#5d6875" opacity="0.65"/>
        <rect x="${11 + i * 23.5}" y="21.5" width="11" height="6.5" rx="1.3" fill="#f97316" stroke="#9a3412" stroke-width="0.7"/>
        <circle cx="${13 + i * 23.5}" cy="30.2" r="1.3" fill="#f97316"/>
        <circle cx="${20 + i * 23.5}" cy="30.2" r="1.3" fill="#f97316"/>
        <rect x="${9.5 + i * 23.5}" y="33" width="14" height="11" rx="1.2" fill="#ffffff" stroke="#64748b" stroke-width="0.65"/>
        <text x="${16.5 + i * 23.5}" y="41" text-anchor="middle" fill="#1b1a17" font-size="6.8" font-family="monospace" font-weight="800">${i + 1}</text>
      `).join("");
      return `
        <rect x="0" y="12" width="6" height="38" rx="1.5" fill="#5d6875" stroke="#222830" stroke-width="1"/>
        <rect x="239" y="12" width="6" height="38" rx="1.5" fill="#5d6875" stroke="#222830" stroke-width="1"/>
        ${slices}
        <rect x="34" y="51" width="176" height="12" rx="3" fill="#eaf4f2" stroke="#bfe0da" stroke-width="0.8"/>
        <text x="122" y="59.5" text-anchor="middle" fill="#0f6b5e" font-size="7" font-family="monospace" font-weight="800">BORNIER X22 ↔ TABLEAU</text>
      `;
    },

    /* Bouton poussoir industriel Schneider Harmony XB5 (photos 064/065/069/070 : collerette plastique anthracite mat, bague de fixation verte XB5, tête poussoir affleurante texturée) */
    btn: (c) => {
      const p = !!c.pressed;
      const cy = p ? 35.2 : 34;
      return `
        <text x="48" y="10.5" text-anchor="middle" fill="#1b1a17" font-size="10" font-family="monospace" font-weight="800">${c.id}${c.latch ? " 🔒" : ""}</text>
        <!-- Bloc contact arrière Harmony ZB5 anthracite + cosses métalliques -->
        <rect x="19" y="24" width="58" height="20" rx="3" fill="#3a424b" stroke="#1e242a" stroke-width="1"/>
        <rect x="24" y="21" width="48" height="26" rx="4" fill="#16a34a" opacity="0.88"/>
        <line x1="14" y1="34" x2="24" y2="34" stroke="#94a3b8" stroke-width="2.4"/>
        <line x1="72" y1="34" x2="82" y2="34" stroke="#94a3b8" stroke-width="2.4"/>
        <!-- Collerette plastique noir-anthracite mat Schneider Harmony XB5 (photos 069/070) -->
        <circle cx="48" cy="34" r="21" fill="#3b434c" stroke="#181c20" stroke-width="1.4"/>
        <circle cx="48" cy="34" r="19.3" fill="none" stroke="#64707d" stroke-width="0.9" opacity="0.65"/>
        <circle cx="48" cy="34" r="17.5" fill="#1f252c"/>
        <!-- Tête poussoir affleurante Harmony XB5 -->
        <circle cx="48" cy="${cy}" r="${p ? 14.8 : 16.2}" fill="${c.color}" stroke="#14181d" stroke-width="1.1"/>
        <circle cx="48" cy="${cy}" r="${p ? 13 : 14.3}" fill="none" stroke="#ffffff" stroke-width="0.8" opacity="0.22"/>
        <path d="M 37,${cy - 5} A 13,13 0 0,1 59,${cy - 5}" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.28"/>
        ${c.sym === "I" ? `<line x1="48" y1="${cy - 6.2}" x2="48" y2="${cy + 6.2}" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>` : ""}
        ${c.sym === "O" ? `<circle cx="48" cy="${cy}" r="5.8" fill="none" stroke="#ffffff" stroke-width="2.3"/>` : ""}
      `;
    },

    /* Arrêt d'urgence coup de poing Schneider Harmony XB5 XB5AS8445 (photo 075 : embase anthracite, bague jaune, tête champignon rouge crantée avec flèche circulaire de déverrouillage) */
    au: (c) => {
      const p = !!c.pressed;
      const cy = p ? 35.2 : 34;
      const rHead = p ? 14.5 : 16;
      // Crans périphériques sur la tête champignon (photo 075)
      const notches = Array.from({ length: 12 }, (_, i) => {
        const ang = (i * 30 * Math.PI) / 180;
        const nx = 48 + Math.cos(ang) * rHead;
        const ny = cy + Math.sin(ang) * rHead;
        return `<circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="1.4" fill="#991b1b"/>`;
      }).join("");
      return `
        <text x="48" y="10.5" text-anchor="middle" fill="#1b1a17" font-size="9.5" font-family="monospace" font-weight="800">${c.id}</text>
        <!-- Embase contact anthracite + cosses -->
        <rect x="20" y="24" width="56" height="20" rx="3" fill="#3a424b" stroke="#1e242a" stroke-width="1"/>
        <line x1="14" y1="34" x2="24" y2="34" stroke="#94a3b8" stroke-width="2.4"/>
        <line x1="72" y1="34" x2="82" y2="34" stroke="#94a3b8" stroke-width="2.4"/>
        <!-- Collerette verte XB5 + embase jaune sécurité (photo 075) -->
        <circle cx="48" cy="34" r="21.5" fill="#16a34a" stroke="#14532d" stroke-width="0.9"/>
        <circle cx="48" cy="34" r="19.5" fill="#facc15" stroke="#a16207" stroke-width="1.2"/>
        <!-- Tête champignon rouge crantée XB5AS8445 -->
        ${notches}
        <circle cx="48" cy="${cy}" r="${rHead}" fill="#c92a2a" stroke="#7f1d1d" stroke-width="1.2"/>
        <path d="M 38,${cy - 5} A 11,11 0 0,1 58,${cy - 5}" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.28"/>
        <!-- Flèche circulaire gravée de déverrouillage 1/4 de tour (photo 075) -->
        <path d="M 55,${cy - 3} A 8,8 0 1,1 45,${cy - 7}" fill="none" stroke="#7f1d1d" stroke-width="2" stroke-linecap="round"/>
        <polygon points="46,${cy - 10} 41.5,${cy - 6} 47.2,${cy - 4.5}" fill="#7f1d1d"/>
        <path d="M 55,${cy - 3.6} A 8,8 0 1,1 45,${cy - 7.6}" fill="none" stroke="#fca5a5" stroke-width="0.9" stroke-linecap="round" opacity="0.6"/>
        ${p ? `<rect x="35" y="${cy + 2}" width="26" height="8" rx="2" fill="#7f1d1d"/><text x="48" y="${cy + 8}" text-anchor="middle" fill="#fef08a" font-size="6" font-weight="900">STOP</text>` : ""}
      `;
    },

    /* Voyant LED Schneider Harmony XB5 (photos 071/072/073 : bague de montage verte, cabochon cylindrique translucide teinté masse à rebord lumineux) */
    lamp: (c) => {
      const on = !!c.on;
      return `
        <text x="48" y="10.5" text-anchor="middle" fill="#1b1a17" font-size="10" font-family="monospace" font-weight="800">${c.id}</text>
        <!-- Bloc LED arrière ZBVB15 anthracite + cosses -->
        <rect x="19" y="24" width="58" height="20" rx="3" fill="#3a424b" stroke="#1e242a" stroke-width="1"/>
        <rect x="25" y="21.5" width="46" height="25" rx="4" fill="#16a34a" opacity="0.85"/>
        <line x1="14" y1="34" x2="24" y2="34" stroke="#94a3b8" stroke-width="2.4"/>
        <line x1="72" y1="34" x2="82" y2="34" stroke="#94a3b8" stroke-width="2.4"/>
        ${on ? `<circle cx="48" cy="34" r="25" fill="${c.color}" opacity="0.42" filter="url(#lampGlow)"/>` : ""}
        <!-- Bague de maintien Harmony XB5 -->
        <circle cx="48" cy="34" r="20.2" fill="#2c333b" stroke="#181c20" stroke-width="1.3"/>
        <!-- Cabochon cylindrique translucide Harmony XB5 (photos 071/072/073) -->
        <circle cx="48" cy="34" r="18" fill="${c.color}" fill-opacity="${on ? "1" : "0.52"}" stroke="${on ? "#ffffff" : "#1f252c"}" stroke-width="${on ? "1.1" : "1.2"}"/>
        <!-- Rebord réfractif brillant caractéristique du cabochon XB5 -->
        <circle cx="48" cy="34" r="15.2" fill="none" stroke="#ffffff" stroke-width="${on ? "1.6" : "1"}" opacity="${on ? "0.75" : "0.35"}"/>
        <circle cx="48" cy="34" r="11" fill="${on ? "#ffffff" : "#000000"}" fill-opacity="${on ? "0.32" : "0.14"}"/>
        ${on ? `<circle cx="48" cy="34" r="5.5" fill="#ffffff" fill-opacity="0.65"/>` : ""}
        <!-- Reflet courbe sur la lentille bombée -->
        <path d="M 37,27 A 13,13 0 0,1 57,24.5" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="${on ? "0.8" : "0.45"}"/>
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
