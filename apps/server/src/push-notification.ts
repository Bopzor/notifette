export async function sendNotification(
  subscription: string,
  title: string,
  body: string
) {
  const message = {
    to: subscription,
    title,
    body,
    priority: "high",
    channelId: "notifette",
    sound: "notifette.mp3",
  };

  return fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Accept-encoding": "gzip, deflate",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(message),
  });
}
