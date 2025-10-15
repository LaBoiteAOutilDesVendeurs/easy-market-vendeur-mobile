import * as Contacts from "expo-contacts";
import * as ImagePicker from "expo-image-picker";
import { Alert, Linking } from "react-native";
export function openSettings(message: string) {
  Alert.alert("", message, [
    { text: "Fermer", style: "cancel" },
    {
      text: "OK",
      onPress: () => {
        Linking.openSettings();
      },
    },
  ]);
}

export async function getContactsPermissions() {
  const { granted } = await Contacts.getPermissionsAsync();
  if (!granted) {
    const { granted: g2 } = await Contacts.requestPermissionsAsync();
    if (!g2) {
      openSettings(
        "les autorisations des contacts ont été refusées, veuillez vérifier les paramètres de l'application"
      );
      return false;
    }
  }
  return true;
}

export async function getCameraPermissionAsync() {
  const { granted } = await ImagePicker.getCameraPermissionsAsync();
  if (!granted) {
    const { granted: g2 } = await ImagePicker.requestCameraPermissionsAsync();
    if (!g2) {
      openSettings(
        "les autorisations de camera ont été refusées, veuillez vérifier les paramètres de l'application"
      );
      return false;
    }
  }
  return true;
}

export async function getMediaPermissionAsync() {
  const { granted } = await ImagePicker.getMediaLibraryPermissionsAsync();
  if (!granted) {
    const { granted: g2 } =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!g2) {
      openSettings(
        "les autorisations de media ont été refusées, veuillez vérifier les paramètres de l'application"
      );
      return false;
    }
  }
  return true;
}
