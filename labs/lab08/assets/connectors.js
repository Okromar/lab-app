/**
 * labs/lab08/assets/connectors.js — Bornes à vis, borniers X21/X22/X23,
 * goulottes à peignes et montage initial (Labo 08 · Connectique industrielle TP 2 (Moteur 2 sens & relais thermique F1)).
 */

import { createIndusConnectors } from "../../../shared/assets/indus/connectors.js";

export const LAB_CONNECTOR_KEYS = [
  "diff",
  "mcb",
  "contactor",
  "thermal",
  "timer",
  "btn_no",
  "btn_nc",
  "au",
  "led_g",
  "led_r",
  "led_o"
];

export const LAB_INITIAL_COMPS = [
  {
    "key": "diff",
    "id": "Q0",
    "x": 432,
    "y": 117
  },
  {
    "key": "mcb",
    "id": "Q1",
    "x": 604,
    "y": 117
  },
  {
    "key": "contactor",
    "id": "KM1",
    "x": 420,
    "y": 327
  },
  {
    "key": "contactor",
    "id": "KM2",
    "x": 584,
    "y": 327
  },
  {
    "key": "thermal",
    "id": "F1",
    "x": 752,
    "y": 331
  },
  {
    "key": "btn_nc",
    "id": "S0",
    "x": 56,
    "y": 94
  },
  {
    "key": "btn_no",
    "id": "S1",
    "x": 176,
    "y": 94
  },
  {
    "key": "btn_no",
    "id": "S2",
    "x": 56,
    "y": 168
  },
  {
    "key": "led_g",
    "id": "H1",
    "x": 176,
    "y": 168
  },
  {
    "key": "led_r",
    "id": "H2",
    "x": 56,
    "y": 242
  }
];

export const labConnectors = createIndusConnectors({
  allowedKeys: LAB_CONNECTOR_KEYS,
  initialComps: LAB_INITIAL_COMPS,
});
