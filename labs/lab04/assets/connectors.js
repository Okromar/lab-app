/**
 * labs/lab04/assets/connectors.js — Douilles banane, codes couleur et gestionnaire
 * de cordons (clic gauche couper / clic droit angles 90°) pour le Labo 04.
 */

export { createCableManager } from "../../../shared/assets/dc/connectors.js";

export const SOCKET_LABELS = Object.freeze({
  "free-switch-a": "Interrupteur (A)",
  "free-switch-b": "Interrupteur (B)",
  "bat-pos": "+ Pile 9V",
  "bat-neg": "− Pile 9V",
  "dec-a": "Décade (A)",
  "dec-b": "Décade (B)",
  "line-in-pos": "Ligne ENT +",
  "line-in-neg": "Ligne ENT −",
  "line-out-pos": "Ligne SORT +",
  "line-out-neg": "Ligne SORT −",
  "lamp-a": "Lampe L1",
  "lamp-b": "Lampe L2",
  "psu-pos": "+Us (Alim)",
  "psu-neg": "0V (Alim)",
  "dmm1-pos": "DMM1 (V/Ω/A)",
  "dmm1-com": "DMM1 (COM)",
  "dmm2-pos": "DMM2 (V/Ω/A)",
  "dmm2-com": "DMM2 (COM)",
  "dmm3-pos": "DMM3 (V/Ω/A)",
  "dmm3-com": "DMM3 (COM)",
});

export function formatLabSocketName(id, boardSocketPos) {
  if (SOCKET_LABELS[id]) return SOCKET_LABELS[id];
  const info = boardSocketPos?.get(id);
  return info ? info.label : id;
}

export function chooseWireColor(from, to) {
  const pair = [from, to];
  if (pair.some((s) => s === "psu-pos" || s === "bat-pos" || s === "line-in-pos" || s === "line-out-pos")) return "#c81e1e";
  if (pair.some((s) => s.endsWith("-pos") && s.startsWith("dmm"))) return "#d97706";
  if (pair.some((s) => s === "psu-neg" || s === "bat-neg" || s.endsWith("-com") || s === "line-in-neg" || s === "line-out-neg")) return "#27272a";
  return "#0f6b5e";
}
