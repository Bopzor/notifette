import { WebSocket } from "node:http";
import { WebPushError } from "web-push";

import {
  getSubscriptions,
  setSubscriptions,
} from "./subscriptions-repository.js";
import type { WebPushNotification } from "./web-push.js";

export function initWebSocket(webPush: WebPushNotification) {
  const socket = new WebSocket(`ws://${process.env.DEVICE_URL}`);

  socket.addEventListener("open", () => {
    console.log("WebSocket connection established!");
  });

  socket.addEventListener("message", async (event) => {
    console.log("WebSocket message received!");

    const data = JSON.parse(event.data);

    console.log({ data });

    // cspell:words uniqueid buttonevent
    if (data.uniqueid === "a4:c1:38:db:e4:dc:fe:e2-01-0006") {
      let title: string | undefined;
      let body: string | undefined;

      if (data.state?.buttonevent) {
        title = "🔔 Notifette";
        body = "Y'a quelqu'un";
      }

      if (data.config?.battery) {
        if (data.config.battery < 10) {
          title = "🪫 Notifette";
          body = `Il reste ${data.config.battery}% de batterie`;
        }
      }

      if (!title || !body) {
        return;
      }

      const subscriptions = await getSubscriptions();

      for (const subscription of Object.values(subscriptions)) {
        try {
          await webPush.send(subscription, title, body);
        } catch (error) {
          console.error(error);

          if (error instanceof WebPushError && error.statusCode === 410) {
            delete subscriptions[subscription.endpoint];
          }
        }
      }

      await setSubscriptions(subscriptions);
    }
  });

  socket.addEventListener("close", (event) => {
    console.log("WebSocket connection closed!", event.code, event.reason);
  });
}
