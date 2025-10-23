import webPush, { type PushSubscription } from "web-push";

export class WebPushNotification {
	constructor() {
		webPush.setVapidDetails(
			"mailto:notifette@email.com",
			process.env.VAPID_PUBLIC_KEY ?? "",
			process.env.VAPID_PRIVATE_KEY ?? "",
		);
	}

	async send(subscription: PushSubscription, title: string, body: string) {
		await webPush.sendNotification(
			subscription,
			JSON.stringify({ title, body }),
		);
	}
}
