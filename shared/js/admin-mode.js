/**
 * shared/js/admin-mode.js — Mode Admin minimaliste (↑ ↓ ↑ ↓ ← → ← →)
 * Permet de charger des schémas pré-câblés et guidés sur chacun des 9 laboratoires.
 */

const SECRET_SEQ = [
  "ArrowUp",
  "ArrowDown",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
];

const STORAGE_KEY = "laboapp_admin_mode";

const ADMIN_LABS = [
  { id: "lab01", num: "01", track: "Labo 1 · Bancs EREA", name: "Logique câblée 24 V", tests: 2 },
  { id: "lab02", num: "02", track: "Labo 1 · Bancs EREA", name: "Pneumatique 6 bar", tests: 2 },
  { id: "lab03", num: "03", track: "Labo 1 · Bancs EREA", name: "Électropneumatique", tests: 2 },
  { id: "lab04", num: "04", track: "Labo 2 · Mesures DC", name: "Pile 9 V & Ligne NiCr", tests: 2 },
  { id: "lab05", num: "05", track: "Labo 2 · Mesures DC", name: "Groupement de résistances", tests: 3 },
  { id: "lab06", num: "06", track: "Labo 2 · Mesures DC", name: "Circuit RC & Oscilloscope", tests: 2 },
  { id: "lab07", num: "07", track: "Labo 3 · Connectique Indus", name: "Contacteur, H1 & Tempo KT1", tests: 3 },
  { id: "lab08", num: "08", track: "Labo 3 · Connectique Indus", name: "Moteur 2 sens & Thermique F1", tests: 2 },
  { id: "lab09", num: "09", track: "Labo 3 · Connectique Indus", name: "Démarrage Étoile-Triangle", tests: 2 },
];

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function resolveLabHref(targetLabId, currentLabId) {
  if (currentLabId === "home" || currentLabId === "accueil") {
    return `./labs/${targetLabId}/index.html`;
  }
  return `../${targetLabId}/index.html`;
}

function playAdminChime(unlock = true) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = unlock ? [523.25, 659.25] : [440, 349.23];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      gain.gain.setValueAtTime(0.032, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.13);
    });
  } catch {
    // Audio ignoré
  }
}

function injectAdminStyles() {
  if (document.getElementById("laboapp-admin-styles")) return;
  const style = document.createElement("style");
  style.id = "laboapp-admin-styles";
  style.textContent = `
    /* ===== BARRE FLOTTANTE MINIMALISTE BAS-GAUCHE ===== */
    .adm-dock {
      position: fixed;
      left: 16px;
      bottom: 14px;
      z-index: 9990;
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 5px 6px 5px 12px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.96);
      border: 1px solid #d4cfc3;
      box-shadow: 0 8px 24px -10px rgba(24, 23, 21, 0.16);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      color: #181715;
      font-family: var(--font-sans, "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
      max-width: calc(100vw - 32px);
    }
    .adm-dock__dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #0f6b5e;
      flex-shrink: 0;
    }
    .adm-dock__tag {
      font-family: var(--font-mono, "JetBrains Mono", ui-monospace, Menlo, monospace);
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: 0.05em;
      color: #57534c;
      white-space: nowrap;
      margin-right: 4px;
    }
    .adm-dock__sep {
      width: 1px;
      height: 14px;
      background: #e6e2d9;
      flex-shrink: 0;
    }
    .adm-dock__btn {
      border: 1px solid transparent;
      border-radius: 999px;
      padding: 5px 12px;
      font-size: 11.5px;
      font-weight: 500;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
      white-space: nowrap;
      font-family: inherit;
    }
    .adm-dock__btn--primary {
      background: #1b1a17;
      color: #faf9f6;
    }
    .adm-dock__btn--primary:hover {
      background: #2e2c27;
    }
    .adm-dock__btn--ghost {
      background: transparent;
      color: #57534c;
      padding: 5px 9px;
    }
    .adm-dock__btn--ghost:hover {
      background: #f3f1eb;
      color: #181715;
    }
    .adm-dock__btn--exit {
      background: transparent;
      color: #868077;
      padding: 5px 8px;
      font-size: 13px;
      line-height: 1;
    }
    .adm-dock__btn--exit:hover {
      background: #f3f1eb;
      color: #181715;
    }

    /* ===== GUIDE ACTIF MINIMALISTE (AU-DESSUS DU DOCK) ===== */
    .adm-guide {
      position: fixed;
      left: 16px;
      bottom: 60px;
      z-index: 9989;
      width: 392px;
      max-width: calc(100vw - 32px);
      background: #ffffff;
      color: #181715;
      border: 1px solid #d4cfc3;
      border-radius: 12px;
      box-shadow: 0 14px 32px -14px rgba(24, 23, 21, 0.2);
      font-family: var(--font-sans, "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
      overflow: hidden;
    }
    .adm-guide__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 12px;
      background: #faf9f6;
      border-bottom: 1px solid #efece4;
    }
    .adm-guide.is-collapsed .adm-guide__head {
      border-bottom: none;
    }
    .adm-guide.is-collapsed .adm-guide__body {
      display: none;
    }
    .adm-guide__title-wrap {
      min-width: 0;
    }
    .adm-guide__eyebrow {
      font-family: var(--font-mono, ui-monospace, Menlo, monospace);
      font-size: 9.5px;
      font-weight: 600;
      letter-spacing: 0.06em;
      color: #868077;
      text-transform: uppercase;
      margin-bottom: 1px;
    }
    .adm-guide__title {
      font-size: 12.5px;
      font-weight: 600;
      color: #181715;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .adm-guide__actions {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
    }
    .adm-guide__mini-btn {
      border: 1px solid #e6e2d9;
      background: #ffffff;
      color: #57534c;
      border-radius: 6px;
      padding: 3px 8px;
      font-size: 11px;
      font-weight: 500;
      cursor: pointer;
      font-family: inherit;
      transition: border-color 140ms ease, color 140ms ease, background-color 140ms ease;
    }
    .adm-guide__mini-btn:hover {
      border-color: #b5afa2;
      color: #181715;
      background: #f3f1eb;
    }
    .adm-guide__body {
      padding: 11px 12px 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-height: 44vh;
      overflow-y: auto;
    }
    .adm-guide__steps {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .adm-guide__step {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      font-size: 11.5px;
      line-height: 1.42;
      color: #181715;
      cursor: pointer;
    }
    .adm-guide__step input {
      margin-top: 2px;
      accent-color: #1b1a17;
      cursor: pointer;
      flex-shrink: 0;
    }
    .adm-guide__step-num {
      font-family: var(--font-mono, ui-monospace, Menlo, monospace);
      font-size: 10.5px;
      color: #868077;
      margin-right: 3px;
    }
    .adm-guide__step.is-done span {
      text-decoration: line-through;
      color: #868077;
    }
    .adm-guide__expected {
      font-size: 11.5px;
      line-height: 1.44;
      color: #3f3c37;
      background: #faf9f6;
      border: 1px solid #efece4;
      border-left: 2px solid #0f6b5e;
      border-radius: 6px;
      padding: 8px 10px;
    }
    .adm-guide__expected strong {
      display: block;
      font-family: var(--font-mono, ui-monospace, Menlo, monospace);
      font-size: 9.5px;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #0f6b5e;
      margin-bottom: 2px;
    }

    /* ===== MODALE ADMIN MINIMALISTE (PAPIER CHAUD & ENCRE) ===== */
    .adm-backdrop {
      position: fixed;
      inset: 0;
      z-index: 9995;
      background: rgba(24, 23, 21, 0.36);
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      animation: admFadeIn 140ms ease;
    }
    @keyframes admFadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .adm-modal {
      width: 940px;
      max-width: 100%;
      max-height: 88vh;
      background: #faf9f6;
      color: #181715;
      border-radius: 14px;
      border: 1px solid #d4cfc3;
      box-shadow: 0 24px 60px -20px rgba(24, 23, 21, 0.28);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      font-family: var(--font-sans, "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
      animation: admPopIn 160ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    @keyframes admPopIn {
      from { opacity: 0; transform: translateY(8px) scale(0.99); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    /* En-tête éditorial clair */
    .adm-head {
      background: #ffffff;
      padding: 16px 22px 14px;
      border-bottom: 1px solid #efece4;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
    }
    .adm-head__meta {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 5px;
      font-family: var(--font-mono, ui-monospace, Menlo, monospace);
      font-size: 10.5px;
      font-weight: 500;
      letter-spacing: 0.04em;
      color: #868077;
    }
    .adm-head__eyebrow {
      color: #0f6b5e;
      font-weight: 600;
      text-transform: uppercase;
    }
    .adm-head__dot {
      color: #d4cfc3;
    }
    .adm-head__title {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      letter-spacing: -0.025em;
      color: #181715;
      line-height: 1.24;
    }
    .adm-head__sub {
      margin: 4px 0 0;
      font-size: 12.5px;
      color: #57534c;
      line-height: 1.45;
    }
    .adm-head__right {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }
    .adm-hbtn {
      border: 1px solid #e6e2d9;
      background: #ffffff;
      color: #57534c;
      border-radius: 8px;
      padding: 6px 12px;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      font-family: inherit;
      transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
    }
    .adm-hbtn:hover {
      background: #f3f1eb;
      border-color: #d4cfc3;
      color: #181715;
    }
    .adm-hbtn--danger:hover {
      background: #fdf0ef;
      border-color: #f5cbc7;
      color: #b42318;
    }

    /* Onglets de navigation rapide des 9 TP */
    .adm-nav {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 9px 22px;
      background: #faf9f6;
      border-bottom: 1px solid #e6e2d9;
      overflow-x: auto;
    }
    .adm-nav__group {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
    }
    .adm-nav__label {
      font-family: var(--font-mono, ui-monospace, Menlo, monospace);
      font-size: 10px;
      font-weight: 600;
      color: #868077;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-right: 4px;
    }
    .adm-nav__sep {
      width: 1px;
      height: 16px;
      background: #e6e2d9;
      flex-shrink: 0;
    }
    .adm-lab-chip {
      text-decoration: none;
      font-family: var(--font-mono, ui-monospace, Menlo, monospace);
      font-size: 11px;
      font-weight: 500;
      padding: 4px 9px;
      border-radius: 6px;
      border: 1px solid transparent;
      background: transparent;
      color: #57534c;
      transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease;
    }
    .adm-lab-chip:hover {
      background: #eeebe3;
      color: #181715;
    }
    .adm-lab-chip.is-current {
      background: #1b1a17;
      color: #faf9f6;
      font-weight: 600;
    }

    /* Corps scrollable */
    .adm-body {
      padding: 16px 22px 18px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    /* Grille de cartes de tests */
    .adm-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(380px, 1fr));
      gap: 14px;
    }
    @media (max-width: 640px) {
      .adm-grid {
        grid-template-columns: 1fr;
      }
    }
    .adm-card {
      background: #ffffff;
      border: 1px solid #e6e2d9;
      border-radius: 12px;
      padding: 16px 17px 15px;
      display: flex;
      flex-direction: column;
      gap: 11px;
      transition: border-color 150ms ease, box-shadow 150ms ease;
    }
    .adm-card:hover {
      border-color: #b5afa2;
      box-shadow: 0 8px 22px -14px rgba(24, 23, 21, 0.14);
    }
    .adm-card.is-active {
      border-color: #1b1a17;
    }
    .adm-card__top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .adm-card__badges {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
    }
    .adm-badge {
      font-family: var(--font-mono, ui-monospace, Menlo, monospace);
      font-size: 10px;
      font-weight: 500;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      padding: 2px 7px;
      border-radius: 5px;
      border: 1px solid #e6e2d9;
      background: #faf9f6;
      color: #57534c;
    }
    .adm-badge--warn {
      border-color: #f3d9b5;
      background: #fdf5ea;
      color: #a1520a;
    }
    .adm-badge--active {
      border-color: #bfe0da;
      background: #eaf4f2;
      color: #0f6b5e;
      font-weight: 600;
    }
    .adm-card__idx {
      font-family: var(--font-mono, ui-monospace, Menlo, monospace);
      font-size: 10.5px;
      font-weight: 500;
      color: #aba499;
    }
    .adm-card__title {
      margin: 0;
      font-size: 14.5px;
      font-weight: 600;
      letter-spacing: -0.015em;
      color: #181715;
      line-height: 1.3;
    }
    .adm-card__desc {
      margin: 0;
      font-size: 12.5px;
      color: #57534c;
      line-height: 1.48;
    }
    .adm-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
    }
    .adm-tag {
      font-family: var(--font-mono, ui-monospace, Menlo, monospace);
      font-size: 10px;
      font-weight: 500;
      color: #57534c;
      background: #f3f1eb;
      border-radius: 5px;
      padding: 2px 7px;
    }
    .adm-steps-box {
      padding-top: 10px;
      border-top: 1px solid #efece4;
    }
    .adm-steps-box__lbl {
      font-family: var(--font-mono, ui-monospace, Menlo, monospace);
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: #868077;
      margin-bottom: 6px;
    }
    .adm-steps {
      list-style: decimal;
      margin: 0;
      padding-left: 17px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 12px;
      color: #2e2c27;
      line-height: 1.42;
    }
    .adm-steps li::marker {
      color: #868077;
      font-family: var(--font-mono, ui-monospace, Menlo, monospace);
      font-size: 11px;
    }
    .adm-expected {
      font-size: 12px;
      line-height: 1.44;
      padding: 8px 10px;
      border-radius: 6px;
      background: #faf9f6;
      border: 1px solid #efece4;
      border-left: 2px solid #0f6b5e;
      color: #3f3c37;
    }
    .adm-expected--warn {
      border-left-color: #a1520a;
      background: #fdf9f3;
    }
    .adm-expected strong {
      display: block;
      font-family: var(--font-mono, ui-monospace, Menlo, monospace);
      font-size: 9.5px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #0f6b5e;
      margin-bottom: 2px;
    }
    .adm-expected--warn strong {
      color: #a1520a;
    }
    .adm-load-btn {
      margin-top: auto;
      width: 100%;
      border: 1px solid #1b1a17;
      border-radius: 8px;
      padding: 9px 14px;
      font-size: 12.5px;
      font-weight: 500;
      cursor: pointer;
      color: #faf9f6;
      background: #1b1a17;
      font-family: inherit;
      transition: background-color 140ms ease, transform 90ms ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }
    .adm-load-btn:hover {
      background: #2e2c27;
    }
    .adm-load-btn:active {
      transform: scale(0.99);
    }

    /* Vue Catalogue (sur index.html) */
    .adm-tracks {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 12px;
    }
    .adm-track-card {
      background: #ffffff;
      border: 1px solid #e6e2d9;
      border-radius: 12px;
      padding: 14px 15px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .adm-track-card__title {
      font-family: var(--font-mono, ui-monospace, Menlo, monospace);
      font-size: 10.5px;
      font-weight: 600;
      color: #868077;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      padding-bottom: 4px;
      border-bottom: 1px solid #efece4;
    }
    .adm-track-link {
      text-decoration: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 10px;
      border-radius: 8px;
      background: #faf9f6;
      border: 1px solid #efece4;
      color: #181715;
      font-size: 12.5px;
      font-weight: 500;
      transition: border-color 140ms ease, background-color 140ms ease;
    }
    .adm-track-link:hover {
      border-color: #b5afa2;
      background: #f3f1eb;
    }
    .adm-track-link__cnt {
      font-family: var(--font-mono, ui-monospace, Menlo, monospace);
      font-size: 10.5px;
      font-weight: 500;
      color: #57534c;
      white-space: nowrap;
    }

    /* Pied de modale */
    .adm-foot {
      padding: 11px 22px;
      background: #ffffff;
      border-top: 1px solid #efece4;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
    }
    .adm-switch {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      font-weight: 500;
      color: #57534c;
      cursor: pointer;
      user-select: none;
    }
    .adm-switch input {
      width: 14px;
      height: 14px;
      accent-color: #1b1a17;
      cursor: pointer;
    }
    .adm-foot__hint {
      font-size: 12px;
      color: #868077;
    }
    .adm-foot__right {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .adm-fbtn {
      border: 1px solid #e6e2d9;
      background: #ffffff;
      color: #57534c;
      border-radius: 8px;
      padding: 6px 12px;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      font-family: inherit;
      transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
    }
    .adm-fbtn:hover {
      border-color: #b5afa2;
      color: #181715;
      background: #f3f1eb;
    }
    .adm-fbtn--reset:hover {
      background: #fdf0ef;
      border-color: #f5cbc7;
      color: #b42318;
    }

    /* Toast discret */
    .adm-toast {
      position: fixed;
      top: 14px;
      left: 50%;
      transform: translateX(-50%) translateY(-8px);
      z-index: 10000;
      background: #1b1a17;
      color: #faf9f6;
      border: 1px solid #2e2c27;
      border-radius: 999px;
      padding: 7px 16px;
      font-size: 12px;
      font-weight: 500;
      letter-spacing: -0.005em;
      box-shadow: 0 10px 26px -10px rgba(24, 23, 21, 0.35);
      opacity: 0;
      pointer-events: none;
      transition: opacity 160ms ease, transform 160ms ease;
      font-family: var(--font-sans, "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
    }
    .adm-toast.is-show {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
  `;
  document.head.appendChild(style);
}

let toastTimer = null;
function showAdminToast(text) {
  injectAdminStyles();
  let el = document.getElementById("laboapp-admin-toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "laboapp-admin-toast";
    el.className = "adm-toast";
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.classList.add("is-show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-show"), 2600);
}

function readUnlockedFlag() {
  try {
    if (localStorage.getItem(STORAGE_KEY) === "1") return true;
    if (sessionStorage.getItem(STORAGE_KEY) === "1") {
      localStorage.setItem(STORAGE_KEY, "1");
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

function writeUnlockedFlag(val) {
  try {
    if (val) {
      localStorage.setItem(STORAGE_KEY, "1");
      sessionStorage.setItem(STORAGE_KEY, "1");
    } else {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Stockage indisponible
  }
}

export function initAdminMode({
  labId = "lab",
  labTitle = "",
  labSubtitle = "",
  presets = [],
  supportsAutoPower = false,
  onLoadPreset,
  onReset,
} = {}) {
  injectAdminStyles();

  let seqBuf = [];
  let dockEl = null;
  let modalEl = null;
  let guideEl = null;
  let modalOpen = false;
  let autoPower = true;
  let activePreset = null;
  let guideCollapsed = false;
  let checkedSteps = new Set();

  const isUnlocked = () => readUnlockedFlag();
  const isHome = labId === "home" || labId === "accueil";

  function destroyModal() {
    if (modalEl) {
      modalEl.remove();
      modalEl = null;
    }
  }

  function destroyGuide() {
    if (guideEl) {
      guideEl.remove();
      guideEl = null;
    }
  }

  function destroyDock() {
    if (dockEl) {
      dockEl.remove();
      dockEl = null;
    }
  }

  function destroyAll() {
    modalOpen = false;
    activePreset = null;
    checkedSteps.clear();
    destroyModal();
    destroyGuide();
    destroyDock();
  }

  function disableAdminMode() {
    writeUnlockedFlag(false);
    destroyAll();
    playAdminChime(false);
    showAdminToast("Mode Admin désactivé");
  }

  function loadPreset(preset) {
    if (!preset || typeof onLoadPreset !== "function") return;
    onLoadPreset(preset, { autoPower });
    activePreset = preset;
    guideCollapsed = false;
    checkedSteps = new Set();
    modalOpen = false;
    destroyModal();
    renderDock();
    renderGuide();
    showAdminToast(`Schéma chargé : ${preset.title}`);
  }

  function renderDock() {
    destroyDock();
    if (!isUnlocked()) return;

    dockEl = document.createElement("div");
    dockEl.className = "adm-dock";
    dockEl.setAttribute("role", "region");
    dockEl.setAttribute("aria-label", "Barre rapide Mode Admin");

    const countLabel = isHome
      ? "Catalogue (9 TP)"
      : `Schémas (${presets.length})`;

    dockEl.innerHTML = `
      <span class="adm-dock__dot" aria-hidden="true"></span>
      <span class="adm-dock__tag">ADMIN · ${escapeHtml(isHome ? "ACCUEIL" : labId.toUpperCase())}</span>
      <button type="button" class="adm-dock__btn adm-dock__btn--primary" data-adm-open="1">
        ${escapeHtml(countLabel)}
      </button>
      ${
        onReset
          ? `<button type="button" class="adm-dock__btn adm-dock__btn--ghost" data-adm-reset="1" title="Réinitialiser le banc">Vider</button>`
          : ""
      }
      <span class="adm-dock__sep" aria-hidden="true"></span>
      <button type="button" class="adm-dock__btn adm-dock__btn--exit" data-adm-exit="1" title="Quitter le mode Admin" aria-label="Quitter le mode Admin">&times;</button>
    `;

    dockEl.querySelector("[data-adm-open]")?.addEventListener("click", () => {
      modalOpen = true;
      renderModal();
    });

    dockEl.querySelector("[data-adm-reset]")?.addEventListener("click", () => {
      if (typeof onReset === "function") {
        onReset();
        activePreset = null;
        destroyGuide();
        showAdminToast("Banc réinitialisé");
      }
    });

    dockEl.querySelector("[data-adm-exit]")?.addEventListener("click", disableAdminMode);

    document.body.appendChild(dockEl);
  }

  function renderGuide() {
    destroyGuide();
    if (!isUnlocked() || !activePreset) return;

    const steps = Array.isArray(activePreset.steps) && activePreset.steps.length > 0
      ? activePreset.steps
      : activePreset.testHint
        ? [activePreset.testHint]
        : [];
    const expected = activePreset.expected || "";

    guideEl = document.createElement("aside");
    guideEl.className = `adm-guide${guideCollapsed ? " is-collapsed" : ""}`;
    guideEl.setAttribute("aria-label", "Guide du test actif");

    const stepsHtml = steps
      .map((s, idx) => {
        const done = checkedSteps.has(idx);
        return `
          <li>
            <label class="adm-guide__step${done ? " is-done" : ""}">
              <input type="checkbox" data-step-idx="${idx}" ${done ? "checked" : ""} />
              <span><span class="adm-guide__step-num">0${idx + 1}.</span>${escapeHtml(s)}</span>
            </label>
          </li>`;
      })
      .join("");

    guideEl.innerHTML = `
      <div class="adm-guide__head">
        <div class="adm-guide__title-wrap">
          <div class="adm-guide__eyebrow">Test actif · Vérification</div>
          <div class="adm-guide__title" title="${escapeHtml(activePreset.title)}">${escapeHtml(activePreset.title)}</div>
        </div>
        <div class="adm-guide__actions">
          <button type="button" class="adm-guide__mini-btn" data-guide-reload="1" title="Recharger ce schéma">Recharger</button>
          <button type="button" class="adm-guide__mini-btn" data-guide-switch="1" title="Choisir un autre test">Tests</button>
          <button type="button" class="adm-guide__mini-btn" data-guide-toggle="1" title="Réduire / Ouvrir">${guideCollapsed ? "+" : "−"}</button>
          <button type="button" class="adm-guide__mini-btn" data-guide-close="1" title="Masquer ce guide">&times;</button>
        </div>
      </div>
      <div class="adm-guide__body">
        ${stepsHtml ? `<ul class="adm-guide__steps">${stepsHtml}</ul>` : ""}
        ${
          expected
            ? `<div class="adm-guide__expected"><strong>Résultat attendu</strong>${escapeHtml(expected)}</div>`
            : ""
        }
      </div>
    `;

    guideEl.querySelectorAll("[data-step-idx]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const idx = Number(cb.dataset.stepIdx);
        if (cb.checked) checkedSteps.add(idx);
        else checkedSteps.delete(idx);
        cb.closest(".adm-guide__step")?.classList.toggle("is-done", cb.checked);
      });
    });

    guideEl.querySelector("[data-guide-reload]")?.addEventListener("click", () => {
      if (activePreset) loadPreset(activePreset);
    });

    guideEl.querySelector("[data-guide-switch]")?.addEventListener("click", () => {
      modalOpen = true;
      renderModal();
    });

    guideEl.querySelector("[data-guide-toggle]")?.addEventListener("click", () => {
      guideCollapsed = !guideCollapsed;
      renderGuide();
    });

    guideEl.querySelector("[data-guide-close]")?.addEventListener("click", () => {
      destroyGuide();
    });

    document.body.appendChild(guideEl);
  }

  function buildLabSwitcherHtml() {
    const groups = [
      { label: "EREA", ids: ["lab01", "lab02", "lab03"] },
      { label: "DC", ids: ["lab04", "lab05", "lab06"] },
      { label: "Indus", ids: ["lab07", "lab08", "lab09"] },
    ];
    return groups
      .map((g, gi) => {
        const chips = g.ids
          .map((id) => {
            const meta = ADMIN_LABS.find((l) => l.id === id);
            const cur = id === labId;
            return `<a class="adm-lab-chip${cur ? " is-current" : ""}" href="${resolveLabHref(id, labId)}" title="TP ${meta.num} — ${escapeHtml(meta.name)} (${meta.tests} tests)">TP ${meta.num}</a>`;
          })
          .join("");
        return `${gi > 0 ? `<span class="adm-nav__sep" aria-hidden="true"></span>` : ""}<div class="adm-nav__group"><span class="adm-nav__label">${g.label}</span>${chips}</div>`;
      })
      .join("");
  }

  function buildPresetsGridHtml() {
    if (isHome || presets.length === 0) {
      const tracks = [
        "Labo 1 · Bancs EREA",
        "Labo 2 · Mesures DC",
        "Labo 3 · Connectique Indus",
      ];
      return `
        <div class="adm-tracks">
          ${tracks
            .map((track) => {
              const items = ADMIN_LABS.filter((l) => l.track === track);
              return `
                <div class="adm-track-card">
                  <div class="adm-track-card__title">${escapeHtml(track)}</div>
                  ${items
                    .map(
                      (l) => `
                      <a class="adm-track-link" href="${resolveLabHref(l.id, labId)}">
                        <span>TP ${l.num} · ${escapeHtml(l.name)}</span>
                        <span class="adm-track-link__cnt">${l.tests} tests</span>
                      </a>`
                    )
                    .join("")}
                </div>`;
            })
            .join("")}
        </div>`;
    }

    return `
      <div class="adm-grid">
        ${presets
          .map((p, idx) => {
            const tone = p.badgeTone || "ok";
            const badgeText = p.badge || "Fonctionnel";
            const isActive = activePreset && activePreset.id === p.id;
            const tags = Array.isArray(p.tags) ? p.tags : [];
            const steps =
              Array.isArray(p.steps) && p.steps.length > 0
                ? p.steps
                : p.testHint
                  ? [p.testHint]
                  : [];
            const expected = p.expected || "";
            const badgeClass = tone === "warn" ? "adm-badge adm-badge--warn" : "adm-badge";

            return `
              <article class="adm-card${isActive ? " is-active" : ""}">
                <div class="adm-card__top">
                  <div class="adm-card__badges">
                    <span class="${badgeClass}">${escapeHtml(badgeText)}</span>
                    ${isActive ? `<span class="adm-badge adm-badge--active">Actif</span>` : ""}
                  </div>
                  <span class="adm-card__idx">0${idx + 1}</span>
                </div>

                <h3 class="adm-card__title">${escapeHtml(p.title)}</h3>
                ${p.desc ? `<p class="adm-card__desc">${escapeHtml(p.desc)}</p>` : ""}

                ${
                  tags.length > 0
                    ? `<div class="adm-tags">${tags.map((t) => `<span class="adm-tag">${escapeHtml(t)}</span>`).join("")}</div>`
                    : ""
                }

                ${
                  steps.length > 0
                    ? `
                      <div class="adm-steps-box">
                        <div class="adm-steps-box__lbl">Procédure de vérification</div>
                        <ol class="adm-steps">
                          ${steps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}
                        </ol>
                      </div>`
                    : ""
                }

                ${
                  expected
                    ? `
                      <div class="adm-expected${tone === "warn" ? " adm-expected--warn" : ""}">
                        <strong>Résultat attendu</strong>
                        ${escapeHtml(expected)}
                      </div>`
                    : ""
                }

                <button type="button" class="adm-load-btn" data-preset-idx="${idx}">
                  ${isActive ? "Recharger ce schéma" : "Charger ce schéma"}
                </button>
              </article>`;
          })
          .join("")}
      </div>`;
  }

  function renderModal() {
    destroyModal();
    if (!isUnlocked() || !modalOpen) return;

    const labMeta = ADMIN_LABS.find((l) => l.id === labId);
    const fullTitle = isHome
      ? "Catalogue de test rapide · 9 laboratoires"
      : `TP ${labMeta ? labMeta.num : labId.toUpperCase()} — ${labTitle || labMeta?.name || "Banc de test"}`;
    const subtitle =
      labSubtitle ||
      (isHome
        ? "Le Mode Admin reste actif dans tous les onglets. Sélectionnez un laboratoire pour accéder à ses schémas validés."
        : "Chargez un montage complet en un clic pour vérifier le câblage, les composants interactifs et les protections.");

    modalEl = document.createElement("div");
    modalEl.className = "adm-backdrop";
    modalEl.setAttribute("role", "dialog");
    modalEl.setAttribute("aria-modal", "true");
    modalEl.setAttribute("aria-label", "Mode Admin");

    modalEl.innerHTML = `
      <div class="adm-modal">
        <header class="adm-head">
          <div>
            <div class="adm-head__meta">
              <span class="adm-head__eyebrow">Mode Admin</span>
              <span class="adm-head__dot" aria-hidden="true">/</span>
              <span>${isHome ? "20 schémas disponibles" : `${presets.length} schémas disponibles`}</span>
              <span class="adm-head__dot" aria-hidden="true">/</span>
              <span title="Séquence clavier">↑ ↓ ↑ ↓ ← → ← →</span>
            </div>
            <h2 class="adm-head__title">${escapeHtml(fullTitle)}</h2>
            <p class="adm-head__sub">${escapeHtml(subtitle)}</p>
          </div>
          <div class="adm-head__right">
            <button type="button" class="adm-hbtn" data-adm-close="1">Réduire</button>
            <button type="button" class="adm-hbtn adm-hbtn--danger" data-adm-exit="1">Quitter</button>
          </div>
        </header>

        <nav class="adm-nav" aria-label="Changer de laboratoire">
          ${buildLabSwitcherHtml()}
        </nav>

        <div class="adm-body">
          ${buildPresetsGridHtml()}
        </div>

        <footer class="adm-foot">
          <div>
            ${
              supportsAutoPower
                ? `
                  <label class="adm-switch">
                    <input type="checkbox" data-adm-autopw="1" ${autoPower ? "checked" : ""} />
                    <span>Mettre sous tension au chargement</span>
                  </label>`
                : `<span class="adm-foot__hint">Le Mode Admin reste actif lors du changement de TP ou d'onglet.</span>`
            }
          </div>
          <div class="adm-foot__right">
            ${onReset ? `<button type="button" class="adm-fbtn adm-fbtn--reset" data-adm-reset="1">Vider le banc</button>` : ""}
            <button type="button" class="adm-fbtn" data-adm-close="1">Fermer</button>
          </div>
        </footer>
      </div>
    `;

    modalEl.addEventListener("click", (e) => {
      if (e.target === modalEl) {
        modalOpen = false;
        destroyModal();
      }
    });

    modalEl.querySelectorAll("[data-adm-close]").forEach((btn) => {
      btn.addEventListener("click", () => {
        modalOpen = false;
        destroyModal();
      });
    });

    modalEl.querySelector("[data-adm-exit]")?.addEventListener("click", disableAdminMode);

    modalEl.querySelector("[data-adm-autopw]")?.addEventListener("change", (e) => {
      autoPower = !!e.target.checked;
    });

    modalEl.querySelector("[data-adm-reset]")?.addEventListener("click", () => {
      if (typeof onReset === "function") {
        onReset();
        activePreset = null;
        destroyGuide();
        renderModal();
        showAdminToast("Banc réinitialisé");
      }
    });

    modalEl.querySelectorAll("[data-preset-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = presets[Number(btn.dataset.presetIdx)];
        if (preset) loadPreset(preset);
      });
    });

    document.body.appendChild(modalEl);
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalOpen) {
      modalOpen = false;
      destroyModal();
      return;
    }

    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.target?.isContentEditable) return;
    if (!e.key.startsWith("Arrow")) {
      seqBuf = [];
      return;
    }

    seqBuf.push(e.key);
    if (seqBuf.length > SECRET_SEQ.length) seqBuf.shift();

    if (seqBuf.length === SECRET_SEQ.length && seqBuf.every((k, i) => k === SECRET_SEQ[i])) {
      seqBuf = [];
      const next = !isUnlocked();
      writeUnlockedFlag(next);
      playAdminChime(next);
      if (next) {
        modalOpen = true;
        renderDock();
        renderModal();
        showAdminToast("Mode Admin activé");
      } else {
        destroyAll();
        showAdminToast("Mode Admin désactivé");
      }
    }
  });

  window.addEventListener("storage", (e) => {
    if (e.key !== STORAGE_KEY) return;
    if (isUnlocked()) {
      renderDock();
    } else {
      destroyAll();
    }
  });

  if (isUnlocked()) {
    renderDock();
  }

  return {
    isUnlocked,
    openModal: () => {
      if (!isUnlocked()) writeUnlockedFlag(true);
      modalOpen = true;
      renderDock();
      renderModal();
    },
    refresh: () => {
      renderDock();
      if (modalOpen) renderModal();
      if (activePreset) renderGuide();
    },
  };
}
