import { initIndusWorkbench } from "../../shared/js/indus-workbench.js?v=admin11";
import { labImages } from "./assets/images.js";
import { labConnectors, LAB_CONNECTOR_KEYS, LAB_INITIAL_COMPS } from "./assets/connectors.js";

document.addEventListener("DOMContentLoaded", () => {
  initIndusWorkbench({
    labKind: "tp2",
    showMotor: true,
    allowedKeys: LAB_CONNECTOR_KEYS,
    categories: [
          {
                "id": "all",
                "label": "Tous"
          },
          {
                "id": "prot",
                "label": "Protections"
          },
          {
                "id": "din",
                "label": "Tableau"
          },
          {
                "id": "cmd",
                "label": "Boîtier Poste 2"
          }
    ],
    initialComps: LAB_INITIAL_COMPS,
    assets: {
      images: labImages,
      connectors: labConnectors,
    },
  });
});
