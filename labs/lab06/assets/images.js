/**
 * labs/lab06/assets/images.js — Ressources graphiques vectorielles (Labo 06 · Circuit RC)
 * Icônes SVG autonomes dans ./images/*.svg + résistance 3D, condensateurs & inverseur AOIP.
 */

export {
  renderSharedPsuInto,
  syncSharedPsuUI,
  renderLiveSchematic,
  mountLabThumbnails,
} from "../../../shared/assets/dc/images.js";

export const LAB_IMAGES = Object.freeze(
  Object.fromEntries(["jumper","switch","resistor","c1","c2","psu","scope"].map((k) => [k, `./assets/images/${k}.svg`]))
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

export function buildResistorSvg(ohms, orientation) {
  const [b1, b2, b3] = resistorBandsColors(ohms);
  const isV = orientation === "v";
  const vb = isV ? "0 0 58 114" : "0 0 114 46";
  const inner = `
    <defs>
      <linearGradient id="resLeadG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f4f4f5" />
        <stop offset="45%" stop-color="#a1a1aa" />
        <stop offset="100%" stop-color="#52525b" />
      </linearGradient>
      <linearGradient id="resBodyG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f3d69b" />
        <stop offset="30%" stop-color="#e3b96f" />
        <stop offset="78%" stop-color="#c49144" />
        <stop offset="100%" stop-color="#8c6223" />
      </linearGradient>
    </defs>
    <rect x="0" y="20" width="114" height="6" rx="3" fill="url(#resLeadG)" stroke="#3f3f46" stroke-width="0.9" />
    <circle cx="4" cy="23" r="4.2" fill="#e4e4e7" stroke="#27272a" stroke-width="1.3" />
    <circle cx="110" cy="23" r="4.2" fill="#e4e4e7" stroke="#27272a" stroke-width="1.3" />
    <path d="M 19 10 C 19 6, 31 6, 34 10 L 80 10 C 83 6, 95 6, 95 10 L 95 36 C 95 40, 83 40, 80 36 L 34 36 C 31 40, 19 40, 19 36 Z"
          fill="url(#resBodyG)" stroke="#6b4714" stroke-width="1.4" />
    <rect x="33" y="10.5" width="7" height="25" fill="${b1}" />
    <rect x="46" y="10.5" width="7" height="25" fill="${b2}" />
    <rect x="59" y="10.5" width="7" height="25" fill="${b3}" />
    <rect x="75" y="10.5" width="6" height="25" fill="#d4a017" />
    <path d="M 24 12.5 L 90 12.5" stroke="rgba(255,255,255,0.52)" stroke-width="3" stroke-linecap="round" />
  `;
  return `<svg class="real-comp-svg" viewBox="${vb}" aria-hidden="true">${isV ? `<g transform="translate(52,0) rotate(90)">${inner}</g>` : inner}</svg>`;
}

export function buildCapacitorSvg(cfg, orientation, { us = 3, capTag = "" } = {}) {
  const isV = orientation === "v";
  const ratio = us > 0 ? Math.max(0, Math.min(1, Math.abs(cfg.v) / us)) : 0;
  const fillH = ratio * 52;
  const gid = `capG-${cfg.key}`;
  const topGid = `capTop-${cfg.key}`;

  if (isV) {
    return `
      <svg class="real-comp-svg" viewBox="0 0 58 114" aria-hidden="true">
        <defs>
          <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="${cfg.dark}" />
            <stop offset="22%" stop-color="${cfg.light}" />
            <stop offset="56%" stop-color="${cfg.mid}" />
            <stop offset="100%" stop-color="${cfg.dark}" />
          </linearGradient>
          <linearGradient id="${topGid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f8fafc" />
            <stop offset="50%" stop-color="#cbd5e1" />
            <stop offset="100%" stop-color="#64748b" />
          </linearGradient>
        </defs>
        <rect x="26" y="0" width="6" height="114" rx="3" fill="#a1a1aa" stroke="#3f3f46" stroke-width="0.9" />
        <circle cx="29" cy="4" r="4.2" fill="#fee2e2" stroke="#b91c1c" stroke-width="1.5" />
        <circle cx="29" cy="110" r="4.2" fill="#e4e4e7" stroke="#27272a" stroke-width="1.5" />
        <text x="15" y="12" font-family="monospace" font-size="11" font-weight="900" fill="#dc2626">+</text>
        <text x="15" y="109" font-family="monospace" font-size="11" font-weight="900" fill="#18181b">&minus;</text>
        <rect x="8" y="21" width="42" height="68" rx="6" fill="url(#${gid})" stroke="${cfg.stroke}" stroke-width="1.6" />
        <rect x="9.5" y="${(87 - fillH).toFixed(1)}" width="39" height="${fillH.toFixed(1)}" rx="3" fill="rgba(94, 234, 212, 0.36)" id="elo-cap-fill-${cfg.key}" />
        <rect x="38" y="22" width="9" height="66" rx="2" fill="rgba(226,232,240,0.85)" />
        <text x="42.5" y="38" text-anchor="middle" font-family="monospace" font-size="9" font-weight="900" fill="#0f172a">&minus;</text>
        <text x="42.5" y="57" text-anchor="middle" font-family="monospace" font-size="9" font-weight="900" fill="#0f172a">&minus;</text>
        <text x="42.5" y="76" text-anchor="middle" font-family="monospace" font-size="9" font-weight="900" fill="#0f172a">&minus;</text>
        <ellipse cx="29" cy="22" rx="20.5" ry="6.2" fill="url(#${topGid})" stroke="#475569" stroke-width="1.2" />
        <line x1="18" y1="22" x2="40" y2="22" stroke="#64748b" stroke-width="1" />
        <line x1="29" y1="17.5" x2="29" y2="26.5" stroke="#64748b" stroke-width="1" />
        <rect x="13" y="29" width="4" height="54" rx="2" fill="rgba(255,255,255,0.26)" />
        <text x="24" y="54" text-anchor="middle" font-family="monospace" font-size="13" font-weight="900" fill="#ffffff">${cfg.label}</text>
        <text x="24" y="67" text-anchor="middle" font-family="monospace" font-size="7.8" font-weight="700" fill="#e2e8f0">${capTag}</text>
      </svg>
    `;
  }

  const fillW = ratio * 60;
  return `
    <svg class="real-comp-svg" viewBox="0 0 114 46" aria-hidden="true">
      <defs>
        <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${cfg.light}" />
          <stop offset="45%" stop-color="${cfg.mid}" />
          <stop offset="100%" stop-color="${cfg.dark}" />
        </linearGradient>
      </defs>
      <rect x="0" y="20" width="114" height="6" rx="3" fill="#a1a1aa" stroke="#3f3f46" stroke-width="0.9" />
      <circle cx="4" cy="23" r="4.2" fill="#fee2e2" stroke="#b91c1c" stroke-width="1.5" />
      <circle cx="110" cy="23" r="4.2" fill="#e4e4e7" stroke="#27272a" stroke-width="1.5" />
      <rect x="19" y="5" width="76" height="36" rx="6" fill="url(#${gid})" stroke="${cfg.stroke}" stroke-width="1.6" />
      <rect x="21" y="7" width="${fillW.toFixed(1)}" height="32" rx="3" fill="rgba(94, 234, 212, 0.34)" id="elo-cap-fill-${cfg.key}" />
      <rect x="82" y="6" width="10" height="34" rx="2" fill="rgba(226,232,240,0.85)" />
      <text x="87" y="26" text-anchor="middle" font-family="monospace" font-size="11" font-weight="900" fill="#0f172a">&minus;</text>
      <rect x="23" y="9" width="56" height="3.5" rx="2" fill="rgba(255,255,255,0.28)" />
      <text x="51" y="27" text-anchor="middle" font-family="monospace" font-size="10.5" font-weight="900" fill="#ffffff">${cfg.label} · ${capTag}</text>
    </svg>
  `;
}

import { mountLabThumbnails as _mountLabThumbnails } from "../../../shared/assets/dc/images.js";

export const LAB_IMAGE_SVGS = Object.freeze({
  "c1": "<svg aria-hidden=\"true\" width=\"60\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 60 40\">\n                  <line x1=\"30\" y1=\"2\" x2=\"30\" y2=\"38\" stroke=\"#94a3b8\" stroke-width=\"3\" stroke-linecap=\"round\" />\n                  <rect x=\"18\" y=\"8\" width=\"24\" height=\"25\" rx=\"4\" fill=\"#1d4ed8\" stroke=\"#1e3a8a\" stroke-width=\"1.3\" />\n                  <rect x=\"34\" y=\"8.5\" width=\"5.5\" height=\"24\" fill=\"rgba(219,234,254,0.75)\" />\n                  <ellipse cx=\"30\" cy=\"8.5\" rx=\"11.5\" ry=\"3\" fill=\"#e2e8f0\" stroke=\"#64748b\" stroke-width=\"1\" />\n                  <text x=\"26\" y=\"24\" text-anchor=\"middle\" font-family=\"monospace\" font-size=\"8\" font-weight=\"700\" fill=\"#ffffff\">C1</text>\n                </svg>",
  "c2": "<svg aria-hidden=\"true\" width=\"60\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 60 40\">\n                  <line x1=\"30\" y1=\"2\" x2=\"30\" y2=\"38\" stroke=\"#94a3b8\" stroke-width=\"3\" stroke-linecap=\"round\" />\n                  <rect x=\"15\" y=\"6\" width=\"30\" height=\"28\" rx=\"4.5\" fill=\"#0f766e\" stroke=\"#115e59\" stroke-width=\"1.3\" />\n                  <rect x=\"36\" y=\"6.5\" width=\"6\" height=\"27\" fill=\"rgba(204,251,241,0.72)\" />\n                  <ellipse cx=\"30\" cy=\"6.8\" rx=\"14.5\" ry=\"3.2\" fill=\"#e2e8f0\" stroke=\"#64748b\" stroke-width=\"1\" />\n                  <text x=\"26\" y=\"24\" text-anchor=\"middle\" font-family=\"monospace\" font-size=\"8.5\" font-weight=\"700\" fill=\"#ffffff\">C2</text>\n                </svg>",
  "jumper": "<svg aria-hidden=\"true\" width=\"60\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 60 40\">\n                  <rect x=\"6\" y=\"12\" width=\"48\" height=\"16\" rx=\"6\" fill=\"#27272a\" stroke=\"#09090b\" stroke-width=\"1.4\" />\n                  <circle cx=\"14\" cy=\"20\" r=\"4\" fill=\"#e4e4e7\" stroke=\"#52525b\" stroke-width=\"1.2\" />\n                  <circle cx=\"46\" cy=\"20\" r=\"4\" fill=\"#e4e4e7\" stroke=\"#52525b\" stroke-width=\"1.2\" />\n                  <line x1=\"20\" y1=\"20\" x2=\"40\" y2=\"20\" stroke=\"#a1a1aa\" stroke-width=\"2.4\" stroke-linecap=\"round\" />\n                </svg>",
  "psu": "<svg aria-hidden=\"true\" width=\"60\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 60 40\">\n                  <rect x=\"4\" y=\"4\" width=\"52\" height=\"32\" rx=\"5\" fill=\"#e7e4dc\" stroke=\"#9e988c\" stroke-width=\"1.5\" />\n                  <rect x=\"9\" y=\"9\" width=\"33\" height=\"12\" rx=\"2\" fill=\"#13221f\" />\n                  <text x=\"25.5\" y=\"18\" text-anchor=\"middle\" font-family=\"monospace\" font-size=\"8\" font-weight=\"700\" fill=\"#34d399\">3.0V</text>\n                  <circle cx=\"48\" cy=\"14\" r=\"2.6\" fill=\"#16a34a\" />\n                  <circle cx=\"18\" cy=\"29\" r=\"3.6\" fill=\"#1c1917\" stroke=\"#dc2626\" stroke-width=\"2\" />\n                  <circle cx=\"34\" cy=\"29\" r=\"3.6\" fill=\"#1c1917\" stroke=\"#27272a\" stroke-width=\"2\" />\n                </svg>",
  "resistor": "<svg aria-hidden=\"true\" width=\"60\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 60 40\">\n                  <line x1=\"3\" y1=\"20\" x2=\"57\" y2=\"20\" stroke=\"#71717a\" stroke-width=\"3.2\" stroke-linecap=\"round\" />\n                  <circle cx=\"5\" cy=\"20\" r=\"3\" fill=\"#e4e4e7\" stroke=\"#52525b\" stroke-width=\"1\" />\n                  <circle cx=\"55\" cy=\"20\" r=\"3\" fill=\"#e4e4e7\" stroke=\"#52525b\" stroke-width=\"1\" />\n                  <rect x=\"11\" y=\"10\" width=\"10\" height=\"20\" rx=\"4.5\" fill=\"#e0b670\" stroke=\"#855820\" stroke-width=\"1.2\" />\n                  <rect x=\"39\" y=\"10\" width=\"10\" height=\"20\" rx=\"4.5\" fill=\"#e0b670\" stroke=\"#855820\" stroke-width=\"1.2\" />\n                  <rect x=\"17\" y=\"12\" width=\"26\" height=\"16\" fill=\"#e7c382\" stroke=\"#855820\" stroke-width=\"1.2\" />\n                  <rect x=\"20\" y=\"12.5\" width=\"3.5\" height=\"15\" fill=\"#78350f\" />\n                  <rect x=\"25.5\" y=\"12.5\" width=\"3.5\" height=\"15\" fill=\"#18181b\" />\n                  <rect x=\"31\" y=\"12.5\" width=\"3.5\" height=\"15\" fill=\"#eab308\" />\n                  <rect x=\"37\" y=\"12.5\" width=\"3\" height=\"15\" fill=\"#ca8a04\" />\n                </svg>",
  "scope": "<svg aria-hidden=\"true\" width=\"60\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 60 40\">\n                  <rect x=\"3\" y=\"4\" width=\"54\" height=\"32\" rx=\"5\" fill=\"#232930\" stroke=\"#11161a\" stroke-width=\"1.4\" />\n                  <rect x=\"7\" y=\"8\" width=\"30\" height=\"24\" rx=\"2.5\" fill=\"#0b1a18\" stroke=\"#36424d\" stroke-width=\"1\" />\n                  <path d=\"M 9 28 Q 15 14, 35 13\" fill=\"none\" stroke=\"#2dd4bf\" stroke-width=\"1.8\" stroke-linecap=\"round\" />\n                  <circle cx=\"46\" cy=\"14\" r=\"3.5\" fill=\"#3a4552\" stroke=\"#64748b\" stroke-width=\"1\" />\n                  <circle cx=\"46\" cy=\"24\" r=\"3.5\" fill=\"#3a4552\" stroke=\"#64748b\" stroke-width=\"1\" />\n                  <circle cx=\"42\" cy=\"31\" r=\"2\" fill=\"#2dd4bf\" />\n                  <circle cx=\"50\" cy=\"31\" r=\"2\" fill=\"#94a3b8\" />\n                </svg>",
  "switch": "<svg aria-hidden=\"true\" width=\"60\" height=\"40\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 60 40\">\n                  <rect x=\"6\" y=\"3\" width=\"48\" height=\"34\" rx=\"6\" fill=\"#f3f1ea\" stroke=\"#57534c\" stroke-width=\"1.5\" />\n                  <circle cx=\"14\" cy=\"10\" r=\"2.8\" fill=\"#dc2626\" />\n                  <circle cx=\"14\" cy=\"30\" r=\"2.8\" fill=\"#0284c7\" />\n                  <circle cx=\"46\" cy=\"10\" r=\"2.8\" fill=\"#d97706\" />\n                  <polygon points=\"30,12 37,16 37,24 30,28 23,24 23,16\" fill=\"#cbd5e1\" stroke=\"#475569\" stroke-width=\"1.1\" />\n                  <circle cx=\"30\" cy=\"20\" r=\"4.8\" fill=\"#27272a\" />\n                  <line x1=\"30\" y1=\"20\" x2=\"30\" y2=\"8\" stroke=\"#d4d4d8\" stroke-width=\"4\" stroke-linecap=\"round\" />\n                </svg>"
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
