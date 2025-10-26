import { useState, useEffect } from "react";
import { Text, View, Platform, Button } from "react-native";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import * as TaskManager from "expo-task-manager";
import * as BackgroundTask from "expo-background-task";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const HEARTBEAT_TASK = "heartbeat-task";

TaskManager.defineTask(HEARTBEAT_TASK, async () => {
  try {
    const token = (await Notifications.getExpoPushTokenAsync()).data;

    await subscribeToServer(token);

    return BackgroundTask.BackgroundTaskResult.Success;
  } catch (err) {
    console.error(err);
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

async function registerHeartbeat() {
  await BackgroundTask.registerTaskAsync(HEARTBEAT_TASK, {
    minimumInterval: 60,
  });
}

async function subscribeToServer(expoPushToken: string) {
  await fetch(`${process.env.EXPO_PUBLIC_DEVICE_URL}/subscribe`, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain",
    },
    body: expoPushToken,
  });
}

function handleRegistrationError(errorMessage: string) {
  alert(errorMessage);
  throw new Error(errorMessage);
}

async function registerForPushNotificationsAsync() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("notifette", {
      name: "Notifette",
      sound: "notifette.mp3",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== "granted") {
      handleRegistrationError(
        "Permission not granted to get push token for push notification!"
      );
      return;
    }
    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ??
      Constants?.easConfig?.projectId;
    if (!projectId) {
      handleRegistrationError("Project ID not found");
    }
    try {
      const pushTokenString = (
        await Notifications.getExpoPushTokenAsync({
          projectId,
        })
      ).data;
      console.log(pushTokenString);
      return pushTokenString;
    } catch (e: unknown) {
      handleRegistrationError(`${e}`);
    }
  } else {
    handleRegistrationError("Must use physical device for push notifications");
  }
}

export default function App() {
  const [expoPushToken, setExpoPushToken] = useState("");
  const [subscribed, setSubscribed] = useState("");
  const [notification, setNotification] = useState<
    Notifications.Notification | undefined
  >(undefined);

  useEffect(() => {
    registerForPushNotificationsAsync()
      .then((token) => {
        setExpoPushToken(token ?? "");
      })
      .catch((error: any) => setExpoPushToken(`${error}`));

    const notificationListener = Notifications.addNotificationReceivedListener(
      (notification) => {
        setNotification(notification);
      }
    );

    const responseListener =
      Notifications.addNotificationResponseReceivedListener((response) => {
        console.log(response);
      });

    registerHeartbeat();

    return () => {
      notificationListener.remove();
      responseListener.remove();
    };
  }, []);

  useEffect(() => {
    if (expoPushToken?.startsWith("ExponentPushToken")) {
      subscribeToServer(expoPushToken)
        .then(() => setSubscribed("Subscribed!"))
        .catch((error) => setSubscribed(`${error}`));
    }
  }, [expoPushToken]);

  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        backgroundColor: "#ccc",
        marginTop: 42,
        padding: 42,
        gap: 42,
      }}
    >
      <Text style={{ fontSize: 42, fontWeight: "bold" }}>Notifette</Text>
      <View
        style={{
          marginTop: 50,
          gap: 42,
        }}
      >
        <View>
          <Text style={{ fontWeight: "bold" }}>Your Expo push token:</Text>
          <Text>{expoPushToken}</Text>
        </View>
        <View>
          <Text style={{ fontWeight: "bold" }}>Status:</Text>
          <Text>{subscribed}</Text>
        </View>
        <View>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Text style={{ fontWeight: "bold" }}>Title:</Text>
            <Text>{notification && notification.request.content.title} </Text>
          </View>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Text style={{ fontWeight: "bold" }}>Body:</Text>
            <Text>{notification && notification.request.content.body}</Text>
          </View>
        </View>
      </View>

      <View>
        <Button
          color="#4e2f8d"
          onPress={() => setNotification(undefined)}
          title="Clear"
        />
      </View>
    </View>
  );
}
