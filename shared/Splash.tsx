import * as React from "react";

import { useTheme } from "@rneui/themed";
import { ActivityIndicator, View } from "react-native";

function Splash() {
  const { theme } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.colors.background,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <ActivityIndicator color={theme.colors.primary} size="small" />
    </View>
  );
}

export default Splash;
