import React from "react";
import { View } from "react-native";
import { AppColors } from "../theme/theme";
import MyIcon from "./MyIcon";
type StarRatingProps = {
  rating: number;
  onChange?: (rating: number) => void;
  starSize: number;
  disabled?: boolean;
};
function StarRating({
  rating: value,
  onChange,
  starSize: size,
  disabled,
}: StarRatingProps) {
  const [starts] = React.useState(new Array(5).fill(0));
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      {starts.map((_, index) => (
        <MyIcon
          key={index}
          name={index + 1 > value ? "staro" : "star"}
          containerStyle={{ marginHorizontal: size * 0.15 }}
          color={index + 1 <= value ? AppColors.primary : "#CCC"}
          type="antdesign"
          size={size}
          onPress={
            disabled
              ? Montserrat
              : () => {
                  if (onChange) onChange(index + 1);
                }
          }
        />
      ))}
    </View>
  );
}
type StarsProps = {
  stars: number;
  starSize?: number;
};
const Stars = ({ stars, starSize = 18 }: StarsProps) => {
  return <StarRating disabled rating={stars} starSize={starSize} />;
};

export default Stars;
