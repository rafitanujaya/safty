import { handleDownloadCreated } from "../handlers/downloadHandler";

export function registerDownloadsListener() {
  chrome.downloads.onCreated.addListener((downloadItem) => {
    handleDownloadCreated(downloadItem).catch((error) => {
      console.error("[Safty] Failed to handle download:", error);
    });
  });
}