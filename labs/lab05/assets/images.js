/**
 * labs/lab05/assets/images.js — Ressources graphiques vectorielles (Labo 05 · Groupement de résistances)
 * Icônes SVG autonomes dans ./images/*.svg + résistances 3D à anneaux IEC dynamiques.
 */

export {
  fmtNum,
  DMM_UNITS,
  formatDmmReading,
  renderSharedPsuInto,
  syncSharedPsuUI,
  renderSharedDmmInto,
  syncSharedDmmUI,
  renderLiveSchematic,
  mountLabThumbnails,
} from "../../../shared/assets/dc/images.js";

export const LAB_IMAGES = Object.freeze(
  Object.fromEntries(["jumper","r1","r2","r3","psu","dmm1","dmm2","dmm3"].map((k) => [k, `./assets/images/${k}.svg`]))
);

const IEC_COLORS = ["#1c1917", "#7c2d12", "#dc2626", "#ea580c", "#eab308", "#16a34a", "#2563eb", "#7c3aed", "#64748b", "#f8fafc"];

export function resistorBandsColors(ohms) {
  const val = Math.max(10, Math.round(ohms));
  const str = String(val);
  const d1 = Number(str[0]) || 1;
  const d2 = Number(str[1]) || 0;
  const mult = Math.max(0, Math.min(9, str.length - 2));
  return [IEC_COLORS[d1], IEC_COLORS[d2], IEC_COLORS[mult]];
}

export function buildResistorSvg(key, ohms, orientation) {
  const [b1, b2, b3] = resistorBandsColors(ohms);
  const isV = orientation === "v";
  const vb = isV ? "0 0 58 114" : "0 0 114 46";
  const inner = `
    <defs>
      <linearGradient id="resLeadG-${key}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f4f4f5" />
        <stop offset="45%" stop-color="#a1a1aa" />
        <stop offset="100%" stop-color="#52525b" />
      </linearGradient>
      <linearGradient id="resBodyG-${key}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f3d69b" />
        <stop offset="30%" stop-color="#e3b96f" />
        <stop offset="78%" stop-color="#c49144" />
        <stop offset="100%" stop-color="#8c6223" />
      </linearGradient>
    </defs>
    <rect x="0" y="20" width="114" height="6" rx="3" fill="url(#resLeadG-${key})" stroke="#3f3f46" stroke-width="0.9" />
    <circle cx="4" cy="23" r="4.2" fill="#e4e4e7" stroke="#27272a" stroke-width="1.3" />
    <circle cx="110" cy="23" r="4.2" fill="#e4e4e7" stroke="#27272a" stroke-width="1.3" />
    <path d="M 19 10 C 19 6, 31 6, 34 10 L 80 10 C 83 6, 95 6, 95 10 L 95 36 C 95 40, 83 40, 80 36 L 34 36 C 31 40, 19 40, 19 36 Z"
          fill="url(#resBodyG-${key})" stroke="#6b4714" stroke-width="1.4" />
    <rect x="33" y="10.5" width="7" height="25" fill="${b1}" />
    <rect x="46" y="10.5" width="7" height="25" fill="${b2}" />
    <rect x="59" y="10.5" width="7" height="25" fill="${b3}" />
    <rect x="75" y="10.5" width="6" height="25" fill="#d4a017" />
    <path d="M 24 12.5 L 90 12.5" stroke="rgba(255,255,255,0.52)" stroke-width="3" stroke-linecap="round" />
  `;
  return `<svg class="real-comp-svg" viewBox="${vb}" aria-hidden="true">${isV ? `<g transform="translate(52,0) rotate(90)">${inner}</g>` : inner}</svg>`;
}

import { mountLabThumbnails as _mountLabThumbnails } from "../../../shared/assets/dc/images.js";

export const LAB_IMAGE_SVGS = Object.freeze({
  "dmm1": "<svg aria-hidden=\"true\" width=\"60\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 60 40\">\n                  <rect x=\"12\" y=\"2\" width=\"36\" height=\"36\" rx=\"5\" fill=\"#eab308\" stroke=\"#854d0e\" stroke-width=\"1.4\" />\n                  <rect x=\"16\" y=\"6\" width=\"28\" height=\"11\" rx=\"2\" fill=\"#d9e3d0\" stroke=\"#475569\" stroke-width=\"1\" />\n                  <text x=\"30\" y=\"14\" text-anchor=\"middle\" font-family=\"monospace\" font-size=\"7.5\" font-weight=\"700\" fill=\"#1e293b\">0.0mA</text>\n                  <circle cx=\"30\" cy=\"24\" r=\"4.5\" fill=\"#27272a\" stroke=\"#52525b\" stroke-width=\"1\" />\n                  <circle cx=\"22\" cy=\"33\" r=\"2.6\" fill=\"#dc2626\" />\n                  <circle cx=\"38\" cy=\"33\" r=\"2.6\" fill=\"#18181b\" />\n                </svg>",
  "dmm2": "<svg aria-hidden=\"true\" width=\"60\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 60 40\">\n                  <rect x=\"12\" y=\"2\" width=\"36\" height=\"36\" rx=\"5\" fill=\"#eab308\" stroke=\"#854d0e\" stroke-width=\"1.4\" />\n                  <rect x=\"16\" y=\"6\" width=\"28\" height=\"11\" rx=\"2\" fill=\"#d9e3d0\" stroke=\"#475569\" stroke-width=\"1\" />\n                  <text x=\"30\" y=\"14\" text-anchor=\"middle\" font-family=\"monospace\" font-size=\"7.5\" font-weight=\"700\" fill=\"#1e293b\">0.00V</text>\n                  <circle cx=\"30\" cy=\"24\" r=\"4.5\" fill=\"#27272a\" stroke=\"#52525b\" stroke-width=\"1\" />\n                  <circle cx=\"22\" cy=\"33\" r=\"2.6\" fill=\"#dc2626\" />\n                  <circle cx=\"38\" cy=\"33\" r=\"2.6\" fill=\"#18181b\" />\n                </svg>",
  "dmm3": "<svg aria-hidden=\"true\" width=\"60\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 60 40\">\n                  <rect x=\"12\" y=\"2\" width=\"36\" height=\"36\" rx=\"5\" fill=\"#f59e0b\" stroke=\"#92400e\" stroke-width=\"1.4\" />\n                  <rect x=\"16\" y=\"6\" width=\"28\" height=\"11\" rx=\"2\" fill=\"#d9e3d0\" stroke=\"#475569\" stroke-width=\"1\" />\n                  <text x=\"30\" y=\"14\" text-anchor=\"middle\" font-family=\"monospace\" font-size=\"7.5\" font-weight=\"700\" fill=\"#1e293b\">OHM</text>\n                  <circle cx=\"30\" cy=\"24\" r=\"4.5\" fill=\"#27272a\" stroke=\"#52525b\" stroke-width=\"1\" />\n                  <circle cx=\"22\" cy=\"33\" r=\"2.6\" fill=\"#dc2626\" />\n                  <circle cx=\"38\" cy=\"33\" r=\"2.6\" fill=\"#18181b\" />\n                </svg>",
  "jumper": "<svg aria-hidden=\"true\" width=\"60\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 60 40\">\n                  <rect x=\"6\" y=\"12\" width=\"48\" height=\"16\" rx=\"6\" fill=\"#27272a\" stroke=\"#09090b\" stroke-width=\"1.4\" />\n                  <circle cx=\"14\" cy=\"20\" r=\"4\" fill=\"#e4e4e7\" stroke=\"#52525b\" stroke-width=\"1.2\" />\n                  <circle cx=\"46\" cy=\"20\" r=\"4\" fill=\"#e4e4e7\" stroke=\"#52525b\" stroke-width=\"1.2\" />\n                  <line x1=\"20\" y1=\"20\" x2=\"40\" y2=\"20\" stroke=\"#a1a1aa\" stroke-width=\"2.4\" stroke-linecap=\"round\" />\n                </svg>",
  "psu": "<svg aria-hidden=\"true\" width=\"60\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 60 40\">\n                  <rect x=\"4\" y=\"4\" width=\"52\" height=\"32\" rx=\"5\" fill=\"#e7e4dc\" stroke=\"#9e988c\" stroke-width=\"1.5\" />\n                  <rect x=\"9\" y=\"9\" width=\"33\" height=\"12\" rx=\"2\" fill=\"#13221f\" />\n                  <text x=\"25.5\" y=\"18\" text-anchor=\"middle\" font-family=\"monospace\" font-size=\"8\" font-weight=\"700\" fill=\"#34d399\">10.0V</text>\n                  <circle cx=\"48\" cy=\"14\" r=\"2.6\" fill=\"#16a34a\" />\n                  <circle cx=\"18\" cy=\"29\" r=\"3.6\" fill=\"#1c1917\" stroke=\"#dc2626\" stroke-width=\"2\" />\n                  <circle cx=\"34\" cy=\"29\" r=\"3.6\" fill=\"#1c1917\" stroke=\"#27272a\" stroke-width=\"2\" />\n                </svg>",
  "r1": "<svg aria-hidden=\"true\" width=\"60\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 60 40\">\n                  <line x1=\"3\" y1=\"20\" x2=\"57\" y2=\"20\" stroke=\"#71717a\" stroke-width=\"3.2\" stroke-linecap=\"round\" />\n                  <rect x=\"11\" y=\"10\" width=\"10\" height=\"20\" rx=\"4.5\" fill=\"#e0b670\" stroke=\"#855820\" stroke-width=\"1.2\" />\n                  <rect x=\"39\" y=\"10\" width=\"10\" height=\"20\" rx=\"4.5\" fill=\"#e0b670\" stroke=\"#855820\" stroke-width=\"1.2\" />\n                  <rect x=\"17\" y=\"12\" width=\"26\" height=\"16\" fill=\"#e7c382\" stroke=\"#855820\" stroke-width=\"1.2\" />\n                  <rect x=\"20\" y=\"12.5\" width=\"3.5\" height=\"15\" fill=\"#78350f\" />\n                  <rect x=\"25.5\" y=\"12.5\" width=\"3.5\" height=\"15\" fill=\"#18181b\" />\n                  <rect x=\"31\" y=\"12.5\" width=\"3.5\" height=\"15\" fill=\"#78350f\" />\n                  <rect x=\"37\" y=\"12.5\" width=\"3\" height=\"15\" fill=\"#ca8a04\" />\n                </svg>",
  "r2": "<svg aria-hidden=\"true\" width=\"60\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 60 40\">\n                  <line x1=\"3\" y1=\"20\" x2=\"57\" y2=\"20\" stroke=\"#71717a\" stroke-width=\"3.2\" stroke-linecap=\"round\" />\n                  <rect x=\"11\" y=\"10\" width=\"10\" height=\"20\" rx=\"4.5\" fill=\"#e0b670\" stroke=\"#855820\" stroke-width=\"1.2\" />\n                  <rect x=\"39\" y=\"10\" width=\"10\" height=\"20\" rx=\"4.5\" fill=\"#e0b670\" stroke=\"#855820\" stroke-width=\"1.2\" />\n                  <rect x=\"17\" y=\"12\" width=\"26\" height=\"16\" fill=\"#e7c382\" stroke=\"#855820\" stroke-width=\"1.2\" />\n                  <rect x=\"20\" y=\"12.5\" width=\"3.5\" height=\"15\" fill=\"#ea580c\" />\n                  <rect x=\"25.5\" y=\"12.5\" width=\"3.5\" height=\"15\" fill=\"#ea580c\" />\n                  <rect x=\"31\" y=\"12.5\" width=\"3.5\" height=\"15\" fill=\"#78350f\" />\n                  <rect x=\"37\" y=\"12.5\" width=\"3\" height=\"15\" fill=\"#ca8a04\" />\n                </svg>",
  "r3": "<svg aria-hidden=\"true\" width=\"60\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 60 40\">\n                  <line x1=\"3\" y1=\"20\" x2=\"57\" y2=\"20\" stroke=\"#71717a\" stroke-width=\"3.2\" stroke-linecap=\"round\" />\n                  <rect x=\"11\" y=\"10\" width=\"10\" height=\"20\" rx=\"4.5\" fill=\"#e0b670\" stroke=\"#855820\" stroke-width=\"1.2\" />\n                  <rect x=\"39\" y=\"10\" width=\"10\" height=\"20\" rx=\"4.5\" fill=\"#e0b670\" stroke=\"#855820\" stroke-width=\"1.2\" />\n                  <rect x=\"17\" y=\"12\" width=\"26\" height=\"16\" fill=\"#e7c382\" stroke=\"#855820\" stroke-width=\"1.2\" />\n                  <rect x=\"20\" y=\"12.5\" width=\"3.5\" height=\"15\" fill=\"#78350f\" />\n                  <rect x=\"25.5\" y=\"12.5\" width=\"3.5\" height=\"15\" fill=\"#18181b\" />\n                  <rect x=\"31\" y=\"12.5\" width=\"3.5\" height=\"15\" fill=\"#dc2626\" />\n                  <rect x=\"37\" y=\"12.5\" width=\"3\" height=\"15\" fill=\"#ca8a04\" />\n                </svg>"
});

function _autoMountThumbnails() {
  _mountLabThumbnails(LAB_IMAGE_SVGS);
}
if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", _autoMountThumbnails, { once: true });
  } else {
    _autoMountThumbnails();
  }
}
