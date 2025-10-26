import fs from "node:fs/promises";
import path from "node:path";

export const SUBSCRIPTION_PATH = "./subscriptions.json";

export async function addSubscription(subscription: string) {
  const subscriptions = await getSubscriptions();

  subscriptions[subscription] = subscription;

  await setSubscriptions(subscriptions);
}

async function getSubscription(subscription: string) {
  const subscriptions = await getSubscriptions();

  return subscriptions[subscription];
}

export async function getSubscriptions(): Promise<Record<string, string>> {
  const file = await fs.readFile(path.resolve(__dirname, SUBSCRIPTION_PATH));

  return JSON.parse(file.toString());
}

export async function setSubscriptions(subscriptions: Record<string, string>) {
  await fs.writeFile(
    path.resolve(__dirname, SUBSCRIPTION_PATH),
    JSON.stringify(subscriptions)
  );
}

export async function shouldAddSubscription(subscription: string) {
  return !(await getSubscription(subscription));
}
