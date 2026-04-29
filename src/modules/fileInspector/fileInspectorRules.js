export const DOCUMENT_EXTENSIONS = [
  "pdf",
  "doc",
  "docx",
  "xls",
  "xlsx",
  "ppt",
  "pptx",
  "jpg",
  "jpeg",
  "png"
];

export const DANGEROUS_EXTENSIONS = [
  "apk",
  "exe",
  "scr",
  "bat",
  "cmd",
  "js",
  "vbs",
  "msi",
  "jar",
  "ps1",
  "sh",
  "command"
];

export const ARCHIVE_EXTENSIONS = [
  "zip",
  "rar",
  "7z"
];

export const SUSPICIOUS_MIME_TYPES = [
  "application/vnd.android.package-archive",
  "application/x-msdownload",
  "application/x-msdos-program",
  "application/x-sh",
  "application/x-bat",
  "application/java-archive"
];

export const SCAM_KEYWORDS = [
  "undangan",
  "bukti",
  "transfer",
  "invoice",
  "tagihan",
  "resi",
  "kurir",
  "pajak",
  "rekening",
  "hadiah",
  "voucher",
  "promo",
  "verifikasi",
  "surat",
  "payment",
  "verify",
  "konfirmasi"
];

export const RISK_LEVELS = {
  SAFE: "safe",
  SUSPICIOUS: "suspicious",
  DANGEROUS: "dangerous"
};

export const DECISIONS = {
  AUTO_ALLOW: "auto_allow",
  REQUIRE_CONFIRMATION: "require_confirmation",
  REQUIRE_STRONG_CONFIRMATION: "require_strong_confirmation"
};