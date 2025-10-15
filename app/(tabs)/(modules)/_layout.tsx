import { Stack } from "expo-router";
import * as React from "react";
// import { useUser } from "../../../redux/root";

export default function ModulesLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: "Modules",
        }}
      />
      <Stack.Screen
        name="depenses"
        options={{
          title: "dépenses",
        }}
      />
      <Stack.Screen
        name="add-depense"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="detail-depense"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="update-depense"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
}
