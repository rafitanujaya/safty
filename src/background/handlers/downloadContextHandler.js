const CONTEXT_TTL_MS = 15000;

const downloadContext = [];
const pendingDownloads = new Map()

export function saveDownloadContext(context, sender) {
    downloadContext.push({
        ...context,
        tabId: sender?.tab?.id || null,
        capturedAt: Date.now()
    })

    cleanupExpiredContexts();

    console.log("[Safty] Saved Download Context:", context);
}

export function getLatestDownloadContext() {
    cleanupExpiredContexts();

    if(downloadContext.length == 0) {
        return null;
    }

    return downloadContext[downloadContext.length - 1]
}

export function savePendingDownload(downloadId, payload) {
    pendingDownloads.set(Number(downloadId), {
        ...payload,
        saveAt: Date.now()
    })

    console.log("[Safty] Pending Download Saved: ", downloadId);
}

export function getPendingDownload(downloadId) {
    return pendingDownloads.get(Number(downloadId)) || null
}

export function deletePendingDownload(downloadId) {
    pendingDownloads.delete(Number(downloadId))
}

export function getAllPendingDownload() {
    return Array.from(pendingDownloads.values())
}

function cleanupExpiredContexts() {
    const now = Date.now()

    for (let index = downloadContext.length - 1; index >= 0; index -= 1) {
        const context = downloadContext[index];

        if(now - context.captureAt > CONTEXT_TTL_MS) {
            downloadContext.splice(index, 1)
        }
    }
}