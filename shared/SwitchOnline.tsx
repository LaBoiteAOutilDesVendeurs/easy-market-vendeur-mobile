import { Switch } from "@rneui/themed";
import React from "react";
import { FdbView } from "../components/Utils";
import { AppColors } from "../theme/theme";
import { BoldText } from "./Texts";

interface SwitchOnlineProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
}

const SwitchOnline = ({ value, onValueChange }: SwitchOnlineProps) => {
  return (
    <FdbView flex row ai="center" jc="space-between">
      <BoldText>Mettre en avant sur le site</BoldText>
      <Switch
        color={AppColors.primary}
        onValueChange={(value) => onValueChange(value)}
        value={value}
      />
    </FdbView>
  );
};

export default SwitchOnline;
