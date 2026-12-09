/**
 * labs/lab07/assets/connectors.js — Bornes à vis, borniers X21/X22/X23,
 * goulottes à peignes et montage initial (Labo 07 · Connectique industrielle TP 1 (Contacteur, auto-maintien, LED & temporisation)).
 */

import { createIndusConnectors } from "../../../shared/assets/indus/connectors.js";

export const LAB_CONNECTOR_KEYS = [
  "diff",
  "mcb",
  "contactor",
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
    "x": 432,
    "y": 327
  },
  {
    "key": "timer",
    "id": "KT1",
    "x": 604,
    "y": 327
  },
  {
    "key": "btn_nc",
    "id": "S0",
    "x": 56,
    "y": 100
  },
  {
    "key": "btn_no",
    "id": "S1",
    "x": 176,
    "y": 100
  },
  {
    "key": "led_g",
    "id": "H1",
    "x": 56,
    "y": 184
  }
];

export const labConnectors = createIndusConnectors({
  allowedKeys: LAB_CONNECTOR_KEYS,
  initialComps: LAB_INITIAL_COMPS,
});
