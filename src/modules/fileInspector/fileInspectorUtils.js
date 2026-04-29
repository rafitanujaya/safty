import {
  ARCHIVE_EXTENSIONS,
  DANGEROUS_EXTENSIONS,
  DOCUMENT_EXTENSIONS,
  SCAM_KEYWORDS,
  SUSPICIOUS_MIME_TYPES
} from "./fileInspectorRules";

export function getFilenameFromDownload(downloadItem, context) {
  const candidates = [
    downloadItem?.filename,
    context?.visibleFilename,
    getFilenameFromUrl(downloadItem?.finalUrl),
    getFilenameFromUrl(downloadItem?.url)
  ];

  const found = candidates.find((item) => {
    return typeof item === "string" && item.trim();
  });

  return sanitizeFilename(found || "unknown-file");
}

export function getFilenameFromUrl(url) {
  if (!url) return "";

  try {
    const parsed = new URL(url);
    const lastSegment = parsed.pathname.split("/").pop() || "";

    return decodeURIComponent(lastSegment);
  } catch {
    return "";
  }
}

export function sanitizeFilename(filename) {
  return filename.replace(/^.*[\\/]/, "").trim();
}

export function getFileExtension(filename) {
  const cleanName = filename.toLowerCase().split("?")[0].split("#")[0];
  const parts = cleanName.split(".");

  if (parts.length <= 1) return "";

  return parts.pop();
}

export function getAllExtensions(filename) {
  const cleanName = filename.toLowerCase().split("?")[0].split("#")[0];
  const baseName = cleanName.replace(/^.*[\\/]/, "");

  return baseName.split(".").slice(1).filter(Boolean);
}

export function isDangerousExtension(extension) {
  return DANGEROUS_EXTENSIONS.includes(extension);
}

export function isArchiveExtension(extension) {
  return ARCHIVE_EXTENSIONS.includes(extension);
}

export function hasDocumentDisguise(extensions) {
  if (extensions.length < 2) return false;

  const lastExtension = extensions[extensions.length - 1];
  const beforeLast = extensions.slice(0, -1);

  const containsDocumentExtension = beforeLast.some((extension) => {
    return DOCUMENT_EXTENSIONS.includes(extension);
  });

  return containsDocumentExtension && isDangerousExtension(lastExtension);
}

export function isSuspiciousMime(mime, extension) {
  if (!mime) return false;

  const normalizedMime = mime.toLowerCase();

  if (SUSPICIOUS_MIME_TYPES.includes(normalizedMime)) {
    return true;
  }

  const looksLikeDocument = DOCUMENT_EXTENSIONS.includes(extension);

  const mimeLooksExecutable =
    normalizedMime.includes("executable") ||
    normalizedMime.includes("android") ||
    normalizedMime.includes("script") ||
    normalizedMime.includes("msdownload");

  return looksLikeDocument && mimeLooksExecutable;
}

export function hasScamKeyword(filename) {
  const normalized = filename.toLowerCase();

  return SCAM_KEYWORDS.some((keyword) => normalized.includes(keyword));
}

export function isChromeDangerSignal(danger) {
  return Boolean(danger && danger !== "safe" && danger !== "accepted");
}