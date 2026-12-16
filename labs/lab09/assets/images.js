import { createIndusImages } from "../../../shared/assets/indus/images.js?v=photo1";

export const LAB_IMAGE_KEYS = [
  "diff",
  "mcb",
  "contactor",
  "aux_block",
  "timer",
  "thermal",
  "btn_no",
  "btn_nc",
  "au",
  "led_g",
  "led_r",
  "led_o"
];

export const labImages = createIndusImages({
  allowedKeys: LAB_IMAGE_KEYS,
  showMotor: true,
  basePath: "./assets/images",
});
