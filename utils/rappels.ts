import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { useEffect } from "react";
import { Platform } from "react-native";
import { useUser } from "../redux/root";

export const schedule = async (
  title: string,
  body: string,
  trigger: Notifications.SchedulableNotificationTriggerInput,
  identifier: string,
  data: any
) => {
  Notifications.scheduleNotificationAsync({
    content: {
      title: title,
      body: body,
      data: data,
      sound: "default",
    },
    trigger,
    identifier,
  }).catch((ex) => {
    console.log(`error schedule ${identifier}} ${ex}`);
  });
};

export const cancelScedules = async () => {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync()
      .then(() => console.log("canceling all"))
      .catch((ex) => null);
  } catch (ex) {}
};

export async function getNotificationPermissions() {
  const { granted } = await Notifications.getPermissionsAsync();
  if (!granted) {
    const { granted: g2 } = await Notifications.requestPermissionsAsync();
    if (!g2) {
      return false;
    }
  }

  return true;
}

// Clé pour stocker la dernière date de programmation des notifications
const LAST_SCHEDULE_DATE_KEY = "last_notification_schedule_date";

// Fonction pour vérifier si les notifications ont déjà été programmées aujourd'hui
async function shouldScheduleNotifications(): Promise<boolean> {
  try {
    const lastScheduleDate = await AsyncStorage.getItem(LAST_SCHEDULE_DATE_KEY);
    const today = new Date().toDateString();

    // Si aucune date stockée ou si c'est un nouveau jour, on peut programmer
    if (!lastScheduleDate || lastScheduleDate !== today) {
      return true;
    }

    return false;
  } catch (error) {
    console.log(
      "Erreur lors de la vérification de la date de programmation:",
      error
    );
    return true; // En cas d'erreur, on permet la programmation
  }
}

// Fonction pour marquer les notifications comme programmées aujourd'hui
async function markNotificationsScheduled(): Promise<void> {
  try {
    const today = new Date().toDateString();
    await AsyncStorage.setItem(LAST_SCHEDULE_DATE_KEY, today);
  } catch (error) {
    console.log(
      "Erreur lors de la sauvegarde de la date de programmation:",
      error
    );
  }
}

export function useScedulesNotifications() {
  const user = useUser();

  useEffect(() => {
    if (Platform.OS !== "web") {
      if (user) {
        getNotificationPermissions().then((granted) => {
          if (granted) {
            Notifications.getAllScheduledNotificationsAsync().then(
              async (res) => {
                // Vérifier s'il faut programmer les notifications
                const shouldSchedule = await shouldScheduleNotifications();

                if (res.length === 0 && shouldSchedule) {
                  console.log("scheduling notifications");
                  for (let day of [2, 3, 4, 5, 6, 7, 1]) {
                    await schedule(
                      `Hello ${user.prenom} ${user.nom}`,
                      "N’oublie pas d’enregistrer tes ventes aujourd’hui.",
                      {
                        type: "weekly",
                        weekday: day,
                        hour: 18,
                        minute: 0,
                        repeats: true,
                      } as Notifications.WeeklyTriggerInput,
                      `notif_${day}`,
                      { type: "rappel" }
                    );
                  }
                  // Marquer comme programmé aujourd'hui
                  await markNotificationsScheduled();
                } else {
                  console.log(
                    "notifications already scheduled or not needed today"
                  );
                }
              }
            );
          }
        });
      } else {
        Notifications.getAllScheduledNotificationsAsync().then(async (res) => {
          if (res.length > 0) {
            cancelScedules();
            console.log("canceled schedules");
          }
        });
      }
    }
  }, [user?.id]);

  return null;
}
