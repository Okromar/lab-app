/**
 * shared/js/admin-mode.js — Mode Admin secret (↑ ↓ ↑ ↓ ← → ← →) pour charger
 * instantanément des schémas de test validés sur chacun des 9 laboratoires.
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
      osc.frequency.setValueAtTime(freq, now + i * 0.065);
      gain.gain.setValueAtTime(0.065, now + i * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.065);
      osc.stop(now + i * 0.065 + 0.15);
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
    .admin-hud {
      position: fixed;
      right: 16px;
      bottom: 16px;
      z-index: 9999;
      width: 344px;
      max-width: calc(100vw - 32px);
      background: rgba(20, 24, 29, 0.96);
      color: #f1f5f9;
      border: 1px solid #10b981;
      border-radius: 12px;
      box-shadow: 0 18px 42px -10px rgba(0, 0, 0, 0.52), 0 0 0 1px rgba(16, 185, 129, 0.25);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      overflow: hidden;
      backdrop-filter: blur(8px);
    }
    .admin-hud.is-collapsed {
      width: auto;
    }
    .admin-hud__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 9px 12px;
      background: linear-gradient(135deg, #064e3b 0%, #0f172a 100%);
      border-bottom: 1px solid rgba(16, 185, 129, 0.35);
      cursor: pointer;
      user-select: none;
    }
    .admin-hud.is-collapsed .admin-hud__head {
      border-bottom: none;
    }
    .admin-hud__title {
      display: flex;
      align-items: center;
      gap: 7px;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.04em;
      color: #ecfdf5;
    }
    .admin-hud__pill {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 10px;
      font-weight: 800;
      padding: 2px 6px;
      border-radius: 99px;
      background: #10b981;
      color: #052e16;
    }
    .admin-hud__head-btns {
      display: flex;
      align-items: center;
      gap: 5px;
    }
    .admin-hud__icon-btn {
      border: 1px solid rgba(148, 163, 184, 0.35);
      background: rgba(15, 23, 42, 0.65);
      color: #e2e8f0;
      border-radius: 6px;
      padding: 3px 7px;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
    }
    .admin-hud__icon-btn:hover {
      background: rgba(16, 185, 129, 0.25);
      border-color: #10b981;
      color: #ffffff;
    }
    .admin-hud__icon-btn--exit:hover {
      background: rgba(239, 68, 68, 0.28);
      border-color: #f87171;
    }
    .admin-hud__body {
      padding: 10px 12px 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-height: 62vh;
      overflow-y: auto;
    }
    .admin-hud.is-collapsed .admin-hud__body {
      display: none;
    }
    .admin-hud__sub {
      font-size: 11px;
      color: #94a3b8;
      margin: 0 0 2px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }
    .admin-hud__preset {
      background: rgba(30, 41, 59, 0.78);
      border: 1px solid rgba(148, 163, 184, 0.22);
      border-radius: 9px;
      padding: 9px 10px;
      display: flex;
      flex-direction: column;
      gap: 5px;
      transition: border-color 140ms ease, background 140ms ease;
    }
    .admin-hud__preset:hover {
      border-color: rgba(16, 185, 129, 0.65);
      background: rgba(30, 41, 59, 0.96);
    }
    .admin-hud__preset-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
    }
    .admin-hud__preset-name {
      font-size: 12px;
      font-weight: 700;
      color: #f8fafc;
      line-height: 1.3;
    }
    .admin-hud__preset-desc {
      font-size: 11px;
      color: #cbd5e1;
      line-height: 1.35;
    }
    .admin-hud__preset-test {
      font-size: 10.5px;
      color: #6ee7b7;
      background: rgba(6, 78, 59, 0.35);
      border-left: 2px solid #10b981;
      padding: 4px 7px;
      border-radius: 0 5px 5px 0;
      line-height: 1.35;
    }
    .admin-hud__load-btn {
      flex-shrink: 0;
      border: none;
      background: #10b981;
      color: #052e16;
      font-size: 11px;
      font-weight: 800;
      padding: 5px 10px;
      border-radius: 7px;
      cursor: pointer;
      transition: transform 90ms ease, background 120ms ease;
    }
    .admin-hud__load-btn:hover {
      background: #34d399;
    }
    .admin-hud__load-btn:active {
      transform: scale(0.96);
    }
    .admin-hud__foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 6px;
      border-top: 1px solid rgba(148, 163, 184, 0.18);
    }
    .admin-hud__check {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 11px;
      color: #cbd5e1;
      cursor: pointer;
    }
    .admin-hud__reset-btn {
      border: 1px solid rgba(248, 113, 113, 0.4);
      background: rgba(127, 29, 29, 0.35);
      color: #fecaca;
      font-size: 11px;
      font-weight: 700;
      padding: 4px 9px;
      border-radius: 6px;
      cursor: pointer;
    }
    .admin-hud__reset-btn:hover {
      background: rgba(185, 28, 28, 0.6);
      color: #ffffff;
    }
    .admin-toast {
      position: fixed;
      top: 64px;
      left: 50%;
      transform: translateX(-50%) translateY(-8px);
      z-index: 10000;
      background: #0f172a;
      color: #ecfdf5;
      border: 1px solid #10b981;
      border-radius: 99px;
      padding: 7px 16px;
      font-size: 12px;
      font-weight: 700;
      box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
      opacity: 0;
      pointer-events: none;
      transition: opacity 180ms ease, transform 180ms ease;
    }
    .admin-toast.is-show {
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
    el.className = "admin-toast";
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.classList.add("is-show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-show"), 2600);
}

export function initAdminMode({
  labId = "lab",
  labTitle = "",
  presets = [],
  supportsAutoPower = false,
  onLoadPreset,
  onReset,
} = {}) {
  injectAdminStyles();

  let seqBuf = [];
  let hudEl = null;
  let collapsed = false;
  let autoPower = true;

  const isUnlocked = () => {
    try {
      return sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  };

  const setUnlocked = (val) => {
    try {
      if (val) sessionStorage.setItem(STORAGE_KEY, "1");
      else sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // sessionStorage indisponible
    }
  };

  function destroyHud() {
    if (hudEl) {
      hudEl.remove();
      hudEl = null;
    }
  }

  function renderHud() {
    destroyHud();
    if (!isUnlocked()) return;

    hudEl = document.createElement("aside");
    hudEl.className = `admin-hud${collapsed ? " is-collapsed" : ""}`;
    hudEl.setAttribute("aria-label", "Panneau Mode Admin");

    const presetsHtml = presets
      .map(
        (p, idx) => `
        <div class="admin-hud__preset">
          <div class="admin-hud__preset-top">
            <div class="admin-hud__preset-name">${p.title}</div>
            <button type="button" class="admin-hud__load-btn" data-preset-idx="${idx}">Charger</button>
          </div>
          ${p.desc ? `<div class="admin-hud__preset-desc">${p.desc}</div>` : ""}
          ${p.testHint ? `<div class="admin-hud__preset-test">▶ ${p.testHint}</div>` : ""}
        </div>`
      )
      .join("");

    hudEl.innerHTML = `
      <div class="admin-hud__head" data-admin-toggle="1">
        <div class="admin-hud__title">
          <span class="admin-hud__pill">ADMIN</span>
          <span>${labId.toUpperCase()}${labTitle ? ` · ${labTitle}` : ""}</span>
        </div>
        <div class="admin-hud__head-btns">
          <button type="button" class="admin-hud__icon-btn" data-admin-collapse="1" title="Réduire / Ouvrir">${collapsed ? "+" : "−"}</button>
          <button type="button" class="admin-hud__icon-btn admin-hud__icon-btn--exit" data-admin-exit="1" title="Quitter le mode Admin">×</button>
        </div>
      </div>
      <div class="admin-hud__body">
        <p class="admin-hud__sub">
          <span>${presets.length} schémas de test prêts à l'emploi</span>
          <span style="font-family:monospace;color:#64748b;">↑↓↑↓←→←→</span>
        </p>
        ${presetsHtml}
        <div class="admin-hud__foot">
          ${
            supportsAutoPower
              ? `<label class="admin-hud__check"><input type="checkbox" data-admin-autopw="1" ${autoPower ? "checked" : ""}/> Mettre sous tension</label>`
              : `<span style="font-size:10.5px;color:#64748b;">Mode test rapide actif</span>`
          }
          ${onReset ? `<button type="button" class="admin-hud__reset-btn" data-admin-reset="1">Vider le banc</button>` : ""}
        </div>
      </div>
    `;

    hudEl.querySelector("[data-admin-exit]")?.addEventListener("click", (e) => {
      e.stopPropagation();
      setUnlocked(false);
      destroyHud();
      playAdminChime(false);
      showAdminToast("🔒 Mode Admin désactivé");
    });

    hudEl.querySelector("[data-admin-collapse]")?.addEventListener("click", (e) => {
      e.stopPropagation();
      collapsed = !collapsed;
      renderHud();
    });

    hudEl.querySelector("[data-admin-toggle]")?.addEventListener("click", () => {
      if (collapsed) {
        collapsed = false;
        renderHud();
      }
    });

    hudEl.querySelector("[data-admin-autopw]")?.addEventListener("change", (e) => {
      autoPower = !!e.target.checked;
    });

    hudEl.querySelector("[data-admin-reset]")?.addEventListener("click", () => {
      if (typeof onReset === "function") {
        onReset();
        showAdminToast("Banc réinitialisé");
      }
    });

    hudEl.querySelectorAll("[data-preset-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = presets[Number(btn.dataset.presetIdx)];
        if (!preset || typeof onLoadPreset !== "function") return;
        onLoadPreset(preset, { autoPower });
        showAdminToast(`✅ Schéma chargé : ${preset.title}`);
      });
    });

    document.body.appendChild(hudEl);
  }

  window.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.target?.isContentEditable) return;
    if (!e.key.startsWith("Arrow")) {
      seqBuf = [];
      return;
    }

    seqBuf.push(e.key);
    if (seqBuf.length > SECRET_SEQ.length) seqBuf.shift();

    // Vérifier correspondance exacte avec ↑ ↓ ↑ ↓ ← → ← →
    if (seqBuf.length === SECRET_SEQ.length && seqBuf.every((k, i) => k === SECRET_SEQ[i])) {
      seqBuf = [];
      const next = !isUnlocked();
      setUnlocked(next);
      collapsed = false;
      playAdminChime(next);
      if (next) {
        renderHud();
        showAdminToast("🔓 Mode Admin activé — Schémas de test débloqués");
      } else {
        destroyHud();
        showAdminToast("🔒 Mode Admin désactivé");
      }
    }
  });

  if (isUnlocked()) {
    renderHud();
  }

  return {
    isUnlocked,
    refresh: renderHud,
  };
}
