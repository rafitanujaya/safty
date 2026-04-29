import { getPlatformProfile } from "./platformProfile";
import {
  getAllExtensions,
  getFileExtension,
  getFilenameFromDownload,
  hasDocumentDisguise,
  hasScamKeyword,
  isArchiveExtension,
  isChromeDangerSignal,
  isDangerousExtension,
  isSuspiciousMime
} from "./fileInspectorUtils";
import { calculateRiskScore, getDecision, getRiskLevel } from "./riskScore";

export function inspectDownload(downloadItem, context = null) {
  const filename = getFilenameFromDownload(downloadItem, context);
  const extension = getFileExtension(filename);
  const allExtensions = getAllExtensions(filename);

  const platformProfile = getPlatformProfile(context?.platform);

  const mime = downloadItem?.mime || "";
  const danger = downloadItem?.danger || "safe";
  const sourceUrl = downloadItem?.finalUrl || downloadItem?.url || "";
  const totalBytes = downloadItem?.totalBytes || 0;

  const signals = [];

  if (platformProfile) {
    signals.push({
      code: "PLATFORM_ATTACHMENT_CONTEXT",
      severity: "low",
      score: platformProfile.riskModifier,
      title: "Lampiran dari platform percakapan",
      message:
        "File berasal dari WhatsApp Web. Platform WhatsApp terpercaya, tetapi lampiran dari percakapan tetap perlu diperiksa."
    });
  }

  if (isDangerousExtension(extension)) {
    signals.push({
      code: "DANGEROUS_EXTENSION",
      severity: "high",
      score: 50,
      title: "Ekstensi file berisiko",
      message: `File memiliki ekstensi .${extension}, yang dapat menjalankan aplikasi atau script.`
    });
  }

  if (hasDocumentDisguise(allExtensions)) {
    signals.push({
      code: "DOCUMENT_DISGUISE",
      severity: "high",
      score: 45,
      title: "File menyamar sebagai dokumen",
      message:
        "File terlihat seperti dokumen atau gambar, tetapi ekstensi akhirnya menunjukkan format yang berisiko."
    });
  }

  if (isSuspiciousMime(mime, extension)) {
    signals.push({
      code: "MIME_MISMATCH",
      severity: "medium",
      score: 30,
      title: "Tipe file tidak sesuai",
      message:
        "Tipe file yang terdeteksi tidak sesuai dengan nama atau ekstensi file."
    });
  }

  if (platformProfile?.strictExecutable && isDangerousExtension(extension)) {
    signals.push({
      code: "EXECUTABLE_FROM_MESSAGING_PLATFORM",
      severity: "high",
      score: 30,
      title: "Executable dari WhatsApp",
      message:
        "File executable dari platform percakapan memiliki risiko tinggi karena sering dipakai untuk menyamarkan malware."
    });
  }

  if (platformProfile?.strictArchive && isArchiveExtension(extension)) {
    signals.push({
      code: "ARCHIVE_FROM_MESSAGING_PLATFORM",
      severity: "medium",
      score: 20,
      title: "Arsip dari WhatsApp",
      message:
        "File arsip dari percakapan dapat menyembunyikan file berbahaya di dalamnya."
    });
  }

  if (hasScamKeyword(filename)) {
    signals.push({
      code: "SCAM_KEYWORD",
      severity: "low",
      score: 10,
      title: "Nama file mencurigakan",
      message:
        "Nama file mengandung kata yang sering digunakan dalam modus penipuan, seperti undangan, bukti transfer, invoice, atau verifikasi."
    });
  }

  if (isChromeDangerSignal(danger)) {
    signals.push({
      code: "CHROME_DANGER_SIGNAL",
      severity: "high",
      score: 50,
      title: "Chrome menandai download ini",
      message: `Chrome memberi sinyal risiko untuk download ini: ${danger}.`
    });
  }

  const score = calculateRiskScore(signals);
  const level = getRiskLevel(score);
  const decision = getDecision(level);

  return {
    feature: "DEEP_FILE_ATTACHMENT_INSPECTOR",
    subFeature: "WHATSAPP_ATTACHMENT_GUARD",
    filename,
    extension,
    allExtensions,
    mime,
    danger,
    sourceUrl,
    totalBytes,
    platform: platformProfile?.name || "Unknown",
    platformId: platformProfile?.id || "unknown",
    sourceType: platformProfile?.sourceType || "unknown",
    attachmentTrust: platformProfile?.attachmentTrust || "unknown",
    score,
    level,
    decision,
    signals,
    summary: buildSummary(level, signals)
  };
}

function buildSummary(level, signals) {
  const mainSignal =
    signals.find((signal) => signal.severity === "high") || signals[0];

  if (level === "safe") {
    return "File tidak menunjukkan pola risiko yang jelas.";
  }

  if (level === "dangerous") {
    return mainSignal
      ? `Download berisiko tinggi. ${mainSignal.message}`
      : "Download berisiko tinggi dan perlu dibatalkan.";
  }

  return mainSignal
    ? `Download ditahan sementara. ${mainSignal.message}`
    : "Download ditahan sementara karena menunjukkan pola mencurigakan.";
}