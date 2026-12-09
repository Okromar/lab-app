/**
 * labs/lab09/assets/connectors.js — Bornes à vis, borniers X21/X22/X23,
 * goulottes à peignes et montage initial (Labo 09 · Connectique industrielle TP 3 (Démarrage Étoile-Triangle)).
 */

import { createIndusConnectors } from "../../../shared/assets/indus/connectors.js";

export const LAB_CONNECTOR_KEYS = [
  "diff",
  "mcb",
  "contactor",
  "timer",
  "thermal",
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
    "x": 404,
    "y": 327
  },
  {
    "key": "contactor",
    "id": "KM2",
    "x": 556,
    "y": 327
  },
  {
    "key": "contactor",
    "id": "KM3",
    "x": 708,
    "y": 327
  },
  {
    "key": "timer",
    "id": "KT1",
    "x": 858,
    "y": 327
  },
  {
    "key": "thermal",
    "id": "F1",
    "x": 966,
    "y": 121
  },
  {
    "key": "btn_nc",
    "id": "S0",
    "x": 56,
    "y": 96
  },
  {
    "key": "btn_no",
    "id": "S1",
    "x": 176,
    "y": 96
  },
  {
    "key": "led_g",
    "id": "H1",
    "x": 56,
    "y": 180
  },
  {
    "key": "led_r",
    "id": "H2",
    "x": 176,
    "y": 180
  }
];

export const labConnectors = createIndusConnectors({
  allowedKeys: LAB_CONNECTOR_KEYS,
  initialComps: LAB_INITIAL_COMPS,
});
