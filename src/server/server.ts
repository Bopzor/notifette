import path from "node:path";
import url from "node:url";
import express from "express";

import {
  addSubscription,
  refreshSubscription,
  shouldAddSubscription,
} from "./subscriptions-repository.js";
import type { WebPushNotification } from "./web-push.js";

export function initServer(webPush: WebPushNotification) {
  const app = express();
  app.use(express.json());

  const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
  app.use(express.static(path.join(__dirname, "../client")));

  app.post("/subscribe", async (req, res) => {
    const subscription = req.body;

    if (await shouldAddSubscription(subscription)) {
      await addSubscription(subscription);

      try {
        await webPush.send(subscription, "🏡 Notifette", "T'es in");
        res.status(201);
      } catch (error) {
        console.error(error);
      }
    }

    res.end();
  });

  app.patch("/refresh-push-subscription", async (req, res) => {
    const subscriptions = req.body;

    await refreshSubscription(subscriptions.old, subscriptions.new);

    res.status(200).end();
  });

  const PORT = process.env.PORT ?? 3000;
  app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
  });
}
