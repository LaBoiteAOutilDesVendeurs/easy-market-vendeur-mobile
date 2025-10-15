import React from "react";
import { ActivityIndicator, Modal, View } from "react-native";
import { COLORS, DIMENSIONS } from "../constants/constants";
import { BoldText } from "./Texts";

const { width } = DIMENSIONS;

export function LoaderComponent() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#FFF",
      }}
    >
      <ActivityIndicator color={COLORS.app1} size="large" />
    </View>
  );
}

function Loader({
  visible,
  title = "Chargement...",
  backgroundOpacity = 0.2,
  animationType = "slide",
}: {
  animationType?: "slide" | "fade" | "none";
  visible: boolean;
  title?: string;
  backgroundOpacity?: number;
}) {
  return (
    <Modal
      animationType={animationType}
      transparent
      visible={visible === true}
      onRequestClose={() => null}
    >
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor:
            backgroundOpacity === 1
              ? "#FFF"
              : `rgba(0,0,0,${backgroundOpacity})`,
        }}
      >
        <View
          style={[
            {
              backgroundColor: "#FFF",
              width: width * 0.8,
              height: 140,
              justifyContent: "center",
              borderRadius: 10,
              alignItems: "center",
            },
          ]}
        >
          <ActivityIndicator color={COLORS.app1} size="large" />
          <BoldText
            style={{
              fontSize: 12,
              color: COLORS.lightText,
              marginVertical: 20,
            }}
          >
            {title}
          </BoldText>
        </View>
      </View>
    </Modal>
  );
}

export default Loader;
