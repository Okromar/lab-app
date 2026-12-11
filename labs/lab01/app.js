/**
 * labs/lab01/app.js — Labo 01 : Électricité · Logique câblée (Banc EREA 24 V DC)
 */
import { initEreaWorkbench } from "../../shared/js/erea-workbench.js?v=admin3";
import { labImages } from "./assets/images.js";
import { labConnectors, LAB_CONNECTOR_KEYS } from "./assets/connectors.js";

document.addEventListener("DOMContentLoaded", () => {
  initEreaWorkbench({
    mode: "elec",
    allowedKeys: LAB_CONNECTOR_KEYS,
    categories: [
          {
                "id": "all",
                "label": "Tous"
          },
          {
                "id": "sup",
                "label": "Supports"
          },
          {
                "id": "elec_cmd",
                "label": "Commande"
          },
          {
                "id": "elec_act",
                "label": "Relais & Voyants"
          }
    ],
    defaultTitle: "",
    powerLabelOn: "24V DC : ON",
    powerLabelOff: "24V OFF",
    defaultWireColor: "#d92626",
    onQuickBoardKeys: ["panel_beige","psu_erea"],
    assets: {
      images: labImages,
      connectors: labConnectors,
    },
  });
});
