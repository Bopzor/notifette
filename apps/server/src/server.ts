import express from "express";

import {
  addSubscription,
  shouldAddSubscription,
} from "./subscriptions-repository.js";
import { sendNotification } from "./push-notification.js";

export function initServer() {
  const app = express();
  app.use(express.json());
  app.use(express.text());

  app.post("/subscribe", async (req, res) => {
    const subscription = req.body;

    if (await shouldAddSubscription(subscription)) {
      await addSubscription(subscription);

      try {
        await sendNotification(subscription, "🏡 Notifette", "T'es in");
        res.status(201);
      } catch (error) {
        console.error(error);
      }
    }

    res.end();
  });

  const PORT = process.env.PORT ?? 3000;
  app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
  });
}
