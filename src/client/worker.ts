/// <reference lib="webworker" />

declare const self: ServiceWorkerGlobalScope;

import { IndexDBAdapter } from "./index-db";

const db = new IndexDBAdapter("notifette", "subscription");

async function getSubscription() {
  const subscriptions = await db.entries();

  if (subscriptions.length > 0) {
    const [[_, subscription]] = subscriptions;

    return subscription;
  }
}

self.addEventListener("push", (event: PushEvent) => {
  const data = event.data?.json();

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
    })
  );
});

self.addEventListener("pushsubscriptionchange", async (event) => {
  console.log({ event });

  const newSubscription = await self.registration.pushManager.getSubscription();
  const oldSubscription = await getSubscription();

  if (!newSubscription) {
    return;
  }

  if (!oldSubscription) {
    return;
  }

  if (newSubscription?.endpoint !== oldSubscription.endpoint) {
    await db.setItem(newSubscription.endpoint, newSubscription.toJSON());
    await db.removeItem(oldSubscription.endpoint);

    const req = new Request("/refresh-push-subscription", {
      method: "PATCH",
      body: JSON.stringify({
        oldSubscription,
        newSubscription,
      }),
    });

    await self.fetch(req);
  }
});

self.addEventListener("message", (event) => {
  if (event.data.action === "REQUEST_SUBSCRIPTION") {
    db.clear();
    event.waitUntil(
      db.setItem(event.data.subscription.endpoint, event.data.subscription)
    );
  }
});
