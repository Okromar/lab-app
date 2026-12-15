import { createEreaConnectors } from "../../../shared/assets/erea/connectors.js";

export const LAB_CONNECTOR_KEYS = [
  "panel_beige",
  "psu_erea",
  "term_block",
  "btn_no_g",
  "btn_no_b",
  "btn_nc_r",
  "au",
  "relay_erea",
  "lamp_g",
  "lamp_o",
  "lamp_r",
  "motor"
];

export const labConnectors = createEreaConnectors(LAB_CONNECTOR_KEYS);
