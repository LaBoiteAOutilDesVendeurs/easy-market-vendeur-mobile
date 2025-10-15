import * as Notifications from "expo-notifications";
import React, { useEffect } from "react";
import { Platform } from "react-native";
import { openSettings } from "../utils/permisions";
import { setItem } from "../utils/userStorage";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

type NotificationHandlerProps = {
  onRecieve: (data: any) => any;
  onSelect: (data: any) => any;
  onUpdateToken: (token: string) => any;
};

function NotificationHandler({
  onRecieve,
  onSelect,
  onUpdateToken,
}: NotificationHandlerProps) {
  const _HandleNotification = React.useCallback(
    async (type: "recived" | "selected", data: any) => {
      if (!type) return;
      if (type !== "selected") {
        onRecieve(data);
      } else {
        onSelect(data);
      }
    },
    []
  );

  useEffect(() => {
    console.log("registerForPushNotificationsAsync");
    registerForPushNotificationsAsync().then(async (token) => {
      if (token?.data) {
        setItem("expo_token", token.data);
        onUpdateToken(token.data);
      }
    });

    let isMounted = true;

    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (!isMounted || !response?.notification) {
        return;
      }

      if (
        response?.notification?.request?.content &&
        response.actionIdentifier === "Notifications.DEFAULT_ACTION_IDENTIFIER"
      ) {
        _HandleNotification(
          "selected",
          response.notification.request.content.data
        );
      }
    });

    const subs1 = Notifications.addNotificationReceivedListener(
      (notification) => {
        _HandleNotification("recived", notification.request.content.data);
      }
    );
    const subs2 = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        _HandleNotification(
          "selected",
          response.notification.request.content.data
        );
      }
    );
    return () => {
      isMounted = false;
      subs1.remove();
      subs2.remove();
    };
  }, []);

  return null;
}

async function registerForPushNotificationsAsync() {
  let token = null;
  const { granted } = await Notifications.getPermissionsAsync();
  if (!granted) {
    const { granted: g2 } = await Notifications.requestPermissionsAsync();
    if (!g2) {
      openSettings("Autorisation d'envoyer des notifications refusée");
      return;
    }
  }
  token = await Notifications.getExpoPushTokenAsync({
    projectId: "55c36f19-d203-470f-a321-8e54194d536a",
  });
  if (Platform.OS === "android") {
    Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
    });
  }
  return token;
}

export default NotificationHandler;
