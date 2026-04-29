const ACTIVITY_LOG_KEY = "safty_activity_logs";
const MAX_LOGS = 100;

export async function saveActivityLog(log) {
    const current = await chrome.storage.local.get(ACTIVITY_LOG_KEY);
    const logs = current[ACTIVITY_LOG_KEY] || []

    const nextLogs = [
    {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      ...log
    },
    ...logs
  ].slice(0, MAX_LOGS);

  await chrome.storage.local.set({
    [ACTIVITY_LOG_KEY]: nextLogs
  });
}

export async function getActivityLogs() {
  const current = await chrome.storage.local.get(ACTIVITY_LOG_KEY);

  return current[ACTIVITY_LOG_KEY] || [];
}

export async function clearActivityLogs() {
  await chrome.storage.local.set({
    [ACTIVITY_LOG_KEY]: []
  });
}