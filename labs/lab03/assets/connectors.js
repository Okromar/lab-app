/**
 * labs/lab03/assets/connectors.js — Définitions des bornes, raccords et connecteurs
 * (Labo 03 : Électropneumatique (Commande 24 V DC + Air 6 bar)).
 */

import { createEreaConnectors } from "../../../shared/assets/erea/connectors.js";

export const LAB_CONNECTOR_KEYS = [
  "panel_beige",
  "psu_erea",
  "src",
  "pneu_tee",
  "term_block",
  "pneu_manifold",
  "btn_no_g",
  "btn_no_b",
  "btn_nc_r",
  "au",
  "sens",
  "relay_erea",
  "lamp_g",
  "lamp_o",
  "lamp_r",
  "v52e",
  "v32e",
  "cyl_d",
  "cyl_s"
];

export const labConnectors = createEreaConnectors(LAB_CONNECTOR_KEYS);
