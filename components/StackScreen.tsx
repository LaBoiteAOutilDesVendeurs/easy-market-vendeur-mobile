import { Stack } from "expo-router";
import * as React from "react";
import { useMemo } from "react";
import { View } from "react-native";
import Header, { LeftHeaderIcon } from "../shared/header";
import { AppColors } from "../theme/theme";
import { HeaderProps } from "../types";

export const DefaultStackOptions = {
  headerShown: true,
  headerStyle: { backgroundColor: AppColors.background, paddingTop: 0 },
  headerTintColor: "#000",
  borderBottomWidth: 0,
  headerLeft: () => <LeftHeaderIcon color="#000" />,
};

const StackScreen = React.memo((
  props: Partial<HeaderProps> & { rightButtons?: React.ReactNode }
) => {
  const hasTitle = props.title !== undefined;
  
  // Optimisation : Mémoriser les options pour éviter les re-renders
  const options = useMemo(() => {
    if (hasTitle) {
      return {
        headerShown: true,
        header: () => (
          <Header
            leftIconColor="#000"
            leftIcon
            {...props}
            rightHeaderComponent={
              props.rightButtons ? (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "flex-end",
                  }}
                >
                  {props.rightButtons}
                </View>
              ) : undefined
            }
          />
        ),
        gestureEnabled: false,
      };
    }
    return { headerShown: false, gestureEnabled: false };
  }, [hasTitle, props]);

  return (
    <Stack.Screen options={options} />
  );
});

export default StackScreen;
