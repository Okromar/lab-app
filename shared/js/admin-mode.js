/**
 * shared/js/admin-mode.js — Studio Mode Admin secret (↑ ↓ ↑ ↓ ← → ← →)
 * Permet de charger instantanément des schémas pré-câblés et guidés sur chacun des 9 laboratoires.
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
    const notes = unlock ? [523.25, 659.25, 783.99, 1046.5] : [659.25, 440];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      gain.gain.setValueAtTime(0.055, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.15);
    });
  } catch {
    // Audio bloqué avant interaction utilisateur
  }
}

function injectAdminStyles() {
  if (document.getElementById("laboapp-admin-styles")) return;
  const style = document.createElement("style");
  style.id = "laboapp-admin-styles";
  style.textContent = `
    /* ===== BARRE FLOTTANTE BAS-GAUCHE (NON BLOQUANTE) ===== */
    .adm-dock {
      position: fixed;
      left: 16px;
      bottom: 14px;
      z-index: 9990;
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 8px 6px 11px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.94);
      border: 1px solid rgba(16, 185, 129, 0.55);
      box-shadow: 0 12px 30px -6px rgba(15, 23, 42, 0.45), 0 0 0 1px rgba(16, 185, 129, 0.2);
      backdrop-filter: blur(10px);
      color: #f8fafc;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      max-width: calc(100vw - 32px);
    }
    .adm-dock__pulse {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #10b981;
      box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.25);
      flex-shrink: 0;
    }
    .adm-dock__tag {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 0.05em;
      color: #a7f3d0;
      white-space: nowrap;
      margin-right: 2px;
    }
    .adm-dock__btn {
      border: 1px solid transparent;
      border-radius: 999px;
      padding: 5px 12px;
      font-size: 11.5px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: transform 100ms ease, background 140ms ease, border-color 140ms ease;
      white-space: nowrap;
    }
    .adm-dock__btn:active {
      transform: scale(0.97);
    }
    .adm-dock__btn--primary {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: #022c22;
      box-shadow: 0 2px 10px rgba(16, 185, 129, 0.35);
    }
    .adm-dock__btn--primary:hover {
      background: linear-gradient(135deg, #34d399 0%, #10b981 100%);
    }
    .adm-dock__btn--ghost {
      background: rgba(30, 41, 59, 0.85);
      border-color: rgba(148, 163, 184, 0.28);
      color: #e2e8f0;
      padding: 5px 10px;
    }
    .adm-dock__btn--ghost:hover {
      border-color: rgba(16, 185, 129, 0.65);
      color: #ffffff;
    }
    .adm-dock__btn--exit {
      background: rgba(127, 29, 29, 0.35);
      border-color: rgba(248, 113, 113, 0.35);
      color: #fecaca;
      padding: 5px 9px;
    }
    .adm-dock__btn--exit:hover {
      background: rgba(185, 28, 28, 0.65);
      color: #ffffff;
    }

    /* ===== GUIDE ACTIF MINI (AU-DESSUS DU DOCK APRÈS CHARGEMENT) ===== */
    .adm-guide {
      position: fixed;
      left: 16px;
      bottom: 62px;
      z-index: 9989;
      width: 400px;
      max-width: calc(100vw - 32px);
      background: rgba(255, 255, 255, 0.97);
      color: #0f172a;
      border: 1px solid #cbd5e1;
      border-left: 4px solid #0f766e;
      border-radius: 12px;
      box-shadow: 0 18px 40px -12px rgba(15, 23, 42, 0.32);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      overflow: hidden;
      backdrop-filter: blur(8px);
    }
    .adm-guide__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 9px 12px;
      background: linear-gradient(135deg, #f0fdfa 0%, #f8fafc 100%);
      border-bottom: 1px solid #e2e8f0;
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
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 9.5px;
      font-weight: 800;
      letter-spacing: 0.06em;
      color: #0f766e;
      text-transform: uppercase;
    }
    .adm-guide__title {
      font-size: 12.5px;
      font-weight: 800;
      color: #0f172a;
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
      border: 1px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      border-radius: 6px;
      padding: 3px 7px;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
    }
    .adm-guide__mini-btn:hover {
      border-color: #0f766e;
      color: #0f766e;
      background: #f0fdfa;
    }
    .adm-guide__body {
      padding: 10px 12px 11px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-height: 44vh;
      overflow-y: auto;
    }
    .adm-guide__steps {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .adm-guide__step {
      display: flex;
      align-items: flex-start;
      gap: 7px;
      font-size: 11.5px;
      line-height: 1.38;
      color: #1e293b;
      cursor: pointer;
    }
    .adm-guide__step input {
      margin-top: 2px;
      accent-color: #0f766e;
      cursor: pointer;
      flex-shrink: 0;
    }
    .adm-guide__step.is-done span {
      text-decoration: line-through;
      color: #64748b;
    }
    .adm-guide__expected {
      font-size: 11.5px;
      line-height: 1.4;
      color: #065f46;
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      border-radius: 8px;
      padding: 7px 9px;
    }
    .adm-guide__expected strong {
      display: block;
      font-size: 10px;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: #047857;
      margin-bottom: 2px;
    }

    /* ===== MODALE STUDIO ADMIN ===== */
    .adm-backdrop {
      position: fixed;
      inset: 0;
      z-index: 9995;
      background: rgba(15, 23, 42, 0.58);
      backdrop-filter: blur(5px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 18px;
      animation: admFadeIn 150ms ease;
    }
    @keyframes admFadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .adm-modal {
      width: 960px;
      max-width: 100%;
      max-height: 88vh;
      background: #f8fafc;
      color: #0f172a;
      border-radius: 16px;
      border: 1px solid rgba(15, 23, 42, 0.14);
      box-shadow: 0 28px 70px -16px rgba(15, 23, 42, 0.55);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      animation: admPopIn 180ms cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes admPopIn {
      from { opacity: 0; transform: translateY(10px) scale(0.985); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    /* En-tête de la modale */
    .adm-head {
      background: linear-gradient(135deg, #0f172a 0%, #11343a 60%, #0f4c45 100%);
      color: #f8fafc;
      padding: 13px 18px 11px;
      border-bottom: 1px solid rgba(16, 185, 129, 0.3);
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 14px;
    }
    .adm-head__badges {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 5px;
    }
    .adm-pill {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.06em;
      padding: 2.5px 8px;
      border-radius: 999px;
      background: #10b981;
      color: #022c22;
    }
    .adm-pill--subtle {
      background: rgba(255, 255, 255, 0.12);
      color: #d1fae5;
      border: 1px solid rgba(255, 255, 255, 0.18);
    }
    .adm-head__title {
      margin: 0;
      font-size: 18px;
      font-weight: 800;
      letter-spacing: -0.01em;
      color: #ffffff;
      line-height: 1.2;
    }
    .adm-head__sub {
      margin: 3px 0 0;
      font-size: 12px;
      color: #cbd5e1;
      line-height: 1.38;
    }
    .adm-head__right {
      display: flex;
      align-items: center;
      gap: 7px;
      flex-shrink: 0;
    }
    .adm-hbtn {
      border: 1px solid rgba(255, 255, 255, 0.22);
      background: rgba(15, 23, 42, 0.45);
      color: #f1f5f9;
      border-radius: 8px;
      padding: 6px 11px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      transition: background 130ms ease, border-color 130ms ease;
    }
    .adm-hbtn:hover {
      background: rgba(255, 255, 255, 0.16);
      border-color: rgba(255, 255, 255, 0.45);
    }
    .adm-hbtn--danger {
      border-color: rgba(248, 113, 113, 0.45);
      background: rgba(127, 29, 29, 0.4);
      color: #fecaca;
    }
    .adm-hbtn--danger:hover {
      background: rgba(185, 28, 28, 0.72);
      color: #ffffff;
    }

    /* Barre de navigation rapide des 9 labos */
    .adm-nav {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 18px;
      background: #ffffff;
      border-bottom: 1px solid #e2e8f0;
      overflow-x: auto;
    }
    .adm-nav__group {
      display: flex;
      align-items: center;
      gap: 5px;
      flex-shrink: 0;
    }
    .adm-nav__label {
      font-size: 10.5px;
      font-weight: 700;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      margin-right: 3px;
    }
    .adm-nav__sep {
      width: 1px;
      height: 18px;
      background: #e2e8f0;
      flex-shrink: 0;
    }
    .adm-lab-chip {
      text-decoration: none;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 11px;
      font-weight: 700;
      padding: 4px 8px;
      border-radius: 7px;
      border: 1px solid #cbd5e1;
      background: #f8fafc;
      color: #334155;
      transition: all 120ms ease;
    }
    .adm-lab-chip:hover {
      border-color: #0f766e;
      background: #f0fdfa;
      color: #0f766e;
    }
    .adm-lab-chip.is-current {
      background: #0f766e;
      border-color: #0f766e;
      color: #ffffff;
      box-shadow: 0 2px 8px rgba(15, 118, 110, 0.28);
    }

    /* Corps scrollable */
    .adm-body {
      padding: 12px 18px 14px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 11px;
    }
    .adm-howto {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      padding: 8px 12px;
      border-radius: 9px;
      background: linear-gradient(90deg, #ecfdf5 0%, #f0f9ff 100%);
      border: 1px solid #bbf7d0;
      font-size: 11.5px;
      color: #1e293b;
    }
    .adm-howto__steps {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
    }
    .adm-howto__item {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-weight: 600;
    }
    .adm-howto__num {
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: #0f766e;
      color: #ffffff;
      font-size: 10px;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    /* Grille de cartes de tests */
    .adm-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(380px, 1fr));
      gap: 12px;
    }
    @media (max-width: 640px) {
      .adm-grid {
        grid-template-columns: 1fr;
      }
    }
    .adm-card {
      background: #ffffff;
      border: 1px solid #dbe2ea;
      border-radius: 12px;
      padding: 13px 14px 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
      transition: border-color 150ms ease, box-shadow 150ms ease, transform 150ms ease;
    }
    .adm-card:hover {
      border-color: #14b8a6;
      box-shadow: 0 10px 24px -10px rgba(15, 118, 110, 0.25);
    }
    .adm-card.is-active {
      border-color: #0f766e;
      box-shadow: 0 0 0 2px rgba(15, 118, 110, 0.18), 0 10px 24px -10px rgba(15, 118, 110, 0.22);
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
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      padding: 3px 7px;
      border-radius: 6px;
    }
    .adm-badge--ok {
      background: #dcfce7;
      color: #166534;
    }
    .adm-badge--info {
      background: #e0f2fe;
      color: #075985;
    }
    .adm-badge--warn {
      background: #fef3c7;
      color: #92400e;
    }
    .adm-badge--measure {
      background: #ede9fe;
      color: #5b21b6;
    }
    .adm-badge--active {
      background: #0f766e;
      color: #ffffff;
    }
    .adm-card__idx {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 10.5px;
      font-weight: 700;
      color: #64748b;
    }
    .adm-card__title {
      margin: 0;
      font-size: 14.5px;
      font-weight: 800;
      color: #0f172a;
      line-height: 1.28;
    }
    .adm-card__desc {
      margin: 0;
      font-size: 12px;
      color: #475569;
      line-height: 1.44;
    }
    .adm-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
    }
    .adm-tag {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 10px;
      font-weight: 600;
      color: #334155;
      background: #f1f5f9;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 2px 6px;
    }
    .adm-steps-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 9px;
      padding: 8px 10px;
    }
    .adm-steps-box__lbl {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: #475569;
      margin-bottom: 5px;
    }
    .adm-steps {
      list-style: decimal;
      margin: 0;
      padding-left: 18px;
      display: flex;
      flex-direction: column;
      gap: 3px;
      font-size: 11.5px;
      color: #1e293b;
      line-height: 1.38;
    }
    .adm-steps li::marker {
      color: #0f766e;
      font-weight: 800;
    }
    .adm-expected {
      font-size: 11.5px;
      line-height: 1.4;
      padding: 7px 10px;
      border-radius: 9px;
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      color: #065f46;
    }
    .adm-expected--warn {
      background: #fffbeb;
      border-color: #fde68a;
      color: #92400e;
    }
    .adm-expected strong {
      display: block;
      font-size: 9.5px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 2px;
    }
    .adm-load-btn {
      margin-top: auto;
      width: 100%;
      border: none;
      border-radius: 9px;
      padding: 9px 14px;
      font-size: 12.5px;
      font-weight: 800;
      cursor: pointer;
      color: #ffffff;
      background: linear-gradient(135deg, #0f766e 0%, #059669 100%);
      box-shadow: 0 4px 12px rgba(15, 118, 110, 0.28);
      transition: transform 100ms ease, filter 140ms ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
    }
    .adm-load-btn:hover {
      filter: brightness(1.07);
    }
    .adm-load-btn:active {
      transform: scale(0.985);
    }

    /* Vue Catalogue (sur index.html) */
    .adm-tracks {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 12px;
    }
    .adm-track-card {
      background: #ffffff;
      border: 1px solid #dbe2ea;
      border-radius: 12px;
      padding: 13px 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .adm-track-card__title {
      font-size: 12px;
      font-weight: 800;
      color: #0f766e;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .adm-track-link {
      text-decoration: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 10px;
      border-radius: 8px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      color: #0f172a;
      font-size: 12.5px;
      font-weight: 700;
      transition: all 120ms ease;
    }
    .adm-track-link:hover {
      border-color: #0f766e;
      background: #f0fdfa;
      color: #0f766e;
    }
    .adm-track-link__cnt {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 10.5px;
      font-weight: 800;
      color: #065f46;
      background: #dcfce7;
      padding: 2px 7px;
      border-radius: 999px;
      white-space: nowrap;
    }

    /* Pied de modale */
    .adm-foot {
      padding: 10px 18px;
      background: #ffffff;
      border-top: 1px solid #e2e8f0;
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
      font-weight: 600;
      color: #334155;
      cursor: pointer;
      user-select: none;
    }
    .adm-switch input {
      width: 15px;
      height: 15px;
      accent-color: #0f766e;
      cursor: pointer;
    }
    .adm-foot__right {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .adm-fbtn {
      border: 1px solid #cbd5e1;
      background: #ffffff;
      color: #334155;
      border-radius: 8px;
      padding: 6px 12px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    .adm-fbtn:hover {
      border-color: #0f766e;
      color: #0f766e;
      background: #f0fdfa;
    }
    .adm-fbtn--reset {
      border-color: #fecaca;
      background: #fef2f2;
      color: #b91c1c;
    }
    .adm-fbtn--reset:hover {
      background: #fee2e2;
      border-color: #ef4444;
      color: #991b1b;
    }

    /* Toast */
    .adm-toast {
      position: fixed;
      top: 12px;
      left: 50%;
      transform: translateX(-50%) translateY(-10px);
      z-index: 10000;
      background: #0f172a;
      color: #ecfdf5;
      border: 1px solid #10b981;
      border-radius: 999px;
      padding: 7px 16px;
      font-size: 12px;
      font-weight: 700;
      box-shadow: 0 14px 32px rgba(15, 23, 42, 0.38);
      opacity: 0;
      pointer-events: none;
      transition: opacity 180ms ease, transform 180ms ease;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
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
  toastTimer = setTimeout(() => el.classList.remove("is-show"), 2800);
}

function readUnlockedFlag() {
  try {
    if (localStorage.getItem(STORAGE_KEY) === "1") return true;
    // Migration douce si l'ancien flag sessionStorage existait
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
    showAdminToast("🔒 Mode Admin désactivé");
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
    showAdminToast(`✅ Schéma chargé : ${preset.title}`);
  }

  function renderDock() {
    destroyDock();
    if (!isUnlocked()) return;

    dockEl = document.createElement("div");
    dockEl.className = "adm-dock";
    dockEl.setAttribute("role", "region");
    dockEl.setAttribute("aria-label", "Barre rapide Mode Admin");

    const countLabel = isHome
      ? "Accès rapide (9 TP)"
      : `Schémas de test (${presets.length})`;

    dockEl.innerHTML = `
      <span class="adm-dock__pulse" aria-hidden="true"></span>
      <span class="adm-dock__tag">ADMIN · ${escapeHtml(isHome ? "ACCUEIL" : labId.toUpperCase())}</span>
      <button type="button" class="adm-dock__btn adm-dock__btn--primary" data-adm-open="1">
        ⚡ ${escapeHtml(countLabel)}
      </button>
      ${
        onReset
          ? `<button type="button" class="adm-dock__btn adm-dock__btn--ghost" data-adm-reset="1" title="Réinitialiser le banc">↺ Vider</button>`
          : ""
      }
      <button type="button" class="adm-dock__btn adm-dock__btn--exit" data-adm-exit="1" title="Quitter le mode Admin">×</button>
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
        showAdminToast("↺ Banc réinitialisé");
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
              <span><b>${idx + 1}.</b> ${escapeHtml(s)}</span>
            </label>
          </li>`;
      })
      .join("");

    guideEl.innerHTML = `
      <div class="adm-guide__head">
        <div class="adm-guide__title-wrap">
          <div class="adm-guide__eyebrow">✓ Test actif · Guide de vérification</div>
          <div class="adm-guide__title" title="${escapeHtml(activePreset.title)}">${escapeHtml(activePreset.title)}</div>
        </div>
        <div class="adm-guide__actions">
          <button type="button" class="adm-guide__mini-btn" data-guide-reload="1" title="Recharger ce schéma">↺</button>
          <button type="button" class="adm-guide__mini-btn" data-guide-switch="1" title="Choisir un autre test">Tests</button>
          <button type="button" class="adm-guide__mini-btn" data-guide-toggle="1" title="Réduire / Ouvrir">${guideCollapsed ? "+" : "−"}</button>
          <button type="button" class="adm-guide__mini-btn" data-guide-close="1" title="Masquer ce guide">×</button>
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
                        <span class="adm-track-link__cnt">${l.tests} tests →</span>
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
            const badgeText = p.badge || "Test fonctionnel";
            const isActive = activePreset && activePreset.id === p.id;
            const tags = Array.isArray(p.tags) ? p.tags : [];
            const steps =
              Array.isArray(p.steps) && p.steps.length > 0
                ? p.steps
                : p.testHint
                  ? [p.testHint]
                  : [];
            const expected = p.expected || "";

            return `
              <article class="adm-card${isActive ? " is-active" : ""}">
                <div class="adm-card__top">
                  <div class="adm-card__badges">
                    <span class="adm-badge adm-badge--${escapeHtml(tone)}">${escapeHtml(badgeText)}</span>
                    ${isActive ? `<span class="adm-badge adm-badge--active">✓ Actif</span>` : ""}
                  </div>
                  <span class="adm-card__idx">TEST 0${idx + 1}</span>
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
                        <strong>✓ Résultat attendu</strong>
                        ${escapeHtml(expected)}
                      </div>`
                    : ""
                }

                <button type="button" class="adm-load-btn" data-preset-idx="${idx}">
                  ▶ Charger ce schéma sur le banc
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
        ? "Le Mode Admin reste actif dans tous les onglets. Choisissez un laboratoire ci-dessous pour charger instantanément ses schémas validés."
        : "Chargez un montage complet en 1 clic pour vérifier instantanément le câblage, les composants interactifs et les protections.");

    modalEl = document.createElement("div");
    modalEl.className = "adm-backdrop";
    modalEl.setAttribute("role", "dialog");
    modalEl.setAttribute("aria-modal", "true");
    modalEl.setAttribute("aria-label", "Studio Mode Admin");

    modalEl.innerHTML = `
      <div class="adm-modal">
        <header class="adm-head">
          <div>
            <div class="adm-head__badges">
              <span class="adm-pill">⚡ MODE ADMIN</span>
              <span class="adm-pill adm-pill--subtle">${isHome ? "20 SCHÉMAS PRÊTS" : `${presets.length} SCHÉMAS DE TEST`}</span>
              <span class="adm-pill adm-pill--subtle" title="Raccourci clavier secret">↑ ↓ ↑ ↓ ← → ← →</span>
            </div>
            <h2 class="adm-head__title">${escapeHtml(fullTitle)}</h2>
            <p class="adm-head__sub">${escapeHtml(subtitle)}</p>
          </div>
          <div class="adm-head__right">
            <button type="button" class="adm-hbtn" data-adm-close="1">Réduire</button>
            <button type="button" class="adm-hbtn adm-hbtn--danger" data-adm-exit="1">Quitter</button>
          </div>
        </header>

        <nav class="adm-nav" aria-label="Changer rapidement de laboratoire">
          ${buildLabSwitcherHtml()}
        </nav>

        <div class="adm-body">
          ${
            !isHome
              ? `
                <div class="adm-howto">
                  <div class="adm-howto__steps">
                    <span class="adm-howto__item"><span class="adm-howto__num">1</span> Choisissez un scénario de test</span>
                    <span class="adm-howto__item"><span class="adm-howto__num">2</span> Cliquez sur <b>Charger ce schéma</b></span>
                    <span class="adm-howto__item"><span class="adm-howto__num">3</span> Suivez le guide interactif en bas à gauche</span>
                  </div>
                </div>`
              : ""
          }
          ${buildPresetsGridHtml()}
        </div>

        <footer class="adm-foot">
          <div>
            ${
              supportsAutoPower
                ? `
                  <label class="adm-switch">
                    <input type="checkbox" data-adm-autopw="1" ${autoPower ? "checked" : ""} />
                    <span>Mettre automatiquement le banc sous tension après chargement</span>
                  </label>`
                : `<span style="font-size:12px;color:#64748b;">Astuce : le Mode Admin reste actif même si vous changez de TP ou d'onglet.</span>`
            }
          </div>
          <div class="adm-foot__right">
            ${onReset ? `<button type="button" class="adm-fbtn adm-fbtn--reset" data-adm-reset="1">↺ Vider le banc</button>` : ""}
            <button type="button" class="adm-fbtn" data-adm-close="1">Fermer (Échap)</button>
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
        showAdminToast("↺ Banc réinitialisé");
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
        showAdminToast("🔓 Mode Admin activé — Studio de test ouvert");
      } else {
        destroyAll();
        showAdminToast("🔒 Mode Admin désactivé");
      }
    }
  });

  // Synchronisation entre onglets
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
