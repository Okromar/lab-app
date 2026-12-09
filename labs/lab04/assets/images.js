/**
 * labs/lab04/assets/images.js — Ressources graphiques vectorielles (Labo 04 · Pile & Ligne)
 * Icônes SVG autonomes dans ./images/*.svg + constructeurs SVG interactifs.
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
  Object.fromEntries(["jumper","switch","battery","decade","lineboard","psu","dmm1","dmm2","dmm3"].map((k) => [k, `./assets/images/${k}.svg`]))
);

export function buildSpstSwitchSvg(isClosed) {
  return `
    <svg class="spst-svg" viewBox="0 0 92 64" aria-hidden="true">
      <defs>
        <linearGradient id="spstNut" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f1efe9" />
          <stop offset="50%" stop-color="#b8b2a6" />
          <stop offset="100%" stop-color="#7c776e" />
        </linearGradient>
        <linearGradient id="spstChrome" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#52525b" />
          <stop offset="35%" stop-color="#f4f4f5" />
          <stop offset="65%" stop-color="#a1a1aa" />
          <stop offset="100%" stop-color="#27272a" />
        </linearGradient>
      </defs>
      <polygon points="46,16 60,24 60,40 46,48 32,40 32,24" fill="url(#spstNut)" stroke="#57534c" stroke-width="1.4" />
      <circle cx="46" cy="32" r="11" fill="#27272a" stroke="#71717a" stroke-width="1.2" />
      <g class="sw-bat-svg ${isClosed ? "is-closed" : "is-open"}">
        <line x1="46" y1="32" x2="46" y2="9" stroke="url(#spstChrome)" stroke-width="8.5" stroke-linecap="round" />
        <circle cx="46" cy="8.5" r="5.5" fill="url(#spstChrome)" stroke="#27272a" stroke-width="0.8" />
      </g>
    </svg>
  `;
}

import { mountLabThumbnails as _mountLabThumbnails } from "../../../shared/assets/dc/images.js";

export const LAB_IMAGE_SVGS = Object.freeze({
  "battery": "<svg aria-hidden=\"true\" width=\"60\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 60 40\">\n                  <rect x=\"14\" y=\"8\" width=\"32\" height=\"28\" rx=\"4\" fill=\"#1c1917\" stroke=\"#09090b\" stroke-width=\"1.3\" />\n                  <rect x=\"14\" y=\"8\" width=\"32\" height=\"10\" rx=\"3\" fill=\"#c27834\" />\n                  <rect x=\"20\" y=\"3\" width=\"6\" height=\"5\" rx=\"1\" fill=\"#d4d4d8\" stroke=\"#52525b\" stroke-width=\"1\" />\n                  <rect x=\"34\" y=\"3\" width=\"6\" height=\"5\" rx=\"1\" fill=\"#d4d4d8\" stroke=\"#52525b\" stroke-width=\"1\" />\n                  <text x=\"30\" y=\"30\" text-anchor=\"middle\" font-family=\"monospace\" font-size=\"9\" font-weight=\"700\" fill=\"#fafaf9\">9V</text>\n                </svg>",
  "decade": "<svg aria-hidden=\"true\" width=\"60\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 60 40\">\n                  <rect x=\"4\" y=\"5\" width=\"52\" height=\"30\" rx=\"5\" fill=\"#e2dfd6\" stroke=\"#78716c\" stroke-width=\"1.4\" />\n                  <circle cx=\"15\" cy=\"18\" r=\"5\" fill=\"#27272a\" stroke=\"#71717a\" stroke-width=\"1\" />\n                  <circle cx=\"29\" cy=\"18\" r=\"5\" fill=\"#27272a\" stroke=\"#71717a\" stroke-width=\"1\" />\n                  <circle cx=\"43\" cy=\"18\" r=\"5\" fill=\"#27272a\" stroke=\"#71717a\" stroke-width=\"1\" />\n                  <line x1=\"15\" y1=\"18\" x2=\"15\" y2=\"14\" stroke=\"#f8fafc\" stroke-width=\"1.4\" />\n                  <line x1=\"29\" y1=\"18\" x2=\"32\" y2=\"15\" stroke=\"#f8fafc\" stroke-width=\"1.4\" />\n                  <line x1=\"43\" y1=\"18\" x2=\"43\" y2=\"14\" stroke=\"#f8fafc\" stroke-width=\"1.4\" />\n                  <circle cx=\"16\" cy=\"30\" r=\"2.6\" fill=\"#dc2626\" />\n                  <circle cx=\"44\" cy=\"30\" r=\"2.6\" fill=\"#18181b\" />\n                </svg>",
  "dmm1": "<svg aria-hidden=\"true\" width=\"60\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 60 40\">\n                  <rect x=\"12\" y=\"2\" width=\"36\" height=\"36\" rx=\"5\" fill=\"#eab308\" stroke=\"#854d0e\" stroke-width=\"1.4\" />\n                  <rect x=\"16\" y=\"6\" width=\"28\" height=\"11\" rx=\"2\" fill=\"#d9e3d0\" stroke=\"#475569\" stroke-width=\"1\" />\n                  <text x=\"30\" y=\"14\" text-anchor=\"middle\" font-family=\"monospace\" font-size=\"7.5\" font-weight=\"700\" fill=\"#1e293b\">0.00V</text>\n                  <circle cx=\"30\" cy=\"24\" r=\"4.5\" fill=\"#27272a\" stroke=\"#52525b\" stroke-width=\"1\" />\n                  <circle cx=\"22\" cy=\"33\" r=\"2.6\" fill=\"#dc2626\" />\n                  <circle cx=\"38\" cy=\"33\" r=\"2.6\" fill=\"#18181b\" />\n                </svg>",
  "dmm2": "<svg aria-hidden=\"true\" width=\"60\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 60 40\">\n                  <rect x=\"12\" y=\"2\" width=\"36\" height=\"36\" rx=\"5\" fill=\"#eab308\" stroke=\"#854d0e\" stroke-width=\"1.4\" />\n                  <rect x=\"16\" y=\"6\" width=\"28\" height=\"11\" rx=\"2\" fill=\"#d9e3d0\" stroke=\"#475569\" stroke-width=\"1\" />\n                  <text x=\"30\" y=\"14\" text-anchor=\"middle\" font-family=\"monospace\" font-size=\"7.5\" font-weight=\"700\" fill=\"#1e293b\">0.0mA</text>\n                  <circle cx=\"30\" cy=\"24\" r=\"4.5\" fill=\"#27272a\" stroke=\"#52525b\" stroke-width=\"1\" />\n                  <circle cx=\"22\" cy=\"33\" r=\"2.6\" fill=\"#dc2626\" />\n                  <circle cx=\"38\" cy=\"33\" r=\"2.6\" fill=\"#18181b\" />\n                </svg>",
  "dmm3": "<svg aria-hidden=\"true\" width=\"60\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 60 40\">\n                  <rect x=\"12\" y=\"2\" width=\"36\" height=\"36\" rx=\"5\" fill=\"#f59e0b\" stroke=\"#92400e\" stroke-width=\"1.4\" />\n                  <rect x=\"16\" y=\"6\" width=\"28\" height=\"11\" rx=\"2\" fill=\"#d9e3d0\" stroke=\"#475569\" stroke-width=\"1\" />\n                  <text x=\"30\" y=\"14\" text-anchor=\"middle\" font-family=\"monospace\" font-size=\"7.5\" font-weight=\"700\" fill=\"#1e293b\">0.00V</text>\n                  <circle cx=\"30\" cy=\"24\" r=\"4.5\" fill=\"#27272a\" stroke=\"#52525b\" stroke-width=\"1\" />\n                  <circle cx=\"22\" cy=\"33\" r=\"2.6\" fill=\"#dc2626\" />\n                  <circle cx=\"38\" cy=\"33\" r=\"2.6\" fill=\"#18181b\" />\n                </svg>",
  "jumper": "<svg aria-hidden=\"true\" width=\"60\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 60 40\">\n                  <rect x=\"6\" y=\"12\" width=\"48\" height=\"16\" rx=\"6\" fill=\"#27272a\" stroke=\"#09090b\" stroke-width=\"1.4\" />\n                  <circle cx=\"14\" cy=\"20\" r=\"4\" fill=\"#e4e4e7\" stroke=\"#52525b\" stroke-width=\"1.2\" />\n                  <circle cx=\"46\" cy=\"20\" r=\"4\" fill=\"#e4e4e7\" stroke=\"#52525b\" stroke-width=\"1.2\" />\n                  <line x1=\"20\" y1=\"20\" x2=\"40\" y2=\"20\" stroke=\"#a1a1aa\" stroke-width=\"2.4\" stroke-linecap=\"round\" />\n                </svg>",
  "lineboard": "<svg aria-hidden=\"true\" width=\"60\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 60 40\">\n                  <rect x=\"3\" y=\"4\" width=\"54\" height=\"32\" rx=\"5\" fill=\"#f5f5f0\" stroke=\"#475569\" stroke-width=\"1.3\" />\n                  <line x1=\"9\" y1=\"13\" x2=\"38\" y2=\"13\" stroke=\"#78716c\" stroke-width=\"2.2\" />\n                  <line x1=\"9\" y1=\"27\" x2=\"38\" y2=\"27\" stroke=\"#78716c\" stroke-width=\"2.2\" />\n                  <circle cx=\"9\" cy=\"13\" r=\"2.5\" fill=\"#dc2626\" />\n                  <circle cx=\"9\" cy=\"27\" r=\"2.5\" fill=\"#1e73b6\" />\n                  <circle cx=\"38\" cy=\"13\" r=\"2.5\" fill=\"#dc2626\" />\n                  <circle cx=\"38\" cy=\"27\" r=\"2.5\" fill=\"#1e73b6\" />\n                  <circle cx=\"48\" cy=\"20\" r=\"6.5\" fill=\"#fef3c7\" stroke=\"#b45309\" stroke-width=\"1.3\" />\n                  <path d=\"M 45 21 Q 48 16, 51 21\" fill=\"none\" stroke=\"#d97706\" stroke-width=\"1.3\" />\n                </svg>",
  "psu": "<svg aria-hidden=\"true\" width=\"60\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 60 40\">\n                  <rect x=\"4\" y=\"4\" width=\"52\" height=\"32\" rx=\"5\" fill=\"#e7e4dc\" stroke=\"#9e988c\" stroke-width=\"1.5\" />\n                  <rect x=\"9\" y=\"9\" width=\"33\" height=\"12\" rx=\"2\" fill=\"#13221f\" />\n                  <text x=\"25.5\" y=\"18\" text-anchor=\"middle\" font-family=\"monospace\" font-size=\"8\" font-weight=\"700\" fill=\"#34d399\">3.0V</text>\n                  <circle cx=\"48\" cy=\"14\" r=\"2.6\" fill=\"#16a34a\" />\n                  <circle cx=\"18\" cy=\"29\" r=\"3.6\" fill=\"#1c1917\" stroke=\"#dc2626\" stroke-width=\"2\" />\n                  <circle cx=\"34\" cy=\"29\" r=\"3.6\" fill=\"#1c1917\" stroke=\"#27272a\" stroke-width=\"2\" />\n                </svg>",
  "switch": "<svg aria-hidden=\"true\" width=\"60\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 60 40\">\n                  <rect x=\"7\" y=\"4\" width=\"46\" height=\"32\" rx=\"6\" fill=\"#f3f1ea\" stroke=\"#57534c\" stroke-width=\"1.5\" />\n                  <circle cx=\"15\" cy=\"20\" r=\"3\" fill=\"#dc2626\" />\n                  <circle cx=\"45\" cy=\"20\" r=\"3\" fill=\"#27272a\" />\n                  <polygon points=\"30,12 37,16 37,24 30,28 23,24 23,16\" fill=\"#cbd5e1\" stroke=\"#475569\" stroke-width=\"1.1\" />\n                  <circle cx=\"30\" cy=\"20\" r=\"4.5\" fill=\"#27272a\" />\n                  <line x1=\"30\" y1=\"20\" x2=\"30\" y2=\"9\" stroke=\"#d4d4d8\" stroke-width=\"4\" stroke-linecap=\"round\" />\n                </svg>"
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
