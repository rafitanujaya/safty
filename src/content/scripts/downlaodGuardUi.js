import { MESSAGE_TYPES } from "../../messaging/messageType";

let activeToast = null;
let activeModal = null;

const UI_STATUS_META = {
  safe: {
    tone: "safe",
    label: "Aman",
    title: "File aman untuk diunduh",
    description:
      "Safty tidak menemukan indikasi risiko yang perlu Anda khawatirkan."
  },
  suspicious: {
    tone: "suspicious",
    label: "Perlu Perhatian",
    title: "File ini perlu perhatian",
    description:
      "Safty menemukan beberapa hal yang perlu Anda periksa sebelum melanjutkan unduhan."
  },
  dangerous: {
    tone: "danger",
    label: "Risiko Tinggi",
    title: "File berisiko tinggi diblokir",
    description:
      "Safty mendeteksi pola yang sering digunakan pada file berbahaya. Untuk keamanan, unduhan ini sebaiknya dibatalkan."
  }
};

export function registerDownloadGuardUI() {
  if (window.__SAFTY_DOWNLOAD_GUARD_UI_ACTIVE__) return;
  window.__SAFTY_DOWNLOAD_GUARD_UI_ACTIVE__ = true;

  console.log("[Safty] Register Guard UI");

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (!message?.type) return;

    if (message.type === MESSAGE_TYPES.SHOW_DOWNLOAD_SAFE_TOAST) {
      showSafeToast(message.payload);
      sendResponse?.({ ok: true });
      return;
    }

    if (message.type === MESSAGE_TYPES.SHOW_DOWNLOAD_WARNING) {
      showDownloadRiskModal(message.payload);
      sendResponse?.({ ok: true });
      return;
    }
  });
}

function getUiStatus(result = {}) {
  const level = String(result?.level || "").toLowerCase();

  if (level === "dangerous") {
    return UI_STATUS_META.dangerous;
  }

  if (level === "suspicious" || level === "warning") {
    return UI_STATUS_META.suspicious;
  }

  return UI_STATUS_META.safe;
}

function showSafeToast(payload = {}) {
  removeToast();
  ensureGlobalStyles();

  const filename =
    payload?.filename || "File berhasil diperiksa dan aman untuk diunduh.";

  const toast = document.createElement("div");
  toast.id = "safty-download-toast";
  toast.innerHTML = `
    <div class="safty-toast safty-toast-safe" role="status" aria-live="polite">
      <div class="safty-toast-accent safty-toast-accent-safe"></div>

      <div class="safty-toast-icon-wrap">
        <div class="safty-toast-icon safty-toast-icon-safe">✓</div>
      </div>

      <div class="safty-toast-content">
        <div class="safty-toast-top">
          <div>
            <div class="safty-toast-title">Download Aman</div>
            <div class="safty-toast-subtitle">Safty Protection</div>
          </div>
          <button class="safty-toast-close" type="button" aria-label="Tutup">×</button>
        </div>

        <div class="safty-toast-desc">
          ${escapeHtml(filename)}
        </div>

        <div class="safty-toast-meta">
          File ini tidak menunjukkan indikasi ancaman langsung.
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(toast);
  activeToast = toast;

  toast.querySelector(".safty-toast-close")?.addEventListener("click", removeToast);

  window.setTimeout(() => {
    if (activeToast === toast) {
      removeToast();
    }
  }, 4200);
}

function showDownloadRiskModal(payload = {}) {
  removeModal();
  ensureGlobalStyles();

  const downloadId = payload?.downloadId;
  const result = payload?.result || payload;
  const uiStatus = getUiStatus(result);

  const level = String(result?.level || "").toLowerCase();
  const isDangerous = level === "dangerous";
  const isSuspicious = level === "suspicious" || level === "warning";

  const filename =
    result?.filename ||
    payload?.filename ||
    "File tidak diketahui";

  const summary = isDangerous
    ? "File ini menunjukkan pola yang sering ditemukan pada file berbahaya. Untuk melindungi perangkat Anda, Safty menyarankan untuk tidak melanjutkan unduhan ini."
    : "Sebelum melanjutkan, pastikan Anda benar-benar mengenali file ini dan percaya pada pengirimnya.";

  const userReasons = buildUserReasons(result, isDangerous);

  const overlay = document.createElement("div");
  overlay.id = "safty-download-modal-root";
  overlay.innerHTML = `
    <div class="safty-modal-backdrop">
      <div
        class="safty-modal safty-modal-${uiStatus.tone}"
        role="dialog"
        aria-modal="true"
        aria-labelledby="safty-modal-title"
      >
        <div class="safty-modal-shell">
          <div class="safty-modal-accent safty-modal-accent-${uiStatus.tone}"></div>

          <div class="safty-modal-header">
            <div class="safty-modal-icon ${uiStatus.tone}">
              ${isDangerous ? "!" : "⚠"}
            </div>

            <div class="safty-modal-heading">
              <div class="safty-modal-eyebrow">Safty Protection</div>
              <div class="safty-status-chip ${uiStatus.tone}">
                ${escapeHtml(uiStatus.label)}
              </div>
              <h2 id="safty-modal-title" class="safty-modal-title">
                ${escapeHtml(uiStatus.title)}
              </h2>
              <p class="safty-modal-subtitle">
                ${escapeHtml(summary)}
              </p>
            </div>

            <button
              class="safty-modal-close"
              type="button"
              data-action="dismiss"
              aria-label="Tutup"
            >
              ×
            </button>
          </div>

          <div class="safty-modal-body">
            <div class="safty-file-card">
              <div class="safty-info-label">File</div>
              <div class="safty-file-name">${escapeHtml(filename)}</div>
            </div>

            ${
              userReasons.length
                ? `
                  <div class="safty-section-card">
                    <div class="safty-section-title">
                      ${isDangerous ? "Mengapa file ini diblokir" : "Hal yang perlu Anda perhatikan"}
                    </div>
                    <ul class="safty-reason-list">
                      ${userReasons.map((reason) => `<li>${escapeHtml(reason)}</li>`).join("")}
                    </ul>
                  </div>
                `
                : ""
            }

            ${
              isDangerous
                ? `
                  <div class="safty-block-note">
                    Demi keamanan, Safty menyarankan Anda membatalkan unduhan ini.
                  </div>
                `
                : ""
            }
          </div>

          <div class="safty-modal-actions">
            ${
              isSuspicious
                ? `
                  <button class="safty-btn safty-btn-secondary" data-action="cancel" type="button">
                    Batalkan
                  </button>

                  <button class="safty-btn safty-btn-primary suspicious" data-action="continue" type="button">
                    Lanjutkan
                  </button>
                `
                : `
                  <button class="safty-btn safty-btn-danger" data-action="cancel" type="button">
                    Batalkan Download
                  </button>
                `
            }
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  activeModal = overlay;

  const cancelBtn = overlay.querySelector('[data-action="cancel"]');
  const continueBtn = overlay.querySelector('[data-action="continue"]');
  const dismissButtons = overlay.querySelectorAll('[data-action="dismiss"]');

  cancelBtn?.addEventListener("click", async () => {
    await sendActionToBackground(MESSAGE_TYPES.CANCEL_DOWNLOAD, { downloadId });
    removeModal();
  });

  continueBtn?.addEventListener("click", async () => {
    await sendActionToBackground(MESSAGE_TYPES.CONTINUE_DOWNLOAD, { downloadId });
    removeModal();
  });

  dismissButtons.forEach((button) => {
    button.addEventListener("click", () => {
      removeModal();
    });
  });

  overlay.addEventListener("click", (event) => {
    if (event.target === overlay.firstElementChild) {
      removeModal();
    }
  });
}

function buildUserReasons(result = {}, isDangerous = false) {
  const filename = String(result?.filename || "").toLowerCase();
  const extension = String(result?.extension || "").toLowerCase();

  const reasons = [];

  if (filename.includes(".pdf.") || filename.includes(".jpg.") || filename.includes(".png.") || filename.includes(".doc.") || filename.includes(".docx.")) {
    reasons.push("Nama file terlihat seperti dokumen biasa, tetapi format akhirnya berbeda.");
  }

  if (["exe", "scr", "bat", "cmd", "msi", "js", "vbs", "ps1", "jar", "sh"].includes(extension)) {
    reasons.push("File ini termasuk jenis file yang dapat menjalankan script atau perintah di perangkat.");
  }

  if (String(result?.platformId || "").toLowerCase() === "whatsapp_web") {
    reasons.push("File dikirim melalui percakapan, jadi sebaiknya hanya dibuka jika Anda benar-benar mengenali pengirimnya.");
  }

  if (String(result?.danger || "").toLowerCase() !== "safe") {
    reasons.push("Browser juga memberikan sinyal bahwa file ini perlu diwaspadai.");
  }

  if (!reasons.length && isDangerous) {
    reasons.push("File ini menunjukkan pola yang umum ditemukan pada file berbahaya.");
  }

  if (!reasons.length) {
    reasons.push("Safty menemukan beberapa indikator yang membuat file ini perlu diperiksa lebih dulu.");
  }

  return reasons.slice(0, 3);
}

async function sendActionToBackground(type, payload) {
  try {
    const response = await chrome.runtime.sendMessage({
      type,
      payload
    });

    if (!response?.ok) {
      console.warn("[Safty] Background action failed:", response?.message);
    }
  } catch (error) {
    console.warn("[Safty] Could not send action to background:", error?.message);
  }
}

function removeToast() {
  if (activeToast) {
    activeToast.remove();
    activeToast = null;
  }
}

function removeModal() {
  if (activeModal) {
    activeModal.remove();
    activeModal = null;
  }
}

function ensureGlobalStyles() {
  if (document.getElementById("safty-download-ui-style")) return;

  const style = document.createElement("style");
  style.id = "safty-download-ui-style";
  style.textContent = `
    #safty-download-toast,
    #safty-download-modal-root {
      all: initial;
    }

    .safty-toast,
    .safty-modal,
    .safty-modal *,
    .safty-toast * {
      box-sizing: border-box;
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    .safty-toast {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 2147483647;
      width: min(390px, calc(100vw - 24px));
      display: flex;
      align-items: stretch;
      gap: 0;
      overflow: hidden;
      border-radius: 24px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background:
        linear-gradient(180deg, rgba(8, 18, 38, 0.96), rgba(12, 24, 48, 0.92));
      color: #ffffff;
      box-shadow:
        0 20px 60px rgba(2, 6, 23, 0.42),
        inset 0 1px 0 rgba(255, 255, 255, 0.05);
      backdrop-filter: blur(18px);
    }

    .safty-toast-accent {
      width: 4px;
      flex-shrink: 0;
    }

    .safty-toast-accent-safe {
      background: linear-gradient(180deg, #22c55e 0%, #10b981 100%);
    }

    .safty-toast-icon-wrap {
      padding: 16px 12px 16px 14px;
      display: flex;
      align-items: flex-start;
      justify-content: center;
    }

    .safty-toast-icon {
      width: 34px;
      height: 34px;
      border-radius: 999px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      font-weight: 800;
    }

    .safty-toast-icon-safe {
      background: rgba(34, 197, 94, 0.16);
      color: #86efac;
      box-shadow: inset 0 0 0 1px rgba(134, 239, 172, 0.16);
    }

    .safty-toast-content {
      flex: 1;
      min-width: 0;
      padding: 14px 14px 14px 0;
    }

    .safty-toast-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 6px;
    }

    .safty-toast-title {
      font-size: 15px;
      font-weight: 700;
      line-height: 1.3;
      color: #ffffff;
    }

    .safty-toast-subtitle {
      margin-top: 2px;
      font-size: 11px;
      line-height: 1.4;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: rgba(147, 197, 253, 0.8);
    }

    .safty-toast-desc {
      font-size: 13px;
      line-height: 1.55;
      color: rgba(255, 255, 255, 0.88);
      word-break: break-word;
    }

    .safty-toast-meta {
      margin-top: 8px;
      font-size: 11px;
      line-height: 1.4;
      letter-spacing: 0.02em;
      color: rgba(255, 255, 255, 0.58);
    }

    .safty-toast-close,
    .safty-modal-close {
      appearance: none;
      border: none;
      background: transparent;
      cursor: pointer;
      color: inherit;
    }

    .safty-toast-close {
      font-size: 18px;
      line-height: 1;
      color: rgba(255, 255, 255, 0.72);
      padding: 0;
      flex-shrink: 0;
    }

    .safty-modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 2147483647;
      background: rgba(2, 6, 23, 0.56);
      backdrop-filter: blur(10px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .safty-modal {
      width: min(560px, 100%);
      max-height: min(80vh, 680px);
      border-radius: 30px;
      overflow: hidden;
      border: 1px solid rgba(255, 255, 255, 0.08);
      background:
        linear-gradient(180deg, rgba(7, 19, 41, 0.98), rgba(10, 25, 52, 0.96));
      color: #e2e8f0;
      box-shadow:
        0 30px 90px rgba(2, 6, 23, 0.5),
        inset 0 1px 0 rgba(255, 255, 255, 0.04);
    }

    .safty-modal-shell {
      position: relative;
      display: flex;
      flex-direction: column;
      max-height: inherit;
    }

    .safty-modal-accent {
      height: 4px;
      width: 100%;
      flex-shrink: 0;
    }

    .safty-modal-accent-suspicious {
      background: linear-gradient(90deg, #f59e0b 0%, #f97316 100%);
    }

    .safty-modal-accent-danger {
      background: linear-gradient(90deg, #ef4444 0%, #dc2626 100%);
    }

    .safty-modal-header {
      display: flex;
      gap: 16px;
      align-items: flex-start;
      padding: 24px 24px 18px;
      border-bottom: 1px solid rgba(148, 163, 184, 0.14);
      flex-shrink: 0;
    }

    .safty-modal-icon {
      width: 54px;
      height: 54px;
      border-radius: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 22px;
      font-weight: 800;
      flex-shrink: 0;
    }

    .safty-modal-icon.suspicious {
      background: rgba(245, 158, 11, 0.16);
      color: #fbbf24;
      box-shadow: inset 0 0 0 1px rgba(251, 191, 36, 0.14);
    }

    .safty-modal-icon.danger {
      background: rgba(239, 68, 68, 0.16);
      color: #fda4af;
      box-shadow: inset 0 0 0 1px rgba(253, 164, 175, 0.14);
    }

    .safty-modal-heading {
      flex: 1;
      min-width: 0;
    }

    .safty-modal-eyebrow {
      font-size: 11px;
      line-height: 1.4;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: rgba(147, 197, 253, 0.72);
      margin-bottom: 8px;
    }

    .safty-status-chip {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 28px;
      padding: 6px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-bottom: 10px;
    }

    .safty-status-chip.suspicious {
      background: rgba(245, 158, 11, 0.14);
      color: #fbbf24;
    }

    .safty-status-chip.danger {
      background: rgba(239, 68, 68, 0.14);
      color: #fda4af;
    }

    .safty-modal-title {
      margin: 0;
      font-size: 24px;
      line-height: 1.2;
      font-weight: 800;
      color: #f8fafc;
    }

    .safty-modal-subtitle {
      margin: 8px 0 0;
      font-size: 14px;
      line-height: 1.65;
      color: rgba(226, 232, 240, 0.78);
    }

    .safty-modal-close {
      color: rgba(226, 232, 240, 0.72);
      font-size: 22px;
      line-height: 1;
      padding: 4px;
      flex-shrink: 0;
    }

    .safty-modal-body {
      padding: 22px 24px 8px;
      overflow-y: auto;
      min-height: 0;
    }

    .safty-file-card,
    .safty-section-card {
      padding: 16px;
      border-radius: 20px;
      background: rgba(15, 23, 42, 0.5);
      border: 1px solid rgba(148, 163, 184, 0.14);
      backdrop-filter: blur(10px);
    }

    .safty-section-card {
      margin-top: 16px;
    }

    .safty-info-label {
      font-size: 11px;
      font-weight: 800;
      line-height: 1.2;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: rgba(148, 163, 184, 0.84);
      margin-bottom: 8px;
    }

    .safty-file-name {
      font-size: 15px;
      font-weight: 700;
      line-height: 1.5;
      color: #f8fafc;
      word-break: break-word;
    }

    .safty-section-title {
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: #cbd5e1;
      margin-bottom: 12px;
    }

    .safty-reason-list {
      margin: 0;
      padding-left: 18px;
      color: #cbd5e1;
    }

    .safty-reason-list li {
      font-size: 14px;
      line-height: 1.65;
      margin: 7px 0;
    }

    .safty-block-note {
      margin-top: 16px;
      padding: 14px 16px;
      border-radius: 18px;
      background: rgba(239, 68, 68, 0.12);
      border: 1px solid rgba(239, 68, 68, 0.18);
      color: #fecaca;
      font-size: 13px;
      line-height: 1.6;
    }

    .safty-modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding: 20px 24px 24px;
      flex-shrink: 0;
      border-top: 1px solid rgba(148, 163, 184, 0.1);
      background: rgba(7, 19, 41, 0.6);
    }

    .safty-btn {
      appearance: none;
      border: none;
      outline: none;
      cursor: pointer;
      border-radius: 16px;
      min-height: 46px;
      padding: 0 16px;
      font-size: 14px;
      font-weight: 700;
      transition: transform 0.16s ease, box-shadow 0.16s ease, opacity 0.16s ease, background 0.16s ease;
    }

    .safty-btn:hover {
      transform: translateY(-1px);
    }

    .safty-btn:active {
      transform: translateY(0);
    }

    .safty-btn-secondary {
      background: rgba(226, 232, 240, 0.1);
      color: #f8fafc;
      box-shadow: inset 0 0 0 1px rgba(226, 232, 240, 0.08);
    }

    .safty-btn-primary {
      color: #ffffff;
    }

    .safty-btn-primary.suspicious {
      background: linear-gradient(180deg, #f59e0b 0%, #d97706 100%);
      box-shadow: 0 12px 28px rgba(245, 158, 11, 0.22);
    }

    .safty-btn-danger {
      background: linear-gradient(180deg, #ef4444 0%, #dc2626 100%);
      color: #ffffff;
      box-shadow: 0 12px 28px rgba(239, 68, 68, 0.22);
    }

    @media (max-width: 640px) {
      .safty-toast {
        top: 12px;
        right: 12px;
        left: 12px;
        width: auto;
      }

      .safty-modal {
        width: 100%;
        max-height: calc(100vh - 24px);
        border-radius: 24px;
      }

      .safty-modal-header,
      .safty-modal-body,
      .safty-modal-actions {
        padding-left: 18px;
        padding-right: 18px;
      }

      .safty-modal-actions {
        flex-direction: column-reverse;
      }

      .safty-btn {
        width: 100%;
      }
    }
  `;

  document.documentElement.appendChild(style);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}