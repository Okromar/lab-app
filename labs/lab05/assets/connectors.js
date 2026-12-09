/**
 * labs/lab05/assets/connectors.js — Douilles banane, codes couleur et gestionnaire
 * de cordons (clic gauche couper / clic droit angles 90°) pour le Labo 05.
 */

export { createCableManager } from "../../../shared/assets/dc/connectors.js";

export const SOCKET_LABELS = Object.freeze({
  "psu-pos": "+Us (Alim)",
  "psu-neg": "0V (Alim)",
  "dmm1-pos": "DMM1 (V/Ω/A)",
  "dmm1-com": "DMM1 (COM)",
  "dmm2-pos": "DMM2 (V/Ω/A)",
  "dmm2-com": "DMM2 (COM)",
  "dmm3-pos": "DMM3 Volant (V/Ω/A)",
  "dmm3-com": "DMM3 Volant (COM)",
  "free-r1-a": "R1 (A)",
  "free-r1-b": "R1 (B)",
  "free-r2-a": "R2 (A)",
  "free-r2-b": "R2 (B)",
  "free-r3-a": "R3 (A)",
  "free-r3-b": "R3 (B)",
});

export function formatLabSocketName(id, boardSocketPos) {
  if (SOCKET_LABELS[id]) return SOCKET_LABELS[id];
  const info = boardSocketPos?.get(id);
  return info ? info.label : id;
}

export function chooseWireColor(from, to) {
  const pair = [from, to];
  if (pair.includes("psu-pos")) return "#c81e1e";
  if (pair.some((s) => s.endsWith("-pos") && s.startsWith("dmm"))) return "#d97706";
  if (pair.some((s) => s === "psu-neg" || s.endsWith("-com"))) return "#27272a";
  return "#0f6b5e";
}
