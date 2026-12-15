import { createEreaConnectors } from "../../../shared/assets/erea/connectors.js";

export const LAB_CONNECTOR_KEYS = [
  "panel_beige",
  "src",
  "pneu_tee",
  "pneu_manifold",
  "v32m",
  "v32s",
  "pneu_and",
  "pneu_or",
  "v52",
  "cyl_d",
  "cyl_s"
];

export const labConnectors = createEreaConnectors(LAB_CONNECTOR_KEYS);
