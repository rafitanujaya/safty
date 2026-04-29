import { registerDownloadsListener } from "./listeners/downloadListener";
import { registerRuntimeListener } from "./listeners/runtimeListener";

registerRuntimeListener();
registerDownloadsListener();

console.log("[Safty] Service worker aktif");