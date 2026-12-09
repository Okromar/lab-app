// Outils communs aux bancs : historique (Ctrl+Z/Y), sauvegarde locale/JSON et export SVG/impression.

// 1. HISTORIQUE ANNULER / RÉTABLIR (Ctrl+Z / Ctrl+Y)
export function createHistoryStack({ max = 50, onApply, onUpdate } = {}) {
  let stack = [];
  let idx = -1;
  let applying = false;

  const notify = () => {
    if (typeof onUpdate === "function") {
      onUpdate({
        canUndo: idx > 0,
        canRedo: idx >= 0 && idx < stack.length - 1,
        length: stack.length,
        index: idx,
      });
    }
  };

  function serialize(snap) {
    return typeof snap === "string" ? snap : JSON.stringify(snap);
  }

  function reset(initialSnap) {
    const s = serialize(initialSnap);
    stack = [s];
    idx = 0;
    notify();
  }

  function push(snap) {
    if (applying) return;
    const s = serialize(snap);
    if (idx >= 0 && stack[idx] === s) return;
    stack = stack.slice(0, idx + 1);
    stack.push(s);
    if (stack.length > max) {
      stack.shift();
    }
    idx = stack.length - 1;
    notify();
  }

  function undo() {
    if (idx <= 0) return false;
    idx -= 1;
    applying = true;
    try {
      if (typeof onApply === "function") onApply(JSON.parse(stack[idx]));
    } finally {
      applying = false;
    }
    notify();
    return true;
  }

  function redo() {
    if (idx < 0 || idx >= stack.length - 1) return false;
    idx += 1;
    applying = true;
    try {
      if (typeof onApply === "function") onApply(JSON.parse(stack[idx]));
    } finally {
      applying = false;
    }
    notify();
    return true;
  }

  function bindShortcuts(isBlocked = () => false) {
    window.addEventListener("keydown", (e) => {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.isContentEditable)) {
        return;
      }
      if (!(e.ctrlKey || e.metaKey)) return;
      const k = e.key.toLowerCase();
      if (k === "z" && !e.shiftKey) {
        if (isBlocked()) return;
        if (undo()) e.preventDefault();
      } else if (k === "y" || (k === "z" && e.shiftKey)) {
        if (isBlocked()) return;
        if (redo()) e.preventDefault();
      }
    });
  }

  return {
    reset,
    push,
    undo,
    redo,
    bindShortcuts,
    canUndo: () => idx > 0,
    canRedo: () => idx >= 0 && idx < stack.length - 1,
    isApplying: () => applying,
  };
}

// 2. SAUVEGARDE LOCALE (localStorage) + EXPORT / IMPORT JSON
export function createAutoStorage(storageKey) {
  return {
    save(data) {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify({ v: 1, ts: Date.now(), data }));
      } catch (_) {
        /* ignore quota / private mode */
      }
    },
    load() {
      try {
        const raw = window.localStorage.getItem(storageKey);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return parsed && parsed.data ? parsed.data : null;
      } catch (_) {
        return null;
      }
    },
    clear() {
      try {
        window.localStorage.removeItem(storageKey);
      } catch (_) {
        /* ignore */
      }
    },
  };
}

export function exportJsonFile(data, filename = "laboapp-montage.json") {
  const payload = JSON.stringify({ app: "LaboApp", exportedAt: new Date().toISOString(), ...data }, null, 2);
  const blob = new Blob([payload], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function promptImportJsonFile(onLoaded, onError) {
  const inp = document.createElement("input");
  inp.type = "file";
  inp.accept = "application/json,.json";
  inp.style.display = "none";
  inp.addEventListener("change", () => {
    const file = inp.files && inp.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        if (typeof onLoaded === "function") onLoaded(parsed);
      } catch (err) {
        if (typeof onError === "function") onError(err);
      }
    };
    reader.readAsText(file, "utf-8");
    inp.remove();
  });
  document.body.appendChild(inp);
  inp.click();
}

// 3. EXPORT SVG AVEC CARTOUCHE & IMPRESSION PDF DU SCHÉMA
function escXml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildCartoucheSvgMarkup({ svgEl, title, labBadge, subtitle, notesText = "" }) {
  const vb = (svgEl.getAttribute("viewBox") || "0 0 480 340").trim().split(/[\s,]+/).map(Number);
  const [vx = 0, vy = 0, vw = 480, vh = 340] = vb;
  const pad = 20;
  const noteLines = String(notesText || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 6);
  const notesH = noteLines.length ? 22 + noteLines.length * 14 : 0;
  const cartH = 54;
  const totalW = Math.max(680, vw + pad * 2);
  const scaleX = (totalW - pad * 2) / Math.max(1, vw);
  const drawnH = Math.round(vh * Math.min(1.25, scaleX));
  const drawnW = Math.round(vw * Math.min(1.25, scaleX));
  const offsetX = Math.round((totalW - drawnW) / 2);
  const totalH = pad + drawnH + (notesH ? notesH + 12 : 0) + cartH + pad;
  const dateStr = new Date().toLocaleDateString("fr-BE");

  const innerContent = svgEl.innerHTML;
  const notesY = pad + drawnH + 10;
  const cartY = totalH - pad - cartH;

  const notesBlock = noteLines.length
    ? `
      <rect x="${pad}" y="${notesY}" width="${totalW - pad * 2}" height="${notesH}" rx="4" fill="#f7f5f0" stroke="#d4cfc3" stroke-width="1"/>
      <text x="${pad + 10}" y="${notesY + 14}" font-family="ui-monospace, monospace" font-size="9" font-weight="700" fill="#0f6b5e">ANNOTATIONS / RÉFÉRENCES CROISÉES / MESURES</text>
      ${noteLines
        .map(
          (line, i) =>
            `<text x="${pad + 10}" y="${notesY + 29 + i * 14}" font-family="ui-monospace, monospace" font-size="9.5" fill="#181715">${escXml(line)}</text>`
        )
        .join("")}
    `
    : "";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${totalH}" width="${totalW}" height="${totalH}">
  <rect x="0" y="0" width="${totalW}" height="${totalH}" fill="#ffffff"/>
  <rect x="8" y="8" width="${totalW - 16}" height="${totalH - 16}" fill="#fbfaf6" stroke="#1b1a17" stroke-width="1.6"/>
  <svg x="${offsetX}" y="${pad}" width="${drawnW}" height="${drawnH}" viewBox="${vx} ${vy} ${vw} ${vh}">
    ${innerContent}
  </svg>
  ${notesBlock}
  <!-- Cartouche LaboApp -->
  <g transform="translate(${pad}, ${cartY})">
    <rect x="0" y="0" width="${totalW - pad * 2}" height="${cartH}" fill="#ffffff" stroke="#1b1a17" stroke-width="1.4"/>
    <line x1="126" y1="0" x2="126" y2="${cartH}" stroke="#1b1a17" stroke-width="1.1"/>
    <line x1="${totalW - pad * 2 - 210}" y1="0" x2="${totalW - pad * 2 - 210}" y2="${cartH}" stroke="#1b1a17" stroke-width="1.1"/>
    <line x1="${totalW - pad * 2 - 210}" y1="27" x2="${totalW - pad * 2}" y2="27" stroke="#1b1a17" stroke-width="0.9"/>
    <rect x="10" y="10" width="24" height="24" rx="5" fill="#1b1a17"/>
    <text x="22" y="26" text-anchor="middle" font-family="ui-monospace, monospace" font-size="10.5" font-weight="800" fill="#ffffff">LA</text>
    <text x="42" y="21" font-family="ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="800" fill="#1b1a17">LaboApp</text>
    <text x="42" y="34" font-family="ui-monospace, monospace" font-size="8.5" font-weight="700" fill="#0f6b5e">${escXml(labBadge || "LaboApp")}</text>
    <text x="138" y="22" font-family="ui-sans-serif, system-ui, sans-serif" font-size="12.5" font-weight="800" fill="#1b1a17">${escXml(title || "Schéma de laboratoire")}</text>
    <text x="138" y="40" font-family="ui-monospace, monospace" font-size="9" fill="#57534c">${escXml(subtitle || "Schéma de laboratoire")}</text>
    <text x="${totalW - pad * 2 - 200}" y="17" font-family="ui-monospace, monospace" font-size="8.5" fill="#57534c">Étudiant : ______________________</text>
    <text x="${totalW - pad * 2 - 200}" y="44" font-family="ui-monospace, monospace" font-size="8.5" fill="#57534c">Date : ${escXml(dateStr)} · Folio 1/1</text>
  </g>
</svg>`;
}

export function exportFolioSvg(opts) {
  if (!opts || !opts.svgEl) return;
  const markup = buildCartoucheSvgMarkup(opts);
  const blob = new Blob([markup], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = opts.filename || "schema-laboapp.svg";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function printFolioSheet(opts) {
  if (!opts || !opts.svgEl) return;
  const markup = buildCartoucheSvgMarkup(opts);
  const win = window.open("", "_blank", "width=1020,height=740");
  if (!win) {
    // Fallback si popup bloquée : télécharge le SVG avec cartouche
    exportFolioSvg(opts);
    return;
  }
  win.document.write(`<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <title>${escXml(opts.title || "Folio LaboApp")}</title>
  <style>
    @page { size: A4 landscape; margin: 10mm; }
    body { margin: 0; padding: 18px; background: #f3f0e8; font-family: system-ui, sans-serif; display: flex; flex-direction: column; align-items: center; gap: 14px; }
    .print-bar { display: flex; gap: 10px; align-items: center; }
    .print-bar button { padding: 8px 16px; border-radius: 8px; border: 1px solid #d4cfc3; background: #1b1a17; color: #fff; font-weight: 600; cursor: pointer; }
    .print-bar button.sec { background: #fff; color: #1b1a17; }
    .sheet { background: #fff; padding: 12px; border-radius: 8px; box-shadow: 0 8px 24px rgba(0,0,0,0.12); max-width: 100%; }
    .sheet svg { width: 100%; height: auto; display: block; }
    @media print {
      body { background: #fff; padding: 0; }
      .print-bar { display: none; }
      .sheet { box-shadow: none; padding: 0; width: 100%; }
    }
  </style>
</head>
<body>
  <div class="print-bar">
    <button onclick="window.print()">Imprimer / Enregistrer en PDF</button>
    <button class="sec" onclick="window.close()">Fermer</button>
  </div>
  <div class="sheet">${markup}</div>
</body>
</html>`);
  win.document.close();
}
