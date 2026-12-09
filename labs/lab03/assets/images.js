/**
 * labs/lab03/assets/images.js — Ressources graphiques vectorielles (Labo 03 : Électropneumatique (Commande 24 V DC + Air 6 bar))
 * Les icônes SVG autonomes sont stockées dans ./images/*.svg et les rendus dynamiques
 * sont reliés au moteur SVG partagé.
 */

import { createEreaImages } from "../../../shared/assets/erea/images.js";

export const LAB_IMAGE_KEYS = [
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

export const labImages = createEreaImages({
  allowedKeys: LAB_IMAGE_KEYS,
  basePath: "./assets/images",
});
