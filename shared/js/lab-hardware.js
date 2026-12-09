/**
 * shared/js/lab-hardware.js — Façade de compatibilité réexportant les modules
 * d'images et de connecteurs depuis shared/assets/dc/.
 */

export {
  fmtNum,
  DMM_UNITS,
  formatDmmReading,
  renderSharedPsuInto,
  syncSharedPsuUI,
  renderSharedDmmInto,
  syncSharedDmmUI,
  renderLiveSchematic,
} from "../assets/dc/images.js";

export { createCableManager } from "../assets/dc/connectors.js";
