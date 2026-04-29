import { MESSAGE_TYPES } from "../../messaging/messageType";

const WHATSAPP_CONTEXT = {
  platform: "whatsapp_web",
  platformName: "WhatsApp Web",
  sourceType: "messaging_platform",
  attachmentTrust: "untrusted"
};

export function registerWhatsappDownloadContext() {
  if (!location.hostname.includes("web.whatsapp.com")) return;

  if (window.__SAFTY_WHATSAPP_CONTEXT_ACTIVE__) return;
  window.__SAFTY_WHATSAPP_CONTEXT_ACTIVE__ = true;

  console.log("[Safty] WhatsApp context detector aktif");

  document.addEventListener("click", handleWhatsappDownloadClick, true);
}

function handleWhatsappDownloadClick(event) {
  console.log("[Safty] click captured:", event.target);

  const element = findLikelyDownloadElement(event.target);

  if (!element) {
    console.log("[Safty] bukan elemen download");
    return;
  }

  console.log("[Safty] kemungkinan tombol download terdeteksi:", element);

  const visibleFilename = findVisibleFilename(element);

  chrome.runtime.sendMessage(
    {
      type: MESSAGE_TYPES.DOWNLOAD_CONTEXT_CAPTURED,
      payload: {
        ...WHATSAPP_CONTEXT,
        pageUrl: location.href,
        pageTitle: document.title,
        visibleFilename,
        clickedAt: Date.now()
      }
    },
    (response) => {
      if (chrome.runtime.lastError) {
        console.error(
          "[Safty] gagal kirim context ke background:",
          chrome.runtime.lastError.message
        );
        return;
      }

      console.log("[Safty] response background:", response);
    }
  );

  console.log("[Safty] WhatsApp download context captured:", {
    visibleFilename
  });
}

function findLikelyDownloadElement(startNode) {
  let node = startNode;

  for (let depth = 0; depth < 8 && node; depth += 1) {
    if (!(node instanceof HTMLElement)) {
      node = node.parentElement;
      continue;
    }

    const ariaLabel = node.getAttribute("aria-label") || "";
    const title = node.getAttribute("title") || "";
    const dataIcon = node.getAttribute("data-icon") || "";
    const href = node.getAttribute("href") || "";
    const textContent = node.textContent || "";

    const text = [ariaLabel, title, dataIcon, href, textContent]
      .join(" ")
      .toLowerCase();

    const looksLikeDownload =
      text.includes("download") ||
      text.includes("unduh") ||
      text.includes("simpan") ||
      dataIcon.toLowerCase().includes("download") ||
      href.startsWith("blob:") ||
      node.hasAttribute("download");

    if (looksLikeDownload) {
      return node;
    }

    node = node.parentElement;
  }

  return null;
}

function findVisibleFilename(downloadElement) {
  const fromDownloadAttr = downloadElement.getAttribute("download");
  if (fromDownloadAttr) return normalizeText(fromDownloadAttr);

  const title = downloadElement.getAttribute("title") || "";
  const titleMatch = title.match(getFilenamePattern());
  if (titleMatch) return normalizeText(titleMatch[0]);

  const container =
    downloadElement.closest('[role="row"]') ||
    downloadElement.closest('[role="button"]') ||
    downloadElement.closest("div");

  if (!container) return "";

  const text = normalizeText(container.textContent || "");
  const match = text.match(getFilenamePattern());

  return match ? normalizeText(match[0]) : "";
}

function getFilenamePattern() {
  return /[\w\s\-()[\]{}.,]+?\.(pdf|doc|docx|xls|xlsx|ppt|pptx|jpg|jpeg|png|zip|rar|7z|apk|exe|scr|js|vbs|bat|cmd|msi|jar|ps1)/i;
}

function normalizeText(value) {
  return value.replace(/\s+/g, " ").trim();
}