/**
 * labs/lab06/assets/connectors.js — Douilles banane, sonde BNC oscilloscope,
 * codes couleur et gestionnaire de cordons (clic gauche couper / clic droit angles 90°) pour le Labo 06.
 */

export { createCableManager } from "../../../shared/assets/dc/connectors.js";

export const SOCKET_LABELS = Object.freeze({
  "psu-pos": "+Us",
  "psu-neg": "0V (Alim)",
  "osc-ch1": "CH1",
  "osc-com": "COM",
  "free-switch-1": "Inverseur (1)",
  "free-switch-2": "Inverseur (2)",
  "free-switch-com": "Inverseur (COM)",
  "free-resistor-a": "Résistance R (A)",
  "free-resistor-b": "Résistance R (B)",
  "free-c1-a": "C1 (+)",
  "free-c1-b": "C1 (−)",
  "free-c2-a": "C2 (+)",
  "free-c2-b": "C2 (−)",
});

export function formatLabSocketName(id, boardSocketPos) {
  if (SOCKET_LABELS[id]) return SOCKET_LABELS[id];
  const info = boardSocketPos?.get(id);
  return info ? info.label : id;
}

export function chooseWireColor(from, to) {
  const pair = [from, to];
  if (pair.includes("psu-pos")) return "#c81e1e";
  if (pair.includes("osc-ch1")) return "#0d9488";
  if (pair.includes("psu-neg") || pair.includes("osc-com")) return "#27272a";
  return "#b45309";
}
