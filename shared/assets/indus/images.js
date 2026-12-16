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

    <linearGradient id="gHagerBody" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#edf0f3"/>
      <stop offset="50%" stop-color="#dfe4ea"/>
      <stop offset="100%" stop-color="#cdd4dd"/>
    </linearGradient>
    <linearGradient id="gHagerFace" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f5f7fa"/>
      <stop offset="100%" stop-color="#e5e9ef"/>
    </linearGradient>
    <linearGradient id="gHagerBlue" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1ca0e6"/>
      <stop offset="48%" stop-color="#0083c8"/>
      <stop offset="100%" stop-color="#0066a1"/>
    </linearGradient>
    <linearGradient id="gHagerLever" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#c6cdd6"/>
      <stop offset="38%" stop-color="#a2abb6"/>
      <stop offset="100%" stop-color="#7c8590"/>
    </linearGradient>
    <linearGradient id="gHagerGlass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#c7eaf8" stop-opacity="0.78"/>
      <stop offset="42%" stop-color="#87cde6" stop-opacity="0.52"/>
      <stop offset="100%" stop-color="#58b0d3" stop-opacity="0.64"/>
    </linearGradient>

    <linearGradient id="gTesysBody" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#4a535d"/>
      <stop offset="48%" stop-color="#3a424b"/>
      <stop offset="100%" stop-color="#2b323a"/>
    </linearGradient>
    <linearGradient id="gTesysDeck" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#293038"/>
      <stop offset="100%" stop-color="#363f48"/>
    </linearGradient>
    <linearGradient id="gTesysGreen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#17b84a"/>
      <stop offset="48%" stop-color="#00953b"/>
      <stop offset="100%" stop-color="#00732b"/>
    </linearGradient>
    <linearGradient id="gTesysSmoke" x1="0" y1="0" x2="0.8" y2="1">
      <stop offset="0%" stop-color="#2d343d"/>
      <stop offset="42%" stop-color="#1b2026"/>
      <stop offset="100%" stop-color="#12161b"/>
    </linearGradient>
    <linearGradient id="gTesysFrosted" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#6b747f" stop-opacity="0.82"/>
      <stop offset="55%" stop-color="#4e5762" stop-opacity="0.86"/>
      <stop offset="100%" stop-color="#3b434d" stop-opacity="0.92"/>
    </linearGradient>

    <radialGradient id="gChromeScrew" cx="35%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="52%" stop-color="#cbd4de"/>
      <stop offset="100%" stop-color="#7c8794"/>
    </radialGradient>
    <radialGradient id="gBronzeScrew" cx="35%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#e8c88f"/>
      <stop offset="55%" stop-color="#a87f47"/>
      <stop offset="100%" stop-color="#5c3f1c"/>
    </radialGradient>
    <linearGradient id="gCopperPin" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#8c4221"/>
      <stop offset="34%" stop-color="#f1b48e"/>
      <stop offset="66%" stop-color="#d4784d"/>
      <stop offset="100%" stop-color="#753316"/>
    </linearGradient>

    <linearGradient id="gBlueReset" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#3b82f6"/>
      <stop offset="48%" stop-color="#1d63d8"/>
      <stop offset="100%" stop-color="#14449c"/>
    </linearGradient>
    <linearGradient id="gRedStop" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ef4444"/>
      <stop offset="48%" stop-color="#d62828"/>
      <stop offset="100%" stop-color="#991b1b"/>
    </linearGradient>

    <radialGradient id="gDialBezel" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#2c333b"/>
      <stop offset="58%" stop-color="#15191e"/>
      <stop offset="100%" stop-color="#0b0e11"/>
    </radialGradient>
    <radialGradient id="gDialFace" cx="40%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#454e58"/>
      <stop offset="100%" stop-color="#2e363f"/>
    </radialGradient>

    <radialGradient id="gXb5Bezel" cx="34%" cy="28%" r="72%">
      <stop offset="0%" stop-color="#59626c"/>
      <stop offset="52%" stop-color="#3a4149"/>
      <stop offset="100%" stop-color="#23282e"/>
    </radialGradient>
    <radialGradient id="gBtnGreen" cx="38%" cy="32%" r="70%">
      <stop offset="0%" stop-color="#22c55e"/>
      <stop offset="55%" stop-color="#12a347"/>
      <stop offset="100%" stop-color="#0c7a34"/>
    </radialGradient>
    <radialGradient id="gBtnRed" cx="38%" cy="32%" r="70%">
      <stop offset="0%" stop-color="#e85846"/>
      <stop offset="55%" stop-color="#d13b2d"/>
      <stop offset="100%" stop-color="#9e241a"/>
    </radialGradient>
    <radialGradient id="gAuRed" cx="38%" cy="32%" r="70%">
      <stop offset="0%" stop-color="#db3b35"/>
      <stop offset="55%" stop-color="#be2621"/>
      <stop offset="100%" stop-color="#8c1814"/>
    </radialGradient>
    <radialGradient id="gLensGreenOff" cx="36%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#1f7a38"/>
      <stop offset="55%" stop-color="#125826"/>
      <stop offset="100%" stop-color="#0a3b17"/>
    </radialGradient>
    <radialGradient id="gLensGreenOn" cx="42%" cy="38%" r="68%">
      <stop offset="0%" stop-color="#86efac"/>
      <stop offset="42%" stop-color="#22c55e"/>
      <stop offset="85%" stop-color="#15803d"/>
      <stop offset="100%" stop-color="#0f5c2b"/>
    </radialGradient>
    <radialGradient id="gLensAmberOff" cx="36%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#ea6c0a"/>
      <stop offset="58%" stop-color="#c94b04"/>
      <stop offset="100%" stop-color="#8f3102"/>
    </radialGradient>
    <radialGradient id="gLensAmberOn" cx="42%" cy="38%" r="68%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="40%" stop-color="#fb923c"/>
      <stop offset="85%" stop-color="#ea580c"/>
      <stop offset="100%" stop-color="#b43c06"/>
    </radialGradient>
    <radialGradient id="gLensRedOff" cx="36%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#b51f1f"/>
      <stop offset="58%" stop-color="#8c1414"/>
      <stop offset="100%" stop-color="#5e0c0c"/>
    </radialGradient>
    <radialGradient id="gLensRedOn" cx="42%" cy="38%" r="68%">
      <stop offset="0%" stop-color="#fca5a5"/>
      <stop offset="42%" stop-color="#ef4444"/>
      <stop offset="85%" stop-color="#b91c1c"/>
      <stop offset="100%" stop-color="#7f1d1d"/>
    </radialGradient>
    <radialGradient id="gYellowCollar" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#fde047"/>
      <stop offset="55%" stop-color="#eab308"/>
      <stop offset="100%" stop-color="#a16207"/>
    </radialGradient>

    <linearGradient id="gDinSteel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#aeb6c0"/>
      <stop offset="18%" stop-color="#cfd6de"/>
      <stop offset="32%" stop-color="#8c95a0"/>
      <stop offset="60%" stop-color="#a3acb6"/>
      <stop offset="86%" stop-color="#767f8a"/>
      <stop offset="100%" stop-color="#5a636e"/>
    </linearGradient>
    <linearGradient id="gDuctGrey" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#dfe4ea"/>
      <stop offset="50%" stop-color="#cbd2da"/>
      <stop offset="100%" stop-color="#b5bdc7"/>
    </linearGradient>
    <linearGradient id="gBoxShell" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#e8ebef"/>
      <stop offset="100%" stop-color="#d2d7de"/>
    </linearGradient>
    <linearGradient id="gWagoGrey" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#c8cfd7"/>
      <stop offset="50%" stop-color="#b2bac3"/>
      <stop offset="100%" stop-color="#9aa2ac"/>
    </linearGradient>
    <linearGradient id="gWagoBlue" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#1ca7e8"/>
      <stop offset="55%" stop-color="#0089cc"/>
      <stop offset="100%" stop-color="#006ba1"/>
    </linearGradient>
    <linearGradient id="gWagoGreen" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#35b34a"/>
      <stop offset="60%" stop-color="#248f38"/>
      <stop offset="100%" stop-color="#196b28"/>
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

  const hComb = (x1, x2, cy) => {
    let s = `<rect x="${x1}" y="${cy - 13}" width="${x2 - x1}" height="26" rx="2" fill="url(#gDuctGrey)" stroke="#7b8591" stroke-width="1.05"/>
             <rect x="${x1 + 2}" y="${cy - 8.2}" width="${x2 - x1 - 4}" height="16.4" fill="#c0c7d0"/>
             <line x1="${x1 + 2}" y1="${cy - 7.4}" x2="${x2 - 2}" y2="${cy - 7.4}" stroke="#87919e" stroke-width="0.85"/>
             <line x1="${x1 + 2}" y1="${cy + 7.4}" x2="${x2 - 2}" y2="${cy + 7.4}" stroke="#e4e8ee" stroke-width="0.7"/>`;
    for (let x = x1 + 9; x < x2 - 8; x += 13) {
      s += `<rect x="${x}" y="${cy - 13}" width="6.2" height="5.4" rx="0.7" fill="#edf0f4" stroke="#8c96a3" stroke-width="0.65"/>
            <rect x="${x}" y="${cy + 7.6}" width="6.2" height="5.4" rx="0.7" fill="#edf0f4" stroke="#8c96a3" stroke-width="0.65"/>`;
    }
    return s;
  };
  const vComb = (cx, y1, y2) => {
    let s = `<rect x="${cx - 13}" y="${y1}" width="26" height="${y2 - y1}" rx="2" fill="#d3d9e0" stroke="#7b8591" stroke-width="1.05"/>
             <rect x="${cx - 8.2}" y="${y1 + 2}" width="16.4" height="${y2 - y1 - 4}" fill="#c0c7d0"/>
             <line x1="${cx - 7.4}" y1="${y1 + 2}" x2="${cx - 7.4}" y2="${y2 - 2}" stroke="#87919e" stroke-width="0.85"/>`;
    for (let y = y1 + 15; y < y2 - 14; y += 13) {
      s += `<rect x="${cx - 13}" y="${y}" width="5.4" height="6.2" rx="0.7" fill="#edf0f4" stroke="#8c96a3" stroke-width="0.65"/>
            <rect x="${cx + 7.6}" y="${y}" width="5.4" height="6.2" rx="0.7" fill="#edf0f4" stroke="#8c96a3" stroke-width="0.65"/>`;
    }
    return s;
  };

  const dinRail = (y, label) => {
    let slots = "";
    for (let x = 408; x < 1072; x += 32) {
      slots += `<rect x="${x}" y="${y - 3.6}" width="18" height="7.2" rx="3.4" fill="#474f58" stroke="#2f353c" stroke-width="0.7"/>
                <rect x="${x + 1}" y="${y - 2.3}" width="16" height="4.8" rx="2.3" fill="#6f7782"/>`;
    }
    return `
      <g>
        <rect x="394" y="${y - 13}" width="692" height="26" rx="1.6" fill="url(#gDinSteel)" stroke="#4d5660" stroke-width="1.1"/>
        <line x1="395" y1="${y - 8.5}" x2="1085" y2="${y - 8.5}" stroke="#545d67" stroke-width="0.9"/>
        <line x1="395" y1="${y + 8.5}" x2="1085" y2="${y + 8.5}" stroke="#dfe5ec" stroke-width="0.85"/>
        ${slots}
        <text x="1082" y="${y - 17}" text-anchor="end" fill="#646d78" font-size="8.5" font-family="monospace" font-weight="700">${label}</text>
      </g>
    `;
  };

  const greenCable = `
    <path d="M 168,${boxY + boxH} L 168,698 Q 168,714 184,714 L 948,714 Q 964,714 964,698 L 964,638" fill="none" stroke="#14532d" stroke-width="10.5" stroke-linecap="round" opacity="0.92"/>
    <path d="M 168,${boxY + boxH} L 168,698 Q 168,714 184,714 L 948,714 Q 964,714 964,698 L 964,638" fill="none" stroke="#22c55e" stroke-width="4.6" stroke-linecap="round" opacity="0.62"/>
    <path d="M 168,${boxY + boxH} L 168,698 Q 168,714 184,714 L 948,714 Q 964,714 964,698 L 964,638" fill="none" stroke="#bbf7d0" stroke-width="1.1" stroke-linecap="round" opacity="0.45"/>
    <rect x="572" y="705" width="184" height="18" rx="9" fill="#eaf4f2" stroke="#bfe0da" stroke-width="1"/>
    <text x="664" y="717" text-anchor="middle" fill="#0f6b5e" font-size="8.5" font-family="monospace" font-weight="700">GAINE VERTE / POSTE 2 ↔ X22</text>
  `;

  const supplyCable = `
    <path d="M 488,638 L 488,676 Q 488,692 470,692 L 368,692" fill="none" stroke="#475569" stroke-width="8" stroke-linecap="round"/>
    <path d="M 488,638 L 488,676 Q 488,692 470,692 L 368,692" fill="none" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round" opacity="0.45"/>
    <path d="M 442,638 L 442,652" stroke="#92400e" stroke-width="2.5"/>
    <path d="M 511,638 L 511,652" stroke="#2563eb" stroke-width="2.5"/>
    <path d="M 534,638 L 534,652" stroke="#16a34a" stroke-width="2.5" stroke-dasharray="3 2"/>
    <text x="364" y="695" text-anchor="end" fill="#525a65" font-size="8" font-family="monospace" font-weight="700">ALIM (L/N/PE)</text>
  `;

  return `
    <g>
      ${[
        [boxX + 18, boxY - 5],
        [boxX + boxW - 44, boxY - 5],
        [boxX + 18, boxY + boxH - 4],
        [boxX + boxW - 44, boxY + boxH - 4],
      ]
        .map(
          ([tx, ty]) =>
            `<rect x="${tx}" y="${ty}" width="26" height="9" rx="4.5" fill="url(#gBoxShell)" stroke="#8b95a2" stroke-width="1"/>
             <circle cx="${tx + 13}" cy="${ty + 4.5}" r="2.1" fill="#f8fafc" stroke="#8b95a2" stroke-width="0.7"/>`
        )
        .join("")}
      <rect x="${boxX + 4}" y="${boxY + 5}" width="${boxW}" height="${boxH}" rx="13" fill="rgba(18,22,27,0.12)"/>
      <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="13" fill="url(#gBoxShell)" stroke="#6c7684" stroke-width="1.5"/>
      <rect x="${boxX + 6}" y="${boxY + 6}" width="${boxW - 12}" height="${boxH - 12}" rx="9.5" fill="#e5e8ec" stroke="#9aa3af" stroke-width="1.4"/>
      <rect x="${boxX + 11}" y="${boxY + 11}" width="${boxW - 22}" height="${boxH - 22}" rx="6.5" fill="#f4f6f8" stroke="#cfd5dd" stroke-width="0.9"/>

      ${[
        [boxX + 13, boxY + 13],
        [boxX + boxW - 13, boxY + 13],
        [boxX + 13, boxY + boxH - 13],
        [boxX + boxW - 13, boxY + boxH - 13],
      ]
        .map(
          ([vx, vy]) =>
            `<circle cx="${vx}" cy="${vy}" r="5" fill="#dde2e8" stroke="#8b95a2" stroke-width="0.9"/>
             <line x1="${vx - 2.6}" y1="${vy}" x2="${vx + 2.6}" y2="${vy}" stroke="#64707d" stroke-width="1.2"/>`
        )
        .join("")}

      <rect x="${boxX + 24}" y="${boxY + 16}" width="${boxW - 48}" height="22" rx="4" fill="#e5e9ee" stroke="#c5ccd5" stroke-width="0.9"/>
      <text x="${boxX + 32}" y="${boxY + 30.5}" fill="#1b1a17" font-size="9.5" font-family="monospace" font-weight="800">POSTE 2 / COMMANDE</text>
      <text x="${boxX + boxW - 32}" y="${boxY + 30.5}" text-anchor="end" fill="#0f6b5e" font-size="8.2" font-family="monospace" font-weight="700">POSTE 2</text>

      <rect x="${boxX + 16}" y="${boxY + 334}" width="${boxW - 32}" height="16" rx="2" fill="url(#gDinSteel)" stroke="#5c6570" stroke-width="0.9"/>

      <rect x="${boxX + boxW / 2 - 17}" y="${boxY + boxH - 5}" width="34" height="8" rx="1.8" fill="url(#gBoxShell)" stroke="#6c7684" stroke-width="1"/>
      <rect x="${boxX + boxW / 2 - 14}" y="${boxY + boxH + 3}" width="28" height="10" rx="2.5" fill="url(#gHagerBody)" stroke="#6c7684" stroke-width="1"/>
      ${[-9, -6, -3, 3, 6, 9]
        .map(
          (dx) =>
            `<line x1="${boxX + boxW / 2 + dx}" y1="${boxY + boxH + 4.5}" x2="${boxX + boxW / 2 + dx}" y2="${boxY + boxH + 11.5}" stroke="#848e9b" stroke-width="0.8"/>`
        )
        .join("")}
      <rect x="${boxX + boxW / 2 - 10}" y="${boxY + boxH + 12}" width="20" height="4.5" rx="2" fill="#b4bcc6" stroke="#6c7684" stroke-width="0.9"/>
    </g>

    ${showMotor ? "" : `
      <rect x="${boxX}" y="460" width="${boxW}" height="156" rx="10" fill="rgba(248,250,252,0.75)" stroke="#cbd5e1" stroke-width="1.2" stroke-dasharray="5 4"/>
      <text x="${boxX + boxW / 2}" y="532" text-anchor="middle" fill="#64748b" font-size="10" font-family="monospace" font-weight="700">ZONE LIBRE / APPAREILLAGE</text>
      <text x="${boxX + boxW / 2}" y="550" text-anchor="middle" fill="#94a3b8" font-size="9">Glissez boutons, voyants ou accessoires</text>
    `}

    <g>
      <rect x="${panelX + 4}" y="${panelY + 5}" width="${panelW}" height="${panelH}" rx="12" fill="rgba(18,22,27,0.09)"/>
      <rect x="${panelX}" y="${panelY}" width="${panelW}" height="${panelH}" rx="12" fill="#f3f5f7" stroke="#334155" stroke-width="1.6"/>
      <text x="${panelX + 18}" y="${panelY + 17}" fill="#475569" font-size="9.5" font-family="monospace" font-weight="700">PLATINE INDUSTRIELLE — RAILS &amp; GOULOTTES</text>
      <text x="${panelX + panelW - 18}" y="${panelY + 17}" text-anchor="end" fill="#64748b" font-size="8.5" font-family="monospace">CÂBLAGE 1 mm²</text>

      ${vComb(leftX, topY - 13, botY + 13)}
      ${vComb(rightX, topY - 13, botY + 13)}
      ${hComb(leftX - 13, rightX + 13, topY)}
      ${hComb(leftX - 13, rightX + 13, midY)}
      ${hComb(leftX - 13, rightX + 13, botY)}

      ${dinRail(178, "RAIL 1 — PROTECTION")}
      ${dinRail(390, "RAIL 2 — CONTACTEURS &amp; TEMPO")}
      ${dinRail(602, "RAIL 3 — BORNIERS X21 / X23 / X22")}
    </g>

    ${greenCable}
    ${supplyCable}
  `;
}

export function buildIndusDrawers(eng) {
  const screwPocket = (cx, cy, r = 4.6, variant = "chrome") => {
    const isBronze = variant === "bronze";
    const headFill = isBronze ? "url(#gBronzeScrew)" : "url(#gChromeScrew)";
    const headRim = isBronze ? "#4d3516" : "#55606c";
    const slotCol = isBronze ? "#2d1d09" : "#2f3741";
    return `
      <circle cx="${cx}" cy="${cy}" r="${(r + 2.3).toFixed(1)}" fill="#161b21" stroke="#4a5562" stroke-width="0.7"/>
      <circle cx="${cx}" cy="${cy}" r="${(r + 1.0).toFixed(1)}" fill="#252c35"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${headFill}" stroke="${headRim}" stroke-width="0.7"/>
      <line x1="${(cx - r * 0.66).toFixed(1)}" y1="${cy}" x2="${(cx + r * 0.66).toFixed(1)}" y2="${cy}" stroke="${slotCol}" stroke-width="1.25" stroke-linecap="round"/>
      <line x1="${cx}" y1="${(cy - r * 0.66).toFixed(1)}" x2="${cx}" y2="${(cy + r * 0.66).toFixed(1)}" stroke="${slotCol}" stroke-width="1.25" stroke-linecap="round"/>
      <line x1="${(cx - r * 0.32).toFixed(1)}" y1="${(cy - r * 0.32).toFixed(1)}" x2="${(cx + r * 0.32).toFixed(1)}" y2="${(cy + r * 0.32).toFixed(1)}" stroke="${slotCol}" stroke-width="0.55" opacity="0.55"/>
      <line x1="${(cx + r * 0.32).toFixed(1)}" y1="${(cy - r * 0.32).toFixed(1)}" x2="${(cx - r * 0.32).toFixed(1)}" y2="${(cy + r * 0.32).toFixed(1)}" stroke="${slotCol}" stroke-width="0.55" opacity="0.55"/>
    `;
  };

  return {
    diff: (c) => {
      const cl = !!c.closed;
      const testTrip = !!c._testTripped && !cl;
      return `
        <rect x="4" y="10" width="108" height="106" rx="4.5" fill="rgba(18,22,27,0.16)"/>
        <rect x="2" y="7" width="108" height="106" rx="4" fill="url(#gHagerBody)" stroke="#5b6673" stroke-width="1.35"/>

        <rect x="3" y="8" width="106" height="18" rx="3" fill="#dce1e7" stroke="#9aa3ae" stroke-width="0.75"/>
        <rect x="52.5" y="11" width="7" height="5.5" rx="0.8" fill="#707985" stroke="#47525e" stroke-width="0.6"/>
        <rect x="3" y="94" width="106" height="18" rx="3" fill="#d5dbe2" stroke="#9aa3ae" stroke-width="0.75"/>
        <line x1="30" y1="94" x2="30" y2="112" stroke="#b6bfca" stroke-width="0.7"/>
        <line x1="56" y1="94" x2="56" y2="112" stroke="#b6bfca" stroke-width="0.7"/>
        <line x1="82" y1="94" x2="82" y2="112" stroke="#b6bfca" stroke-width="0.7"/>
        ${screwPocket(32, 16, 4.2, "bronze")}
        ${screwPocket(80, 16, 4.2, "bronze")}
        ${screwPocket(32, 104, 4.2, "bronze")}
        ${screwPocket(80, 104, 4.2, "bronze")}

        <rect x="4" y="26.5" width="104" height="67" rx="2" fill="url(#gHagerFace)" stroke="#a3adb8" stroke-width="0.9"/>
        <line x1="5" y1="27.6" x2="107" y2="27.6" stroke="#ffffff" stroke-width="1"/>

        <rect x="8" y="31" width="96" height="3.8" rx="0.7" fill="url(#gHagerBlue)"/>
        <text x="8" y="42.5" fill="#525d69" font-size="6.1" font-family="monospace" font-weight="700">40 A / IΔn 0,03 A</text>
        <rect x="86" y="36" width="18" height="9" rx="1.8" fill="#e2e8f0" stroke="#94a3b8" stroke-width="0.7"/>
        <text x="95" y="42.8" text-anchor="middle" fill="#1b1a17" font-size="6.8" font-family="monospace" font-weight="900">${c.id}</text>

        <rect x="8" y="46.5" width="23" height="4.8" rx="0.8" fill="#2c333c" stroke="#94a3b8" stroke-width="0.6"/>
        <rect x="9.5" y="47.7" width="20" height="2.4" rx="0.4" fill="${testTrip ? "#facc15" : cl ? "#16a34a" : "#94a3b8"}"/>

        <g class="comp-action-btn" data-action="diff-test" data-comp="${c.id}">
          <title>Bouton TEST différentiel 30 mA — Cliquer pour tester le déclenchement</title>
          <rect x="45.5" y="47.2" width="25" height="11.2" rx="1.8" fill="rgba(0,0,0,0.22)"/>
          <rect x="46" y="46" width="24" height="10.8" rx="1.6" fill="url(#gHagerBlue)" stroke="#004d80" stroke-width="0.85"/>
          <line x1="48" y1="47.4" x2="68" y2="47.4" stroke="#7dd3fc" stroke-width="0.9" opacity="0.75"/>
          <text x="58" y="54.2" text-anchor="middle" fill="#062842" font-size="7.2" font-weight="900">T</text>
        </g>

        <rect x="4" y="59.5" width="104" height="21.5" fill="#e2e7ed" stroke="#bec6d0" stroke-width="0.7"/>
        <line x1="5" y1="60.5" x2="107" y2="60.5" stroke="#f8fafc" stroke-width="0.9"/>
        <g class="comp-action-btn" data-action="breaker-toggle" data-comp="${c.id}">
          <title>Manette ${c.id} (${cl ? "Fermé / ON" : "Ouvert / OFF"}) — Cliquer pour basculer</title>
          <rect x="10.5" y="60.8" width="24" height="18.8" rx="2.4" fill="#c7cfd8" stroke="#7c8794" stroke-width="0.8"/>
          ${
            cl
              ? `<rect x="12.5" y="61.8" width="20" height="8.6" rx="1.8" fill="url(#gHagerLever)" stroke="#525d69" stroke-width="0.9"/>
                 <line x1="14" y1="63.1" x2="31" y2="63.1" stroke="#eef2f6" stroke-width="1" opacity="0.75"/>
                 <rect x="13.8" y="71.8" width="17.4" height="6.2" rx="1.2" fill="#16a34a"/>
                 <line x1="22.5" y1="72.9" x2="22.5" y2="76.9" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>`
              : `<rect x="13.8" y="61.8" width="17.4" height="6.2" rx="1.2" fill="#d3d9e1" stroke="#9aa3ae" stroke-width="0.6"/>
                 <circle cx="22.5" cy="64.9" r="2.1" fill="none" stroke="#1e242b" stroke-width="1.3"/>
                 <rect x="12.5" y="69.8" width="20" height="8.6" rx="1.8" fill="url(#gHagerLever)" stroke="#525d69" stroke-width="0.9"/>
                 <line x1="14" y1="76.8" x2="31" y2="76.8" stroke="#eef2f6" stroke-width="1" opacity="0.75"/>`
          }
        </g>

        <g stroke="#707b88" stroke-width="0.75" fill="none">
          <line x1="47" y1="62.5" x2="47" y2="75.5"/>
          <line x1="53.5" y1="62.5" x2="53.5" y2="75.5"/>
          <line x1="60" y1="62.5" x2="60" y2="75.5"/>
          <line x1="66.5" y1="62.5" x2="66.5" y2="75.5"/>
          <line x1="44" y1="69" x2="73" y2="69" stroke-dasharray="1.8 1.3"/>
          <rect x="73" y="65.8" width="6.5" height="6.5" rx="0.6"/>
          <rect x="86" y="69.2" width="13.5" height="7.5" rx="0.8"/>
          <path d="M 88,74 Q 90.2,71.2 92.6,74 Q 95,76.8 97.4,74" stroke-width="0.9"/>
        </g>
        <text x="92.8" y="67.5" text-anchor="middle" fill="#5e6875" font-size="6.8" font-weight="800">A</text>
        <rect x="46" y="76.8" width="21" height="3.2" rx="0.6" fill="#2c333c" stroke="#9aa3ae" stroke-width="0.5"/>
        <rect x="47.2" y="77.6" width="18.6" height="1.6" fill="${testTrip ? "#facc15" : cl ? "#16a34a" : "#dc2626"}"/>

        <rect x="6" y="81.6" width="100" height="10.8" rx="1.6" fill="url(#gHagerGlass)" stroke="#5aa9cc" stroke-width="0.85"/>
        <line x1="8" y1="83.1" x2="104" y2="83.1" stroke="#ffffff" stroke-width="1.2" opacity="0.82"/>
        <text x="56" y="89.4" text-anchor="middle" fill="#13425a" font-size="5.6" font-family="monospace" font-weight="800">${testTrip ? "TEST T / DÉCLENCHÉ" : "DIFFÉRENTIEL 30 mA"}</text>
      `;
    },

    mcb: (c) => {
      const cl = !!c.closed;
      return `
        <rect x="4" y="10" width="80" height="106" rx="4.5" fill="rgba(18,22,27,0.16)"/>
        <rect x="2" y="7" width="80" height="106" rx="4" fill="url(#gHagerBody)" stroke="#5b6673" stroke-width="1.35"/>
        <line x1="42" y1="7" x2="42" y2="113" stroke="#b6bfca" stroke-width="0.95"/>

        <rect x="3" y="8" width="78" height="18.5" rx="3" fill="#dce1e7" stroke="#9aa3ae" stroke-width="0.75"/>
        <path d="M 14,26.5 L 14,22 L 26,22" fill="none" stroke="#9aa3ae" stroke-width="0.8"/>
        <path d="M 50,26.5 L 50,22 L 62,22" fill="none" stroke="#9aa3ae" stroke-width="0.8"/>
        <rect x="3" y="94" width="78" height="18" rx="3" fill="#d5dbe2" stroke="#9aa3ae" stroke-width="0.75"/>
        ${screwPocket(24, 16, 4.2, "chrome")}
        ${screwPocket(60, 16, 4.2, "chrome")}
        ${screwPocket(24, 104, 4.2, "chrome")}
        ${screwPocket(60, 104, 4.2, "chrome")}

        <rect x="4" y="26.5" width="76" height="67" rx="2" fill="url(#gHagerFace)" stroke="#a3adb8" stroke-width="0.9"/>
        <line x1="42" y1="26.5" x2="42" y2="93.5" stroke="#ced5de" stroke-width="0.85"/>

        <rect x="7" y="31" width="70" height="3.8" rx="0.7" fill="url(#gHagerBlue)"/>
        <text x="8" y="44" fill="#3a444f" font-size="7.4" font-family="monospace" font-weight="900">C6</text>
        <text x="8" y="51.5" fill="#64707d" font-size="5.6" font-family="monospace" font-weight="700">2P 230V</text>

        <g stroke="#7c8794" stroke-width="0.75" fill="none">
          <line x1="47" y1="39.5" x2="47" y2="50.5"/>
          <line x1="54" y1="39.5" x2="54" y2="50.5"/>
          <line x1="45" y1="45" x2="56" y2="45" stroke-dasharray="1.5 1.2"/>
        </g>
        <rect x="59" y="38.5" width="18" height="9.5" rx="1.8" fill="#e2e8f0" stroke="#94a3b8" stroke-width="0.7"/>
        <text x="68" y="45.6" text-anchor="middle" fill="#1b1a17" font-size="7" font-family="monospace" font-weight="900">${c.id}</text>

        <g class="comp-action-btn" data-action="breaker-toggle" data-comp="${c.id}">
          <title>Disjoncteur ${c.id} (${cl ? "Fermé / ON" : "Ouvert / OFF"}) — Cliquer pour basculer</title>
          <rect x="8.5" y="56.5" width="67" height="23.5" rx="2.6" fill="#d9dfe6" stroke="#8e98a4" stroke-width="0.8"/>
          <rect x="13" y="58.5" width="23" height="19.5" rx="2" fill="#c6cfd9" stroke="#7d8895" stroke-width="0.7"/>
          <rect x="48" y="58.5" width="23" height="19.5" rx="2" fill="#c6cfd9" stroke="#7d8895" stroke-width="0.7"/>
          ${
            cl
              ? `<rect x="10.5" y="58" width="63" height="9.8" rx="2" fill="url(#gHagerLever)" stroke="#525d69" stroke-width="0.95"/>
                 <line x1="12.5" y1="59.5" x2="71.5" y2="59.5" stroke="#eef2f6" stroke-width="1" opacity="0.75"/>
                 ${[19, 30.5, 42, 53.5, 65].map((x) => `<line x1="${x}" y1="59.4" x2="${x}" y2="66.4" stroke="#5b6571" stroke-width="0.75"/>`).join("")}
                 <rect x="15.5" y="70.2" width="18" height="6.2" rx="1.1" fill="#16a34a"/>
                 <rect x="50.5" y="70.2" width="18" height="6.2" rx="1.1" fill="#16a34a"/>
                 <line x1="24.5" y1="71.5" x2="24.5" y2="75.1" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/>
                 <line x1="59.5" y1="71.5" x2="59.5" y2="75.1" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/>`
              : `<rect x="15.5" y="59.8" width="18" height="6.2" rx="1.1" fill="#d3d9e1" stroke="#9aa3ae" stroke-width="0.6"/>
                 <rect x="50.5" y="59.8" width="18" height="6.2" rx="1.1" fill="#d3d9e1" stroke="#9aa3ae" stroke-width="0.6"/>
                 <circle cx="24.5" cy="62.9" r="2" fill="none" stroke="#1e242b" stroke-width="1.2"/>
                 <circle cx="59.5" cy="62.9" r="2" fill="none" stroke="#1e242b" stroke-width="1.2"/>
                 <rect x="10.5" y="68.2" width="63" height="9.8" rx="2" fill="url(#gHagerLever)" stroke="#525d69" stroke-width="0.95"/>
                 <line x1="12.5" y1="76.4" x2="71.5" y2="76.4" stroke="#eef2f6" stroke-width="1" opacity="0.75"/>
                 ${[19, 30.5, 42, 53.5, 65].map((x) => `<line x1="${x}" y1="69.5" x2="${x}" y2="76.5" stroke="#5b6571" stroke-width="0.75"/>`).join("")}`
          }
        </g>

        <rect x="6" y="81.6" width="72" height="10.8" rx="1.6" fill="url(#gHagerGlass)" stroke="#5aa9cc" stroke-width="0.85"/>
        <line x1="8" y1="83.1" x2="76" y2="83.1" stroke="#ffffff" stroke-width="1.2" opacity="0.82"/>
      `;
    },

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
            `<rect x="${x - 1.8}" y="7" width="3.6" height="20" rx="0.6" fill="#4f5a66" stroke="#1e242a" stroke-width="0.65"/>
             <rect x="${x - 1.8}" y="99" width="3.6" height="20" rx="0.6" fill="#4f5a66" stroke="#1e242a" stroke-width="0.65"/>`
        )
        .join("");
      return `
        <rect x="4" y="10" width="128" height="112" rx="6" fill="rgba(12,16,20,0.24)"/>
        <rect x="2" y="7" width="128" height="112" rx="5" fill="url(#gTesysBody)" stroke="#181d23" stroke-width="1.4"/>

        <rect x="2" y="28" width="6" height="70" fill="#2a3139" stroke="#181c20" stroke-width="0.7"/>
        <rect x="124" y="28" width="6" height="70" fill="#2a3139" stroke="#181c20" stroke-width="0.7"/>

        <rect x="4" y="8" width="124" height="20" rx="3" fill="url(#gTesysDeck)"/>
        <rect x="4" y="98" width="124" height="20" rx="3" fill="url(#gTesysDeck)"/>
        ${topScrews}
        ${botScrews}
        ${fins}

        <text x="12" y="35.8" fill="#e2e8f0" font-size="6.8" font-family="monospace" font-weight="800">230V / 24V</text>
        <text x="119" y="35.8" text-anchor="end" fill="#cbd5e1" font-size="5.6" font-family="monospace" font-weight="700">13 NO / 21 NC</text>

        <rect x="9" y="38.5" width="114" height="47" rx="4.5" fill="url(#gTesysSmoke)" stroke="#0d1014" stroke-width="1.35"/>
        <path d="M 10,43 Q 10,39.5 13.5,39.5 L 118.5,39.5 Q 122,39.5 122,43 L 122,52 L 10,52 Z" fill="url(#gTesysGreen)"/>
        <line x1="12" y1="40.9" x2="120" y2="40.9" stroke="#6ee787" stroke-width="0.85" opacity="0.6"/>
        <text x="15" y="48.5" fill="#ffffff" font-size="7.6" font-weight="800" letter-spacing="0.2">CONTACTEUR</text>
        <rect x="90" y="41.2" width="29" height="9" rx="1.8" fill="#ffffff"/>
        <text x="104.5" y="48" text-anchor="middle" fill="#1b1a17" font-size="7.4" font-family="monospace" font-weight="900">${c.id}</text>

        <rect x="12" y="53" width="108" height="30.5" rx="2.5" fill="#14181d" stroke="#2c353f" stroke-width="0.8"/>
        <rect x="38" y="56" width="14" height="24" rx="1.5" fill="#20262e" opacity="0.65"/>
        <rect x="55" y="64" width="12" height="8" rx="1" fill="#252c35" opacity="0.65"/>
        <path d="M 14,54 L 44,54 L 26,82.5 L 14,82.5 Z" fill="#ffffff" opacity="0.06"/>
        <text x="16" y="62.2" fill="#d2dae2" font-size="6.1" font-weight="700">Commande</text>
        <text x="16" y="71.2" fill="${on ? "#34d399" : man ? "#fbbf24" : "#94a3b8"}" font-size="5.6" font-family="monospace" font-weight="800">${on ? "BOBINE ON" : man ? "MANUEL" : "REPOS"}</text>
        <text x="16" y="79" fill="#64748b" font-size="5.3" font-family="monospace">A1–A2</text>

        <g class="comp-action-btn" data-action="contactor-test" data-comp="${c.id}">
          <title>Plongeur ${c.id} — Maintenir (ou Maj+clic) pour actionner mécaniquement les contacts hors tension</title>
          <rect x="57" y="56" width="59" height="24.5" rx="2.6" fill="#0b0e12" stroke="${active ? (on ? "#10b981" : "#f59e0b") : "#3b4550"}" stroke-width="1"/>
          <rect x="${active ? 63 : 60}" y="${active ? 60 : 58.2}" width="${active ? 47 : 53}" height="${active ? 16.5 : 20}" rx="2"
            fill="${on ? "url(#gTesysGreen)" : man ? "url(#gWagoOrange)" : "#3a434e"}"
            stroke="${active ? "#064e3b" : "#1c2228"}" stroke-width="0.95"/>
          <line x1="65" y1="${active ? 68.2 : 67.8}" x2="107" y2="${active ? 68.2 : 67.8}" stroke="${active ? "rgba(0,0,0,0.32)" : "#1f252c"}" stroke-width="1.2"/>
          <text x="86.5" y="${active ? 66.8 : 66.2}" text-anchor="middle" fill="${active ? "#ffffff" : "#d4dce4"}" font-size="6" font-family="monospace" font-weight="900">${on ? "COLLÉ" : man ? "TEST" : "OUVERT"}</text>
        </g>

        <rect x="11" y="87" width="9.5" height="9.5" rx="1" fill="#e2e8f0"/>
        <rect x="12.2" y="88.2" width="2.6" height="2.6" fill="#1b2026"/>
        <rect x="16.8" y="88.2" width="2.6" height="2.6" fill="#1b2026"/>
        <rect x="12.2" y="92.8" width="2.6" height="2.6" fill="#1b2026"/>
        <rect x="16" y="92" width="1.5" height="1.5" fill="#1b2026"/>
        <rect x="18" y="93.7" width="1.4" height="1.7" fill="#1b2026"/>
        <text x="76" y="94.2" text-anchor="middle" fill="#cbd5e1" font-size="5.4" font-family="monospace" font-weight="700">13-14 NO / 21-22 NC / 33-34 NO</text>
        ${
          c.hasAux
            ? (() => {
                const axs = [
                  ["53NO", "54NO", 24],
                  ["61NC", "62NC", 52],
                  ["71NC", "72NC", 80],
                  ["83NO", "84NO", 108],
                ];
                const auxFins = [38, 66, 94]
                  .map(
                    (fx) => `
                    <rect x="${fx - 1.3}" y="27" width="2.6" height="24" rx="0.5" fill="#4f5964" stroke="#1e242a" stroke-width="0.55"/>
                    <rect x="${fx - 1.3}" y="75" width="2.6" height="24" rx="0.5" fill="#4f5964" stroke="#1e242a" stroke-width="0.55"/>`
                  )
                  .join("");
                const auxCols = axs
                  .map(
                    ([tTop, tBot, ax]) => `
                    <text x="${ax}" y="34.2" text-anchor="middle" fill="#f1f5f9" font-size="5.5" font-family="sans-serif" font-weight="700">${tTop}</text>
                    ${screwPocket(ax, 44, 3.6, "chrome")}
                    ${screwPocket(ax, 82, 3.6, "chrome")}
                    <text x="${ax}" y="96.6" text-anchor="middle" fill="#f1f5f9" font-size="5.5" font-family="sans-serif" font-weight="700">${tBot}</text>`
                  )
                  .join("");
                return `
                  <rect x="8.5" y="28.5" width="117" height="73" rx="4.5" fill="rgba(0,0,0,0.4)"/>
                  <rect x="7" y="26" width="118" height="74" rx="4" fill="url(#gTesysBody)" stroke="#14181d" stroke-width="1.35"/>
                  <rect x="4" y="54" width="3.2" height="18" rx="1" fill="#2b323a" stroke="#14181d" stroke-width="0.7"/>
                  <rect x="124.8" y="54" width="3.2" height="18" rx="1" fill="#2b323a" stroke="#14181d" stroke-width="0.7"/>
                  ${auxFins}
                  ${auxCols}
                  <rect x="10" y="52.5" width="112" height="8.5" rx="1.2" fill="url(#gTesysGreen)"/>
                  <line x1="11.5" y1="53.6" x2="120.5" y2="53.6" stroke="#6ee787" stroke-width="0.7" opacity="0.6"/>
                  <text x="14" y="58.8" fill="#ffffff" font-size="6.1" font-family="sans-serif" font-weight="800">AUX ${c.id}</text>
                  <g class="comp-action-btn" data-action="aux-remove" data-comp="${c.id}">
                    <title>Retirer le bloc auxiliaire de ${c.id}</title>
                    <rect x="108" y="53.4" width="12.5" height="6.8" rx="1.2" fill="#064e24" stroke="#6ee787" stroke-width="0.5"/>
                    <text x="114.2" y="58.7" text-anchor="middle" fill="#ffffff" font-size="6.8" font-family="sans-serif" font-weight="800">&times;</text>
                  </g>
                  <rect x="12" y="62.2" width="54" height="10.8" rx="1.6" fill="#3a434d" stroke="#1e242a" stroke-width="0.9"/>
                  <line x1="13.5" y1="63.4" x2="64.5" y2="63.4" stroke="#5c6672" stroke-width="0.75" opacity="0.7"/>
                  <text x="39" y="69.5" text-anchor="middle" fill="#d4dce4" font-size="5.3" font-family="monospace" font-weight="700">2NO / 2NF</text>
                  <g class="comp-action-btn" data-action="contactor-test" data-comp="${c.id}">
                    <title>Plongeur ${c.id} + Auxiliaire — Maintenir (ou Maj+clic) pour tester les contacts</title>
                    <rect x="70" y="62.2" width="49" height="10.8" rx="1.6" fill="#12161b" stroke="${active ? (on ? "#10b981" : "#f59e0b") : "#283038"}" stroke-width="0.85"/>
                    <rect x="${active ? 73 : 72}" y="63.6" width="11" height="8" rx="1" fill="${on ? "#16b847" : man ? "#f59e0b" : "#242b33"}" stroke="#0b0e12" stroke-width="0.6"/>
                    <text x="101" y="69.4" text-anchor="middle" fill="${active ? "#ffffff" : "#cbd5e1"}" font-size="5.3" font-family="monospace" font-weight="900">${on ? "COLLÉ" : man ? "TEST" : "OUVERT"}</text>
                  </g>
                `;
              })()
            : ""
        }
      `;
    },

    aux_block: () => {
      const axs = [
        ["53NO", "54NO", 17],
        ["61NC", "62NC", 45],
        ["71NC", "72NC", 73],
        ["83NO", "84NO", 101],
      ];
      const auxFins = [31, 59, 87]
        .map(
          (fx) => `
          <rect x="${fx - 1.3}" y="1" width="2.6" height="24" rx="0.5" fill="#4f5964" stroke="#1e242a" stroke-width="0.55"/>
          <rect x="${fx - 1.3}" y="49" width="2.6" height="24" rx="0.5" fill="#4f5964" stroke="#1e242a" stroke-width="0.55"/>`
        )
        .join("");
      const cols = axs
        .map(
          ([tTop, tBot, ax]) => `
          <text x="${ax}" y="8.2" text-anchor="middle" fill="#f1f5f9" font-size="5.5" font-family="sans-serif" font-weight="700">${tTop}</text>
          ${screwPocket(ax, 18, 3.8, "chrome")}
          ${screwPocket(ax, 56, 3.8, "chrome")}
          <text x="${ax}" y="70.6" text-anchor="middle" fill="#f1f5f9" font-size="5.5" font-family="sans-serif" font-weight="700">${tBot}</text>`
        )
        .join("");
      return `
        <rect x="1.5" y="2" width="118" height="72" rx="4" fill="rgba(0,0,0,0.22)"/>
        <rect x="0" y="0" width="118" height="74" rx="4" fill="url(#gTesysBody)" stroke="#14181d" stroke-width="1.35"/>
        ${auxFins}
        ${cols}
        <rect x="3" y="26.5" width="112" height="8.5" rx="1.2" fill="url(#gTesysGreen)"/>
        <line x1="4.5" y1="27.6" x2="113.5" y2="27.6" stroke="#6ee787" stroke-width="0.7" opacity="0.6"/>
        <text x="59" y="32.8" text-anchor="middle" fill="#ffffff" font-size="6.1" font-family="sans-serif" font-weight="800">BLOC AUXILIAIRE</text>
        <rect x="8" y="36.6" width="66" height="10.4" rx="1.6" fill="#3a434d" stroke="#1e242a" stroke-width="0.9"/>
        <line x1="9.5" y1="37.8" x2="72.5" y2="37.8" stroke="#5c6672" stroke-width="0.75" opacity="0.7"/>
        <text x="41" y="43.6" text-anchor="middle" fill="#d4dce4" font-size="5.5" font-family="monospace" font-weight="700">2NO / 2NF</text>
        <rect x="80" y="36.6" width="30" height="10.4" rx="1.6" fill="#12161b" stroke="#283038" stroke-width="0.85"/>
        <rect x="88" y="38" width="14" height="7.6" rx="1" fill="#232a32" stroke="#0a0d10" stroke-width="0.6"/>
      `;
    },

    timer: (c) => {
      const on = !!c.on;
      const done = !!c.timedOut;
      const pct = c.delay > 0 ? Math.min(1, (c.elapsed || 0) / c.delay) : 0;
      const dialDeg = -135 + ((c.delay - 0.3) / 9.7) * 270;
      const cx = 58;
      const cy = 63;
      const rOuter = 25;
      const rArc = 20.2;
      const circ = 2 * Math.PI * (rOuter + 2.3);
      const dashOff = circ * (1 - pct);

      return `
        <rect x="4" y="10" width="112" height="112" rx="5.5" fill="rgba(12,16,20,0.24)"/>
        <rect x="2" y="7" width="112" height="112" rx="4.5" fill="url(#gTesysBody)" stroke="#181d23" stroke-width="1.4"/>
        <rect x="4" y="8" width="108" height="19.5" rx="3" fill="url(#gTesysDeck)"/>
        <rect x="4" y="98.5" width="108" height="19.5" rx="3" fill="url(#gTesysDeck)"/>
        ${[22, 58, 94].map((x) => screwPocket(x, 16, 4.2, "chrome") + screwPocket(x, 110, 4.2, "chrome")).join("")}
        <rect x="38.5" y="7" width="3.2" height="19" fill="#4f5a66" stroke="#1e242a" stroke-width="0.5"/>
        <rect x="74.3" y="7" width="3.2" height="19" fill="#4f5a66" stroke="#1e242a" stroke-width="0.5"/>
        <rect x="38.5" y="100" width="3.2" height="19" fill="#4f5a66" stroke="#1e242a" stroke-width="0.5"/>
        <rect x="74.3" y="100" width="3.2" height="19" fill="#4f5a66" stroke="#1e242a" stroke-width="0.5"/>

        <rect x="53" y="25.5" width="10" height="5.5" rx="1.2" fill="#323a43" stroke="#1c2228" stroke-width="0.6"/>
        <circle cx="58" cy="28.2" r="1.8" fill="#14181d"/>

        <text x="29.5" y="36" text-anchor="middle" fill="#f1f5f9" font-size="9" font-weight="900">−</text>
        <path d="M 48,32.5 L 36.5,34.5 L 44.5,30.2 Z" fill="#f1f5f9"/>
        <polygon points="58,36.8 55.2,31.2 60.8,31.2" fill="#ffffff"/>
        <path d="M 68,32.5 L 79.5,34.5 L 71.5,30.2 Z" fill="#f1f5f9"/>
        <text x="86.5" y="36" text-anchor="middle" fill="#f1f5f9" font-size="9" font-weight="900">+</text>

        <rect x="5.5" y="29" width="16" height="8.8" rx="1.8" fill="#ffffff"/>
        <text x="13.5" y="35.6" text-anchor="middle" fill="#1b1a17" font-size="6.1" font-family="monospace" font-weight="900">${c.id}</text>
        <text x="11" y="47" fill="#e2e8f0" font-size="5.6" font-family="sans-serif" font-weight="700">NC</text>
        <text x="105" y="47" text-anchor="end" fill="#e2e8f0" font-size="5.6" font-family="sans-serif" font-weight="700">NO</text>
        <text x="11" y="83" fill="#e2e8f0" font-size="5.6" font-family="sans-serif" font-weight="700">NC</text>
        <text x="105" y="83" text-anchor="end" fill="#e2e8f0" font-size="5.6" font-family="sans-serif" font-weight="700">NO</text>

        <circle cx="${cx}" cy="${cy}" r="${rOuter + 2.3}" fill="none" stroke="#1e242b" stroke-width="2.4"/>
        <circle cx="${cx}" cy="${cy}" r="${rOuter + 2.3}" fill="none" stroke="${done ? "#10b981" : on ? "#f59e0b" : "transparent"}" stroke-width="2.4"
          stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOff.toFixed(1)}" transform="rotate(-90 ${cx} ${cy})" stroke-linecap="round"/>

        <g class="comp-action-btn comp-dial-btn" data-action="timer-dial" data-comp="${c.id}">
          <title>Molette ${c.id} (${c.delay.toFixed(1)} s) — Glisser ou utiliser la molette souris pour régler</title>
          <circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="url(#gDialBezel)" stroke="#0a0d10" stroke-width="1.35"/>
          <circle cx="${cx}" cy="${cy}" r="${rOuter - 2.6}" fill="url(#gDialFace)" stroke="#4c5763" stroke-width="0.75"/>

          <g transform="rotate(${dialDeg.toFixed(1)} ${cx} ${cy})">
            <path d="M ${cx},${cy - rArc} A ${rArc},${rArc} 0 1,0 ${cx + rArc * 0.94},${cy - rArc * 0.34}" fill="none" stroke="#f1f5f9" stroke-width="2.6" stroke-linecap="butt"/>
            <line x1="${cx}" y1="${cy - rArc - 1.5}" x2="${cx}" y2="${cy - rArc + 3.2}" stroke="#ffffff" stroke-width="2.2"/>
            <line x1="${cx + rArc - 3.6}" y1="${cy - 8.5}" x2="${cx + rArc + 0.6}" y2="${cy - 10}" stroke="#f1f5f9" stroke-width="1.2"/>
            <line x1="${cx + rArc - 2.8}" y1="${cy - 5.5}" x2="${cx + rArc + 1.4}" y2="${cy - 6.8}" stroke="#f1f5f9" stroke-width="1.2"/>
            <line x1="${cx + rArc - 2.2}" y1="${cy - 2.5}" x2="${cx + rArc + 1.8}" y2="${cy - 3.6}" stroke="#f1f5f9" stroke-width="1.2"/>
            <line x1="${cx + rArc - 1.9}" y1="${cy + 0.5}" x2="${cx + rArc + 2.0}" y2="${cy - 0.3}" stroke="#f1f5f9" stroke-width="1.2"/>
            <text x="${cx - 10}" y="${cy - 8.5}" text-anchor="middle" fill="#e2e8f0" font-size="4.8" font-family="sans-serif" font-weight="700" transform="rotate(-42 ${cx - 10} ${cy - 8.5})">0,3</text>
            <text x="${cx - 12.5}" y="${cy + 11}" text-anchor="middle" fill="#e2e8f0" font-size="4.8" font-family="sans-serif" font-weight="700" transform="rotate(-128 ${cx - 12.5} ${cy + 11})">1</text>
            <text x="${cx + 13.5}" y="${cy + 6}" text-anchor="middle" fill="#e2e8f0" font-size="4.8" font-family="sans-serif" font-weight="700" transform="rotate(95 ${cx + 13.5} ${cy + 6})">3</text>
          </g>

          <text x="${cx}" y="${cy - 2.2}" text-anchor="middle" fill="#f1f5f9" font-size="5.6" font-family="sans-serif" font-weight="800">TEMPO</text>
          <text x="${cx}" y="${cy + 4.8}" text-anchor="middle" fill="#e2e8f0" font-size="4.5" font-family="sans-serif" font-weight="600">Travail / On delay</text>
          <text x="${cx}" y="${cy + 11.4}" text-anchor="middle" fill="${done ? "#34d399" : on ? "#fbbf24" : "#cbd5e1"}" font-size="4.9" font-family="monospace" font-weight="800">${on || done ? `${(c.elapsed || 0).toFixed(1)}s/${c.delay.toFixed(1)}s` : `${c.delay.toFixed(1)} s`}</text>
        </g>

        <g class="comp-action-btn" data-action="timer-minus" data-comp="${c.id}">
          <title>Diminuer temporisation (−0.5 s)</title>
          <rect x="5" y="54.5" width="16" height="17" rx="3.5" fill="#232a32" stroke="#5c6672" stroke-width="0.9"/>
          <text x="13" y="66.5" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="800">−</text>
        </g>
        <g class="comp-action-btn" data-action="timer-plus" data-comp="${c.id}">
          <title>Augmenter temporisation (+0.5 s)</title>
          <rect x="95" y="54.5" width="16" height="17" rx="3.5" fill="#232a32" stroke="#5c6672" stroke-width="0.9"/>
          <text x="103" y="66.5" text-anchor="middle" fill="#f8fafc" font-size="10.5" font-weight="800">+</text>
        </g>

        <rect x="16" y="89.2" width="84" height="8.6" rx="1.8" fill="#1b2026" stroke="#47525e" stroke-width="0.6"/>
        <text x="58" y="95.4" text-anchor="middle" fill="${done ? "#34d399" : on ? "#fbbf24" : "#cbd5e1"}" font-size="5.5" font-family="monospace" font-weight="800">${done ? "TEMPO ÉCOULÉE" : on ? "COMPTAGE…" : "55-56 NC / 67-68 NO"}</text>
      `;
    },

    thermal: (c) => {
      const tr = !!c.tripped;
      const ir = Number(c.irSetting || 3.25);
      const mode = c.resetMode === "A" ? "A" : "H";
      const dialAngle = ((ir - 3.25) / 0.75) * 90;

      return `
        <rect x="4" y="9" width="112" height="98" rx="4.5" fill="rgba(12,16,20,0.24)"/>
        <path d="M 14,9 L 16,2 L 21,2 L 22,9 Z" fill="#313942" stroke="#181c20" stroke-width="0.7"/>
        <path d="M 94,9 L 95,2 L 100,2 L 102,9 Z" fill="#313942" stroke="#181c20" stroke-width="0.7"/>
        ${[28, 58, 88]
          .map(
            (x) =>
              `<rect x="${x - 3.1}" y="-4" width="6.2" height="13" rx="1.4" fill="url(#gCopperPin)" stroke="#703012" stroke-width="0.8"/>`
          )
          .join("")}

        <rect x="2" y="7" width="112" height="98" rx="4" fill="url(#gTesysBody)" stroke="${tr ? "#ef4444" : "#181d23"}" stroke-width="1.45"/>

        <path d="M 4,10.8 Q 4,8.5 6.3,8.5 L 109.7,8.5 Q 112,8.5 112,10.8 L 112,21 L 4,21 Z" fill="url(#gTesysGreen)"/>
        <line x1="6" y1="9.8" x2="110" y2="9.8" stroke="#6ee787" stroke-width="0.75" opacity="0.6"/>
        <text x="9" y="17.5" fill="#ffffff" font-size="7.2" font-weight="800" letter-spacing="0.2">THERMIQUE</text>
        <rect x="86" y="10.2" width="22" height="9" rx="1.8" fill="#ffffff"/>
        <text x="97" y="17" text-anchor="middle" fill="#1b1a17" font-size="7.2" font-family="monospace" font-weight="900">${c.id}</text>

        <rect x="7" y="24.5" width="54" height="55" rx="2.5" fill="url(#gTesysFrosted)" stroke="#232a32" stroke-width="1"/>
        <path d="M 8,25.5 L 33,25.5 L 18,78.5 L 8,78.5 Z" fill="#ffffff" opacity="0.08"/>
        <text x="9.8" y="33.5" fill="#f8fafc" font-size="5.6" font-family="monospace" font-weight="800">2.5-4A</text>
        <rect x="35.5" y="28.5" width="8" height="4" rx="1.6" fill="#1c2228" stroke="#64748b" stroke-width="0.6"/>
        <text x="27" y="76" text-anchor="middle" fill="#e2e8f0" font-size="5.2" font-family="monospace" font-weight="800">Ir ${ir.toFixed(2)}A</text>

        <g class="comp-action-btn comp-dial-btn" data-action="thermal-dial" data-comp="${c.id}">
          <title>Réglage thermique Ir (${ir.toFixed(2)} A) — Cliquer ou molette souris pour ajuster (2.5–4.0 A)</title>
          <text x="27" y="45" text-anchor="middle" fill="#f1f5f9" font-size="4.8" font-family="sans-serif" font-weight="700">3</text>
          <text x="13.5" y="58.5" text-anchor="middle" fill="#f1f5f9" font-size="4.5" font-family="sans-serif" font-weight="700">2.5</text>
          <text x="40.5" y="58.5" text-anchor="middle" fill="#f1f5f9" font-size="4.6" font-family="sans-serif" font-weight="700">4</text>
          <circle cx="27" cy="56.5" r="8.4" fill="#464f5a" stroke="#e2e8f0" stroke-width="0.9"/>
          <g transform="rotate(${dialAngle.toFixed(1)} 27 56.5)">
            <line x1="23.8" y1="56.5" x2="30.2" y2="56.5" stroke="#181c20" stroke-width="1.8" stroke-linecap="round"/>
            <line x1="27" y1="53.3" x2="27" y2="59.7" stroke="#181c20" stroke-width="1.8" stroke-linecap="round"/>
            <polygon points="27,48.6 25.3,52.2 28.7,52.2" fill="#ffffff"/>
          </g>
        </g>

        <g class="comp-action-btn" data-action="thermal-mode" data-comp="${c.id}">
          <title>Mode réarmement : ${mode === "H" ? "H (Manuel — appuyer sur RESET)" : "A (Automatique — réarmement auto 3s)"} — Cliquer pour basculer</title>
          <rect x="46.5" y="33.5" width="11" height="41" rx="1.6" fill="#2c333b" stroke="#181c20" stroke-width="0.75"/>
          <text x="52" y="43.5" text-anchor="middle" fill="${mode === "H" ? "#ffffff" : "#94a3b8"}" font-size="6.2" font-weight="800">H</text>
          <rect x="48.2" y="${mode === "H" ? 46.5 : 53.5}" width="7.6" height="8.5" rx="1.2" fill="${tr ? "#ef4444" : mode === "A" ? "#38bdf8" : "#5c6672"}" stroke="#14181d" stroke-width="0.65"/>
          <text x="52" y="71" text-anchor="middle" fill="${mode === "A" ? "#ffffff" : "#94a3b8"}" font-size="6.2" font-weight="800">A</text>
        </g>

        <g class="comp-action-btn" data-action="thermal-reset" data-comp="${c.id}">
          <title>Bouton RESET bleu — Cliquer pour réarmer le relais thermique ${c.id}</title>
          <text x="84" y="34" text-anchor="end" fill="#e2e8f0" font-size="5.6" font-weight="800">RESET</text>
          <rect x="88" y="25.5" width="18" height="12.5" rx="2.2" fill="url(#gBlueReset)" stroke="${tr ? "#93c5fd" : "#0e2d5e"}" stroke-width="${tr ? "1.4" : "0.95"}"/>
          <line x1="90" y1="27.2" x2="104" y2="27.2" stroke="#93c5fd" stroke-width="1" opacity="0.75"/>
        </g>

        <rect x="65" y="42.5" width="43" height="12" rx="1.8" fill="${tr ? "#7f1d1d" : "#2f3740"}" stroke="${tr ? "#f87171" : "#1c2228"}" stroke-width="0.8"/>
        <text x="86.5" y="50.5" text-anchor="middle" fill="${tr ? "#ffffff" : "#cbd5e1"}" font-size="5.4" font-family="monospace" font-weight="800">${tr ? "DÉFAUT 97-98" : "OK / 95-96"}</text>

        <g class="comp-action-btn" data-action="thermal-stop" data-comp="${c.id}">
          <title>Bouton STOP rouge — Cliquer pour simuler une surcharge thermique</title>
          <text x="84" y="68" text-anchor="end" fill="#e2e8f0" font-size="5.6" font-weight="800">STOP</text>
          <rect x="88" y="58.5" width="18" height="15.5" rx="2.2" fill="url(#gRedStop)" stroke="#7f1d1d" stroke-width="0.95"/>
          <line x1="90" y1="60.2" x2="104" y2="60.2" stroke="#fca5a5" stroke-width="1" opacity="0.7"/>
        </g>

        <rect x="4" y="84" width="108" height="20" rx="3" fill="url(#gTesysDeck)"/>
        ${[20, 46, 72, 98].map((x) => screwPocket(x, 96, 3.8, "chrome")).join("")}
      `;
    },

    tb_x21: (c) => {
      const liveMap = c.liveMap || {};
      const bridges = c.bridges || {};
      const liveDot = (cx, cy, st) => {
        if (!st) return `<circle cx="${cx}" cy="${cy}" r="1.8" fill="#334155" opacity="0.26"/>`;
        const col = st === 1 ? "#ef4444" : st === 2 ? "#38bdf8" : "#4ade80";
        return `<circle cx="${cx}" cy="${cy}" r="3.2" fill="${col}" opacity="0.32"/><circle cx="${cx}" cy="${cy}" r="2" fill="${col}" stroke="#ffffff" stroke-width="0.45"/>`;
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
            <rect x="${9 + i * 23}" y="8" width="20" height="58" rx="1.8" fill="${fill}" stroke="#3a434e" stroke-width="0.95"/>
            ${
              earth
                ? `<rect x="${10 + i * 23}" y="9" width="7.5" height="56" rx="1" fill="#eab308" opacity="0.88"/>
                   <path d="M ${10 + i * 23},22 L ${28 + i * 23},14 L ${28 + i * 23},20 L ${10 + i * 23},28 Z" fill="#facc15" opacity="0.72"/>
                   <path d="M ${10 + i * 23},50 L ${28 + i * 23},42 L ${28 + i * 23},48 L ${10 + i * 23},56 Z" fill="#facc15" opacity="0.72"/>`
                : ""
            }
            <rect x="${12 + i * 23}" y="18.5" width="14" height="6.2" rx="1" fill="${dark}" opacity="0.72"/>
            <rect x="${14 + i * 23}" y="27.2" width="10" height="5.5" rx="0.9" fill="#1e242b" opacity="0.65"/>
            ${liveDot(19 + i * 23, 55.5, liveMap[i + 1])}
            <rect x="${12 + i * 23}" y="37" width="14" height="12" rx="1.3" fill="#ffffff" stroke="#64748b" stroke-width="0.7"/>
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
              <title>${on ? `Pontage ${c.id}:${n}–${n + 1} posé — Cliquer pour retirer` : `Cliquer pour poser un pontage entre ${c.id}:${n} et ${c.id}:${n + 1}`}</title>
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
        <rect x="0" y="14" width="9" height="48" rx="1.8" fill="#5d6875" stroke="#222830" stroke-width="1"/>
        <rect x="2" y="23" width="5" height="26" rx="1" fill="#e2e8f0" opacity="0.85"/>
        <rect x="122" y="14" width="8" height="48" rx="1.8" fill="#5d6875" stroke="#222830" stroke-width="1"/>
        <rect x="123.5" y="23" width="5" height="26" rx="1" fill="#e2e8f0" opacity="0.85"/>
        ${slices}
        ${bridgeHtml}
        <rect x="18" y="64" width="94" height="12" rx="3" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="0.8"/>
        <text x="65" y="72.5" text-anchor="middle" fill="#1b1a17" font-size="7.2" font-family="monospace" font-weight="800">${c.id} / 1:L / 4:N / 5:PE</text>
      `;
    },

    tb_x23: (c) => {
      const liveMap = c.liveMap || {};
      const bridges = c.bridges || {};
      const liveDot = (cx, cy, st) => {
        if (!st) return `<circle cx="${cx}" cy="${cy}" r="1.8" fill="#334155" opacity="0.26"/>`;
        const col = st === 1 ? "#ef4444" : st === 2 ? "#38bdf8" : "#4ade80";
        return `<circle cx="${cx}" cy="${cy}" r="3.2" fill="${col}" opacity="0.32"/><circle cx="${cx}" cy="${cy}" r="2" fill="${col}" stroke="#ffffff" stroke-width="0.45"/>`;
      };
      const slices = Array.from({ length: 6 }, (_, i) => {
        const isEarth = i === 5;
        const isBlue = i === 4;
        const fill = isEarth ? "url(#gWagoGreen)" : isBlue ? "url(#gWagoBlue)" : "url(#gWagoGrey)";
        const dark = isEarth ? "#175924" : isBlue ? "#005685" : "#6c7480";
        return `
          <rect x="${9 + i * 23}" y="8" width="20" height="58" rx="1.8" fill="${fill}" stroke="#3a434e" stroke-width="0.95"/>
          ${
            isEarth
              ? `<rect x="${10 + i * 23}" y="9" width="7.5" height="56" rx="1" fill="#eab308" opacity="0.88"/>
                 <path d="M ${10 + i * 23},22 L ${28 + i * 23},14 L ${28 + i * 23},20 L ${10 + i * 23},28 Z" fill="#facc15" opacity="0.72"/>
                 <path d="M ${10 + i * 23},50 L ${28 + i * 23},42 L ${28 + i * 23},48 L ${10 + i * 23},56 Z" fill="#facc15" opacity="0.72"/>`
              : ""
          }
          <rect x="${12 + i * 23}" y="18.5" width="14" height="6.2" rx="1" fill="${dark}" opacity="0.72"/>
          <rect x="${14 + i * 23}" y="27.2" width="10" height="5.5" rx="0.9" fill="#1e242b" opacity="0.65"/>
          ${liveDot(19 + i * 23, 55.5, liveMap[i + 1])}
          <rect x="${12 + i * 23}" y="37" width="14" height="12" rx="1.3" fill="#ffffff" stroke="#64748b" stroke-width="0.7"/>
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
              <title>${on ? `Pontage ${c.id}:${n}–${n + 1} posé — Cliquer pour retirer` : `Cliquer pour poser un pontage entre ${c.id}:${n} et ${c.id}:${n + 1}`}</title>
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
        <rect x="0" y="14" width="9" height="48" rx="1.8" fill="#5d6875" stroke="#222830" stroke-width="1"/>
        <rect x="2" y="23" width="5" height="26" rx="1" fill="#e2e8f0" opacity="0.85"/>
        <rect x="145" y="14" width="8" height="48" rx="1.8" fill="#5d6875" stroke="#222830" stroke-width="1"/>
        <rect x="146.5" y="23" width="5" height="26" rx="1" fill="#e2e8f0" opacity="0.85"/>
        ${slices}
        ${bridgeHtml}
        <rect x="30" y="64" width="94" height="12" rx="3" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="0.8"/>
        <text x="77" y="72.5" text-anchor="middle" fill="#1b1a17" font-size="7.2" font-family="monospace" font-weight="800">${c.id} / PUISSANCE</text>
      `;
    },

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
          <rect x="${7 + i * 21.5}" y="8" width="19" height="58" rx="1.8" fill="url(#gWagoGrey)" stroke="${isOpen ? "#dc2626" : "#3a434e"}" stroke-width="${isOpen ? "1.1" : "0.95"}"/>
          <rect x="${10.5 + i * 21.5}" y="19" width="12" height="4" rx="0.9" fill="#5d6875" opacity="0.7"/>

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
          <circle cx="${13 + i * 21.5}" cy="35" r="1.4" fill="${isOpen ? "#dc2626" : "#ea580c"}" stroke="#7c2d12" stroke-width="0.3"/>
          <circle cx="${20 + i * 21.5}" cy="35" r="1.4" fill="${isOpen ? "#dc2626" : "#ea580c"}" stroke="#7c2d12" stroke-width="0.3"/>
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
            <title>${on ? `Pontage ${c.id}:${n}–${n + 1} posé — Cliquer pour retirer` : `Cliquer pour poser un peigne de pontage entre ${c.id}:${n} et ${c.id}:${n + 1}`}</title>
            <rect x="${mx - 4}" y="18" width="8" height="6.5" rx="1.5" fill="transparent"/>
            ${
              on
                ? `<rect x="${x1 - 1.5}" y="19.3" width="${x2 - x1 + 3}" height="3.8" rx="1.3" fill="url(#gWagoOrange)" stroke="#7c2d12" stroke-width="0.7"/>`
                : `<rect class="tb-bridge-hint" x="${mx - 3}" y="19.8" width="6" height="2.6" rx="0.8" fill="#475569" opacity="0.28"/>`
            }
          </g>`;
      }).join("");
      return `
        <rect x="0" y="14" width="7" height="48" rx="1.8" fill="#5d6875" stroke="#222830" stroke-width="1"/>
        <rect x="221" y="14" width="7" height="48" rx="1.8" fill="#5d6875" stroke="#222830" stroke-width="1"/>
        ${slices}
        ${bridgeHtml}
        <rect x="44" y="64" width="140" height="12" rx="3" fill="#eaf4f2" stroke="#bfe0da" stroke-width="0.8"/>
        <text x="114" y="72.5" text-anchor="middle" fill="#0f6b5e" font-size="7.2" font-family="monospace" font-weight="800">${c.id} / POSTE 2 (1..10)</text>
      `;
    },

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
          <rect x="${6 + i * 23.5}" y="6" width="21" height="48" rx="1.8" fill="url(#gWagoGrey)" stroke="${isOpen ? "#dc2626" : "#3a434e"}" stroke-width="${isOpen ? "1.1" : "0.95"}"/>
          <rect x="${10 + i * 23.5}" y="15.5" width="13" height="3.8" rx="0.9" fill="#5d6875" opacity="0.7"/>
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
          <circle cx="${13 + i * 23.5}" cy="30" r="1.3" fill="${isOpen ? "#dc2626" : "#ea580c"}" stroke="#7c2d12" stroke-width="0.3"/>
          <circle cx="${20 + i * 23.5}" cy="30" r="1.3" fill="${isOpen ? "#dc2626" : "#ea580c"}" stroke="#7c2d12" stroke-width="0.3"/>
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
            <title>${on ? `Pontage Poste 2 X22:${n}–${n + 1} posé — Cliquer pour retirer` : `Cliquer pour poser un peigne de pontage entre Poste 2 X22:${n} et ${n + 1}`}</title>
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

    btn: (c) => {
      const p = !!c.pressed;
      const cy = p ? 35.2 : 34;
      const capGrad = c.color === "#dc2626" ? "url(#gBtnRed)" : c.color === "#16a34a" ? "url(#gBtnGreen)" : c.color;
      return `
        <text x="48" y="10.5" text-anchor="middle" fill="#1b1a17" font-size="10" font-family="monospace" font-weight="800">${c.id}${c.latch ? " [V]" : ""}</text>

        <rect x="19" y="24" width="58" height="20" rx="3" fill="url(#gTesysBody)" stroke="#181c20" stroke-width="1"/>
        <line x1="14" y1="34" x2="24" y2="34" stroke="#94a3b8" stroke-width="2.4"/>
        <line x1="72" y1="34" x2="82" y2="34" stroke="#94a3b8" stroke-width="2.4"/>

        <rect x="26" y="14.5" width="7" height="39" rx="2.5" fill="#169844" stroke="#0d6b30" stroke-width="0.7"/>
        <rect x="63" y="14.5" width="7" height="39" rx="2.5" fill="#169844" stroke="#0d6b30" stroke-width="0.7"/>
        <circle cx="48" cy="34" r="21.8" fill="#169844" stroke="#0d6b30" stroke-width="0.8"/>

        <circle cx="48" cy="34.8" r="20.6" fill="rgba(0,0,0,0.22)"/>
        <circle cx="48" cy="34" r="20.4" fill="url(#gXb5Bezel)" stroke="#1c2127" stroke-width="1.2"/>
        <circle cx="48" cy="34" r="18.6" fill="none" stroke="#646e7a" stroke-width="0.7" opacity="0.65"/>

        <g class="comp-action-btn" data-action="btn-press" data-comp="${c.id}">
          <title>Bouton ${c.id} (${c.no ? "NO 13-14" : "NF 11-12"}) — Appuyer (ou Maj+clic pour maintenir, fonctionne aussi hors tension)</title>
          <circle cx="48" cy="${cy}" r="${p ? 15.6 : 16.9}" fill="${capGrad}" stroke="#1c2127" stroke-width="1"/>
          <circle cx="48" cy="${cy}" r="${p ? 14.1 : 15.4}" fill="none" stroke="#ffffff" stroke-width="0.75" opacity="${p ? "0.1" : "0.22"}"/>
          <path d="M 36.5,${cy - 5.2} A 13.8,13.8 0 0,1 59.5,${cy - 5.2}" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="${p ? "0.12" : "0.26"}"/>
          ${c.sym === "I" ? `<line x1="48" y1="${cy - 5.8}" x2="48" y2="${cy + 5.8}" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.92"/>` : ""}
          ${c.sym === "O" ? `<circle cx="48" cy="${cy}" r="5.5" fill="none" stroke="#ffffff" stroke-width="2.2" opacity="0.92"/>` : ""}
        </g>
      `;
    },

    au: (c) => {
      const p = !!c.pressed;
      const cy = p ? 35.4 : 34;
      const rHead = p ? 15.0 : 16.8;
      const twistDeg = p ? -45 : 0;
      const notchAngles = [-105, -90, -75, -15, 0, 15, 75, 90, 105, 165, 180, 195];
      const notches = notchAngles
        .map((deg) => {
          const ang = ((deg + twistDeg) * Math.PI) / 180;
          const nx = 48 + Math.cos(ang) * (rHead - 0.3);
          const ny = cy + Math.sin(ang) * (rHead - 0.3);
          return `<circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="1.45" fill="#7c1614"/>`;
        })
        .join("");
      return `
        <text x="48" y="10.5" text-anchor="middle" fill="#1b1a17" font-size="9.5" font-family="monospace" font-weight="800">${c.id}</text>
        <rect x="20" y="23" width="56" height="22" rx="3" fill="url(#gTesysBody)" stroke="#181c20" stroke-width="1"/>
        <rect x="25" y="21.5" width="46" height="25" rx="3" fill="#b8c0ca" opacity="0.35"/>
        <line x1="14" y1="34" x2="24" y2="34" stroke="#94a3b8" stroke-width="2.4"/>
        <line x1="72" y1="34" x2="82" y2="34" stroke="#94a3b8" stroke-width="2.4"/>

        <circle cx="48" cy="34.8" r="22" fill="rgba(0,0,0,0.22)"/>
        <circle cx="48" cy="34" r="21.8" fill="#169844" stroke="#0d6b30" stroke-width="0.9"/>
        <circle cx="48" cy="34" r="19.6" fill="url(#gYellowCollar)" stroke="#a16207" stroke-width="1.1"/>

        <g class="comp-action-btn" data-action="au-toggle" data-comp="${c.id}">
          <title>Arrêt d'urgence ${c.id} (${p ? "VERROUILLÉ — cliquer pour tourner 1/4 de tour et déverrouiller" : "Prêt — cliquer pour enclencher"})</title>
          ${notches}
          <circle cx="48" cy="${cy}" r="${rHead}" fill="url(#gAuRed)" stroke="#7c1614" stroke-width="1.15"/>
          <path d="M 37.5,${cy - 5.5} A 12,12 0 0,1 58.5,${cy - 5.5}" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.22"/>
          <g transform="rotate(${twistDeg} 48 ${cy})">
            <path d="M 55.2,${cy - 2.6} A 8.6,8.6 0 1,1 45.2,${cy - 7.8}" fill="none" stroke="#7c1614" stroke-width="2.3" stroke-linecap="round"/>
            <polygon points="46.2,${cy - 11.2} 41.2,${cy - 6.8} 47.2,${cy - 4.8}" fill="#7c1614"/>
            <path d="M 55.2,${cy - 3.3} A 8.6,8.6 0 1,1 45.2,${cy - 8.5}" fill="none" stroke="#f87171" stroke-width="0.85" stroke-linecap="round" opacity="0.55"/>
          </g>
          ${p ? `<rect x="34" y="${cy + 2}" width="28" height="8.5" rx="2" fill="#7f1d1d" stroke="#fef08a" stroke-width="0.6"/><text x="48" y="${cy + 8.3}" text-anchor="middle" fill="#fef08a" font-size="6" font-weight="900">STOP</text>` : ""}
        </g>
      `;
    },

    lamp: (c) => {
      const on = !!c.on;
      const isG = c.color === "#16a34a";
      const isR = c.color === "#dc2626";
      const lensFill = isG
        ? on ? "url(#gLensGreenOn)" : "url(#gLensGreenOff)"
        : isR
          ? on ? "url(#gLensRedOn)" : "url(#gLensRedOff)"
          : on ? "url(#gLensAmberOn)" : "url(#gLensAmberOff)";
      const rimStroke = isG ? "#15803d" : isR ? "#991b1b" : "#b45309";
      const innerRim = isG ? (on ? "#bbf7d0" : "#22c55e") : isR ? (on ? "#fecaca" : "#ef4444") : on ? "#fef08a" : "#fb923c";
      return `
        <text x="48" y="10.5" text-anchor="middle" fill="#1b1a17" font-size="10" font-family="monospace" font-weight="800">${c.id}</text>
        <rect x="19" y="24" width="58" height="20" rx="3" fill="url(#gTesysBody)" stroke="#181c20" stroke-width="1"/>
        <line x1="14" y1="34" x2="24" y2="34" stroke="#94a3b8" stroke-width="2.4"/>
        <line x1="72" y1="34" x2="82" y2="34" stroke="#94a3b8" stroke-width="2.4"/>

        <rect x="27" y="14.8" width="6.5" height="38.4" rx="2.4" fill="#169844" stroke="#0d6b30" stroke-width="0.65"/>
        <rect x="62.5" y="14.8" width="6.5" height="38.4" rx="2.4" fill="#169844" stroke="#0d6b30" stroke-width="0.65"/>
        <circle cx="48" cy="34" r="21.2" fill="#169844" stroke="#0d6b30" stroke-width="0.75"/>

        ${on ? `<circle cx="48" cy="34" r="26" fill="${c.color}" opacity="0.48" filter="url(#lampGlow)"/>` : ""}
        <circle cx="48" cy="34.7" r="20.2" fill="rgba(0,0,0,0.22)"/>
        <circle cx="48" cy="34" r="20" fill="${lensFill}" stroke="${rimStroke}" stroke-width="1.2"/>
        <circle cx="48" cy="34" r="17.2" fill="none" stroke="${innerRim}" stroke-width="${on ? "1.6" : "1.1"}" opacity="${on ? "0.85" : "0.45"}"/>
        <circle cx="48" cy="34" r="14.6" fill="none" stroke="#000000" stroke-width="0.65" opacity="0.22"/>
        ${on ? `<circle cx="48" cy="34" r="9.5" fill="#ffffff" fill-opacity="0.35"/><circle cx="48" cy="34" r="4.8" fill="#ffffff" fill-opacity="0.72"/>` : ""}
        <path d="M 35.5,25.8 A 15,15 0 0,1 59.5,24.2" fill="none" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round" opacity="${on ? "0.82" : "0.34"}"/>
      `;
    },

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
        <rect x="2" y="2" width="262" height="172" rx="12" fill="#fbfcfd" stroke="#334155" stroke-width="1.5"/>
        <rect x="10" y="10" width="246" height="23" rx="5" fill="#edf0f3"/>
        <text x="18" y="25" fill="#1b1a17" font-size="9" font-family="monospace" font-weight="800">MOTEUR 3~ / ${c.id}</text>
        <text x="248" y="25" text-anchor="end" fill="${modeCol}" font-size="9" font-family="monospace" font-weight="800">${c.mode || "ARRÊT"}</text>

        <rect x="64" y="40" width="38" height="14" rx="2.5" fill="url(#gHagerBody)" stroke="#334155" stroke-width="1.3"/>
        <rect x="62" y="38" width="42" height="5" rx="1.5" fill="#94a3b8" stroke="#334155" stroke-width="1"/>
        <rect x="102" y="43" width="7" height="7" rx="1.5" fill="#64748b" stroke="#334155" stroke-width="0.9"/>

        <path d="M 38,55 L 24,60 Q 16,64 16,85 Q 16,106 24,110 L 38,115 Z" fill="url(#gMotorBody)" stroke="#1e293b" stroke-width="1.4"/>
        ${[68, 76, 85, 94, 102].map((y) => `<line x1="20" y1="${y}" x2="32" y2="${y}" stroke="#1e293b" stroke-width="1.7" stroke-linecap="round"/>`).join("")}

        <rect x="38" y="53" width="88" height="64" rx="6" fill="url(#gMotorBody)" stroke="#1e293b" stroke-width="1.5"/>
        ${fins}
        <rect x="64" y="75" width="36" height="18" rx="1.5" fill="#f1f5f9" stroke="#1e293b" stroke-width="0.9"/>
        <text x="82" y="83" text-anchor="middle" fill="#1b1a17" font-size="5.5" font-family="monospace" font-weight="800">400V 50Hz</text>
        <text x="82" y="90" text-anchor="middle" fill="#0f6b5e" font-size="5.5" font-family="monospace" font-weight="800">In 7.2A</text>

        <path d="M 126,55 L 136,61 L 136,109 L 126,115 Z" fill="url(#gMotorBody)" stroke="#1e293b" stroke-width="1.4"/>
        <rect x="136" y="78" width="20" height="14" rx="2" fill="url(#gShaftSteel)" stroke="#334155" stroke-width="1.2"/>
        <rect x="141" y="82" width="12" height="3.5" rx="1" fill="#64748b"/>

        <path d="M 44,117 L 38,127 L 60,127 L 56,117 Z" fill="#475569" stroke="#1e293b" stroke-width="1.2"/>
        <path d="M 106,117 L 102,127 L 124,127 L 118,117 Z" fill="#475569" stroke="#1e293b" stroke-width="1.2"/>
        <line x1="24" y1="128" x2="144" y2="128" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>

        <circle cx="208" cy="84" r="33" fill="${run ? "#eaf4f2" : "#f1f5f9"}" stroke="${modeCol}" stroke-width="2"/>
        <circle cx="208" cy="84" r="27" fill="none" stroke="${modeCol}" stroke-width="0.9" stroke-dasharray="4 3" opacity="0.5"/>
        <g transform="rotate(${Math.round(c.angle || 0)} 208 84)">
          <line x1="208" y1="58" x2="208" y2="110" stroke="${modeCol}" stroke-width="3" stroke-linecap="round"/>
          <line x1="182" y1="84" x2="234" y2="84" stroke="${modeCol}" stroke-width="3" stroke-linecap="round"/>
          <circle cx="208" cy="64" r="4.2" fill="${run ? "#0f6b5e" : "#868077"}"/>
        </g>
        <circle cx="208" cy="84" r="9" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.5"/>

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
