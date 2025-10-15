import { Stack } from "expo-router";
import * as React from "react";

export default function ProfileLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="notifications" />
      <Stack.Screen name="profile" />
      <Stack.Screen name="update-profile" />
      <Stack.Screen name="update-password" />
      <Stack.Screen name="signature" />
    </Stack>
  );
}
