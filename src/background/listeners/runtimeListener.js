import { routeBackgroundMessage } from "../backgroundRoutes";

export function registerRuntimeListener() {
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log("[Safty] runtime listener received:", message);
    routeBackgroundMessage(message, sender)
      .then((response) => {
        sendResponse(response);
      })
      .catch((error) => {
        console.error("[Safty] Runtime route error:", error);

        sendResponse({
          ok: false,
          message: error.message || "Internal background error."
        });
      });

    return true;
  });
}