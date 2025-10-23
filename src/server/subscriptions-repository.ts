import fs from "node:fs/promises";
import path from "node:path";
import url from "node:url";
import type { PushSubscription } from "web-push";

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));

export async function refreshSubscription(
  oldSubscription: PushSubscription,
  newSubscription: PushSubscription
) {
  const subscriptions = await getSubscriptions();

  delete subscriptions[oldSubscription.endpoint];
  subscriptions[newSubscription.endpoint] = newSubscription;

  await setSubscriptions(subscriptions);
}

export async function addSubscription(subscription: PushSubscription) {
  const subscriptions = await getSubscriptions();

  subscriptions[subscription.endpoint] = subscription;

  await setSubscriptions(subscriptions);
}

async function getSubscription(subscription: PushSubscription) {
  const subscriptions = await getSubscriptions();

  return subscriptions[subscription.endpoint];
}

export async function getSubscriptions(): Promise<
  Record<string, PushSubscription>
> {
  const file = await fs.readFile(
    path.resolve(__dirname, "./subscriptions.json")
  );

  return JSON.parse(file.toString());
}

export async function setSubscriptions(
  subscriptions: Record<string, PushSubscription>
) {
  await fs.writeFile(
    path.resolve(__dirname, "./subscriptions.json"),
    JSON.stringify(subscriptions)
  );
}

export async function shouldAddSubscription(subscription: PushSubscription) {
  return !(await getSubscription(subscription));
}
