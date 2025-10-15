import { Image } from "@rneui/themed";
import React from "react";
import { View } from "react-native";
import { AppColors } from "../theme/theme";
import { TouchableComponent } from "./Input";

const elements = [1, 2, 3, 4, 5];
type RatingsProps = {
  value: number;
  onChange?: (value: number) => any;
  size?: number;
  color?: string;
  spacing?: number;
};
function Ratings({
  value = 1,
  spacing = 5,
  onChange,
  size = 24,
  color = AppColors.primary,
}: RatingsProps) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      {elements.map((element) => {
        const full = element <= value;
        let right = full ? 0 : size;

        return (
          <TouchableComponent
            key={element}
            disabled={!onChange}
            onPress={() => {
              if (onChange) {
                onChange(element);
              }
            }}
          >
            <View
              style={{
                width: size,
                height: size,
                overflow: "hidden",
                marginRight: spacing,
              }}
            >
              <Image
                key={element}
                source={require("../assets/icons/star.png")}
                style={{ width: size, height: size }}
                resizeMode="contain"
              />
              <View
                style={{
                  position: "absolute",
                  top: 0,
                  right: right,
                }}
              >
                <Image
                  source={require("../assets/icons/star.png")}
                  style={{ width: size, height: size, tintColor: color }}
                  resizeMode="contain"
                />
              </View>
            </View>
          </TouchableComponent>
        );
      })}
    </View>
  );
}

export default Ratings;
