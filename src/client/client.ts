/// <reference types="vite/client" />

async function registerServiceWorker() {
	await navigator.serviceWorker.register("./worker.js", {
		scope: "/",
	});
}

if ("serviceWorker" in navigator) {
	registerServiceWorker().catch(console.log);

	navigator.serviceWorker.ready.then((serviceWorkerRegistration) => {
		const options = {
			userVisibleOnly: true,
			applicationServerKey: import.meta.env.VITE_VAPID_PUBLIC_KEY,
		};

		serviceWorkerRegistration.pushManager
			.subscribe(options)
			.then((pushSubscription) => {
				navigator.serviceWorker.controller?.postMessage({
					action: "REQUEST_SUBSCRIPTION",
					subscription: pushSubscription.toJSON(),
				});

				fetch("/subscribe", {
					method: "POST",
					body: JSON.stringify(pushSubscription),
					headers: {
						"Content-Type": "application/json",
					},
				}).catch(console.log);
			});
	});
}
