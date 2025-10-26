import * as dotenv from "dotenv";

import { initServer } from "./server.js";
import { initWebSocket } from "./web-socket.js";

dotenv.config();

initServer();
initWebSocket();
