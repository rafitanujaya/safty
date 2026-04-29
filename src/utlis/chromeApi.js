export function chromeDownloadPause(downloadId) {
  return new Promise((resolve, reject) => {
    chrome.downloads.pause(Number(downloadId), () => {
      const error = chrome.runtime.lastError;

      if (error) {
        reject(new Error(error.message));
      }

      resolve(true);
    });
  });
}

export function chromeDownloadResume(downloadId) {
  return new Promise((resolve, reject) => {
    chrome.downloads.resume(Number(downloadId), () => {
      const error = chrome.runtime.lastError;

      if (error) {
        reject(new Error(error.message));
      }

      resolve(true);
    });
  });
}

export function chromeDownloadCancel(downloadId) {
  return new Promise((resolve, reject) => {
    chrome.downloads.cancel(Number(downloadId), () => {
      const error = chrome.runtime.lastError;

      if (error) {
        reject(new Error(error.message));
      }

      resolve(true);
    });
  });
}

export function chromeDownloadSearch(query) {
  return new Promise((resolve, reject) => {
    chrome.downloads.search(query, (items) => {
      const error = chrome.runtime.lastError;

      if (error) {
        reject(new Error(error.message));
      }

      resolve(items || []);
    });
  });
}

export function chromeTabsCreate(payload) {
  return new Promise((resolve, reject) => {
    chrome.tabs.create(payload, (tab) => {
      const error = chrome.runtime.lastError;

      if (error) {
        reject(new Error(error.message));
      }

      resolve(tab);
    });
  });
}
