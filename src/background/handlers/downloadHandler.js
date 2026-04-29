import { MESSAGE_TYPES } from "../../messaging/messageType";
import { inspectDownload } from "../../modules/fileInspector/fileInspectorEngine";
import { saveActivityLog } from "../../service/activityLogService";
import {
  chromeDownloadCancel,
  chromeDownloadPause,
  chromeDownloadResume,
  chromeDownloadSearch,
  chromeTabsCreate,
} from "../../utlis/chromeApi"

import { sleep } from "../../utlis/sleep.js";
import {
  deletePendingDownload,
  getLatestDownloadContext,
  getPendingDownload,
  savePendingDownload
} from "./downloadContextHandler.js";

export async function handleDownloadCreated(initialDownloadItem) {
  console.log("[Safty] handleDownloadCreated called");
  console.log(initialDownloadItem);
  console.log('Hallo');

  const downloadId = initialDownloadItem.id;
  const context = await waitForDownloadContext();
  console.log("[Safty] context after wait:", context);

  if (!shouldInspectDownload(context)) {
    console.log("[Safty] Download ignored. No WhatsApp context found.");
    return;
  }

  console.log("[Safty] Inspecting WhatsApp download:", {
    downloadId,
    context
  });

  await safePauseDownload(downloadId);

  const downloadItem = await getFreshDownloadItem(downloadId, initialDownloadItem);
  const result = inspectDownload(downloadItem, context);

  await saveActivityLog({
    type: "download_inspection",
    action: result.decision,
    downloadId,
    result
  });

  if (result.decision === "auto_allow") {
    console.log("[Safty] Download allowed automatically:", result);
    await safeResumeDownload(downloadId);
    await notifyContentDownloadSafe(context.tabId, {...result, downloadId});
    return;
  }

  console.log('Bang Nunggu');

  savePendingDownload(downloadId, {
    downloadId,
    context,
    result
  });

  console.warn("[Safty] Download requires user confirmation:", {...result, downloadId});

  // await openDownloadWarningPage(downloadId, result.level);
  await notifyContentDownloadWarning(context.tabId, {...result, downloadId});
}

export async function handleGetDownloadWarning(downloadId) {
  const pending = getPendingDownload(downloadId);

  if (!pending) {
    return {
      ok: false,
      message: "Download tidak ditemukan atau sudah diproses.",
      payload: null
    };
  }

  return {
    ok: true,
    payload: pending
  };
}

export async function handleContinueDownload(downloadId) {
  const id = Number(downloadId);
  const pending = getPendingDownload(id);

  if (!pending) {
    return {
      ok: false,
      message: "Download tidak ditemukan atau sudah diproses."
    };
  }

  await chromeDownloadResume(id);

  await saveActivityLog({
    type: "download_decision",
    action: "continued_by_user",
    downloadId: id,
    result: pending.result
  });

  deletePendingDownload(id);

  return {
    ok: true,
    message: "Download dilanjutkan."
  };
}

export async function handleCancelDownload(downloadId) {
  console.log('Handle Cancel Download', downloadId);
  const id = Number(downloadId);
  const pending = getPendingDownload(id);

  await chromeDownloadCancel(id);

  if (pending) {
    await saveActivityLog({
      type: "download_decision",
      action: "cancelled_by_user",
      downloadId: id,
      result: pending.result
    });
  }

  deletePendingDownload(id);
  chromeDownloadCancel(downloadId)

  return {
    ok: true,
    message: "Download dibatalkan."
  };
}

function shouldInspectDownload(context) {
  return context?.platform === "whatsapp_web";
}

async function getFreshDownloadItem(downloadId, fallbackDownloadItem) {
  await sleep(250);

  const results = await chromeDownloadSearch({
    id: Number(downloadId)
  });

  return results[0] || fallbackDownloadItem;
}

async function openDownloadWarningPage(downloadId, level) {
  const url = chrome.runtime.getURL(
    `src/pages/download-warning/download-warning.html?downloadId=${downloadId}&level=${level}`
  );

  await chromeTabsCreate({ url });
}

async function safePauseDownload(downloadId) {
  try {
    await chromeDownloadPause(downloadId);
  } catch (error) {
    console.warn("[Safty] Could not pause download:", error.message);
  }
}

async function safeResumeDownload(downloadId) {
  try {
    await chromeDownloadResume(downloadId);
  } catch (error) {
    console.warn("[Safty] Could not resume download:", error.message);
  }
}

// async function notifyContentDownloadWarning(downloadId, result) {
//   const context = getLatestDownloadContext();

//   if (!context?.tabId) return;

//   chrome.tabs.sendMessage(context.tabId, {
//     type: MESSAGE_TYPES.SHOW_DOWNLOAD_WARNING,
//     payload: {
//       downloadId,
//       result
//     }
//   });
// }

export async function notifyContentDownloadSafe(tabId, payload) {
  if (!tabId) return;

  try {
    console.log("Notify Payload");
    console.log(payload);
    await chrome.tabs.sendMessage(tabId, {
      type: MESSAGE_TYPES.SHOW_DOWNLOAD_SAFE_TOAST,
      payload
    });
  } catch (error) {
    console.warn("[Safty] Failed to show safe toast:", error.message);
  }
}

export async function notifyContentDownloadWarning(tabId, payload) {
  console.log("Data TabId :", tabId);
  console.log(payload);
  if (!tabId) return;

  try {
    await chrome.tabs.sendMessage(tabId, {
      type: MESSAGE_TYPES.SHOW_DOWNLOAD_WARNING,
      payload
    });
  } catch (error) {
    console.warn("[Safty] Failed to show download warning:", error.message);
  }
}

async function waitForDownloadContext(timeoutMs = 1500, intervalMs = 100) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    const context = getLatestDownloadContext();

    if (context) return context;

    await sleep(intervalMs);
  }

  return null;
}