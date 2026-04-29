export const PLATFORM_PROFILES = {
  whatsapp_web: {
    id: "whatsapp_web",
    name: "WhatsApp Web",
    sourceType: "messaging_platform",
    attachmentTrust: "untrusted",
    riskModifier: 15,
    strictExecutable: true,
    strictArchive: true
  }
};

export function getPlatformProfile(platformId) {
  if (!platformId) return null;

  return PLATFORM_PROFILES[platformId.toLowerCase()] || null;
}