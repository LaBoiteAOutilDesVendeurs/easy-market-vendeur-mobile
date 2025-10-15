import React, { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, View, ViewStyle } from "react-native";
import { useKeyboard } from "../components/Form";

type AvoidingProps = {
  children: ReactNode;
  behavior?: "padding" | "height" | "position";
  style?: ViewStyle;
};
function Avoiding({ children, behavior = "padding", style }: AvoidingProps) {
  // Amélioration pour Android : utiliser KeyboardAvoidingView avec behavior="height"
  if (Platform.OS === "android") {
    return (
      <KeyboardAvoidingView 
        style={{ flex: 1, ...style }} 
        behavior="height"
        keyboardVerticalOffset={0}
      >
        {children}
      </KeyboardAvoidingView>
    );
  }
  return (
    <AvoidingIos style={style} behavior={behavior}>
      {children}
    </AvoidingIos>
  );
}

export default Avoiding;

function AvoidingIos({ behavior, children, style }: AvoidingProps) {
  const [show] = useKeyboard();
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, ...style }}
      enabled={show}
      behavior={behavior}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
    >
      {children}
    </KeyboardAvoidingView>
  );
}
