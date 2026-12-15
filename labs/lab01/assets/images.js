import { createEreaImages } from "../../../shared/assets/erea/images.js";

export const LAB_IMAGE_KEYS = [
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

export const labImages = createEreaImages({
  allowedKeys: LAB_IMAGE_KEYS,
  basePath: "./assets/images",
});
