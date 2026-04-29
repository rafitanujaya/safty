import { MESSAGE_TYPES } from "../messaging/messageType";
import { saveDownloadContext } from "./handlers/downloadContextHandler";
import {
  handleCancelDownload,
  handleContinueDownload,
  handleGetDownloadWarning
} from "./handlers/downloadHandler";

export async function routeBackgroundMessage(message, sender) {
  console.log('Misi bang background');
  console.log(message);
  if (!message?.type) {
    return {
      ok: false,
      message: "Message type is required."
    };
  }


  switch (message.type) {
    case MESSAGE_TYPES.DOWNLOAD_CONTEXT_CAPTURED:
      saveDownloadContext(message.payload, sender);
      return { ok: true };

    case MESSAGE_TYPES.GET_DOWNLOAD_WARNING:
      return handleGetDownloadWarning(message.payload.downloadId);

    case MESSAGE_TYPES.CONTINUE_DOWNLOAD:
      return handleContinueDownload(message.payload.downloadId);

    case MESSAGE_TYPES.CANCEL_DOWNLOAD:
      return handleCancelDownload(message.payload.downloadId);

    default:
      return {
        ok: false,
        message: `Unknown message type: ${message.type}`
      };
  }
}