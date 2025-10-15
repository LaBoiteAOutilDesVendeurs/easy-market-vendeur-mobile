import React from "react";
import { ColorValue, ViewStyle } from "react-native";
import { FdbView } from "../components/Utils";

function Separator({
  backgroundColor = "rgba(0, 0, 0, 0.1)",
  style,
  my,
  mx,
}: {
  backgroundColor?: ColorValue;
  style?: ViewStyle;
  my?: number;
  mx?: number;
}) {
  return (
    <FdbView my={my} mx={mx}>
      <FdbView
        style={{
          height: 0.6,
          backgroundColor,
          width: "100%",
          ...style,
        }}
      />
    </FdbView>
  );
}

export default Separator;
