/**
 * labs/lab02/assets/connectors.js — Définitions des bornes, raccords et connecteurs
 * (Labo 02 : Pneumatique (Air comprimé 6 bar)).
 */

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
