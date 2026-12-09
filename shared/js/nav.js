// Catalogue des laboratoires et helpers de navigation.

export const LAB_CATALOG = Object.freeze([
  { id: "lab01", number: "01", title: "Électricité · Logique câblée", subtitle: "Banc EREA 24 V DC : relais KA, boutons, voyants, moteur & schéma en direct", manips: 3, path: "labs/lab01/index.html" },
  { id: "lab02", number: "02", title: "Pneumatique · 6 bar", subtitle: "Air comprimé, distributeurs 5/2 & 3/2, fins de course, cellules ET/OU & vérins", manips: 3, path: "labs/lab02/index.html" },
  { id: "lab03", number: "03", title: "Électropneumatique", subtitle: "Commande 24 V DC + électrovannes 5/2 & 3/2 et vérins 6 bar", manips: 3, path: "labs/lab03/index.html" },
  { id: "lab04", number: "04", title: "Pile & ligne de distribution", subtitle: "Résistance interne pile 9 V et rendement ligne NiCr + lampe", manips: 2, path: "labs/lab04/index.html" },
  { id: "lab05", number: "05", title: "Groupement de résistances", subtitle: "Série, parallèle, mixte — ohmmètre & méthode voltampèremétrique", manips: 4, path: "labs/lab05/index.html" },
  { id: "lab06", number: "06", title: "Circuit RC — Charge & Décharge", subtitle: "Constante de temps τ = RC et transitoire à l'oscilloscope", manips: 3, path: "labs/lab06/index.html" },
  { id: "lab07", number: "07", title: "Connectique · TP 1 (Contacteur)", subtitle: "Platine DIN & goulottes : contacteur LC1D, auto-maintien, LED & temporisation", manips: 5, path: "labs/lab07/index.html" },
  { id: "lab08", number: "08", title: "Connectique · TP 2 (Moteur 2 sens)", subtitle: "Démarrage 2 sens horaire/antihoraire, verrouillage & relais thermique", manips: 2, path: "labs/lab08/index.html" },
  { id: "lab09", number: "09", title: "Connectique · TP 3 (Étoile-Triangle)", subtitle: "Démarrage Y → Δ temporisé avec verrouillage et relais thermique", manips: 2, path: "labs/lab09/index.html" },
]);

/**
 * Construit un chemin relatif vers la racine du projet selon la profondeur de la page.
 * @param {string} targetPath Chemin depuis la racine (ex: "index.html", "labs/lab01/index.html")
 * @param {number} [depth=0] Profondeur de la page courante (0 = racine, 1 = free-for-all, 2 = labs/labXX)
 * @returns {string}
 */
export function resolveRootPath(targetPath, depth = 0) {
  const prefix = depth > 0 ? "../".repeat(depth) : "./";
  return `${prefix}${targetPath.replace(/^\.?\//, "")}`;
}

/**
 * Retourne les métadonnées d'un labo par son identifiant (ex: "lab01").
 * @param {string} labId
 */
export function getLabById(labId) {
  return LAB_CATALOG.find((lab) => lab.id === labId) || null;
}

/**
 * Retourne les labos précédent et suivant pour la navigation rapide.
 * @param {string} labId
 */
export function getAdjacentLabs(labId) {
  const index = LAB_CATALOG.findIndex((lab) => lab.id === labId);
  if (index === -1) {
    return { prev: null, next: null };
  }
  return {
    prev: index > 0 ? LAB_CATALOG[index - 1] : null,
    next: index < LAB_CATALOG.length - 1 ? LAB_CATALOG[index + 1] : null,
  };
}

/**
 * Initialise la barre supérieure commune (marquage du lien actif, contexte).
 * @param {{ currentPage?: string, labId?: string }} [options]
 */
export function initTopbar(options = {}) {
  const { currentPage = "", labId = "" } = options;
  const navLinks = document.querySelectorAll("[data-nav-page]");

  navLinks.forEach((link) => {
    const isCurrent = link.getAttribute("data-nav-page") === currentPage;
    if (isCurrent) {
      link.setAttribute("aria-current", "page");
      link.classList.add("is-active");
    } else {
      link.removeAttribute("aria-current");
      link.classList.remove("is-active");
    }
  });

  if (labId) {
    const contextEl = document.querySelector("[data-topbar-context]");
    const lab = getLabById(labId);
    if (contextEl && lab && !contextEl.textContent.trim()) {
      contextEl.textContent = lab.title;
    }
  }
}

/**
 * Initialise le sélecteur de manipulation (Manip 1 / 2 / 3) dans une page de labo.
 * @param {{
 *   tabsSelector?: string,
 *   onSelect?: (manipId: string, label: string) => void
 * }} [options]
 */
export function initManipSelector(options = {}) {
  const { tabsSelector = "[data-manip-tab]", onSelect } = options;
  const tabs = Array.from(document.querySelectorAll(tabsSelector));
  if (tabs.length === 0) return null;

  const activate = (targetTab) => {
    const manipId = targetTab.getAttribute("data-manip-tab") || "1";
    const label = targetTab.textContent.trim();

    tabs.forEach((tab) => {
      const selected = tab === targetTab;
      tab.setAttribute("aria-selected", String(selected));
      tab.classList.toggle("is-active", selected);
    });

    if (typeof onSelect === "function") {
      onSelect(manipId, label);
    }
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => activate(tab));
  });

  const initialTab = tabs.find((tab) => tab.getAttribute("aria-selected") === "true") || tabs[0];
  activate(initialTab);

  return {
    select(manipId) {
      const match = tabs.find((tab) => tab.getAttribute("data-manip-tab") === String(manipId));
      if (match) activate(match);
    },
  };
}
