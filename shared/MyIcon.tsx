import { IconType } from "@rneui/base";
import { Icon, IconProps } from "@rneui/themed";
import React from "react";

export type MyIconProps = Omit<IconProps, "onPress" | "type"> & {
  onPress?: () => any;
  type?: IconType;
};

function MyIcon(props: MyIconProps) {
  return <Icon {...props} />;
}

export default MyIcon;
