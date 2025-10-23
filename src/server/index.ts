import * as dotenv from "dotenv";

import { initServer } from "./server.js";
import { WebPushNotification } from "./web-push.js";
import { initWebSocket } from "./web-socket.js";

dotenv.config();

const webPush = new WebPushNotification();

initServer(webPush);
initWebSocket(webPush);
