import WebSocket from "ws";

import { sendNotification } from "./push-notification.js";
import {
  getSubscriptions,
  setSubscriptions,
} from "./subscriptions-repository.js";

export function initWebSocket() {
  const socket = new WebSocket(process.env.WS_DEVICE_URL ?? "");

  socket.addEventListener("open", () => {
    console.log("WebSocket connection established!");
  });

  socket.addEventListener("message", async (event) => {
    console.log("WebSocket message received!");

    const data = JSON.parse(event.data as string);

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
          await sendNotification(subscription, title, body);
        } catch (error) {
          console.error(error);

          if (
            error instanceof Error &&
            error.message === "DeviceNotRegistered"
          ) {
            delete subscriptions[subscription];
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
