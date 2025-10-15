import moment from "moment";
import React, { useEffect, useState } from "react";
import { Modal, Platform, TouchableOpacity } from "react-native";
import DateTimePickerModal, {
  ReactNativeModalDateTimePickerProps,
} from "react-native-modal-datetime-picker";
import { FdbView } from "../components/Utils";
import { useColorScheme } from "../utils/appearance";

import WebDateTimePicker from "react-native-ui-datepicker";
import { DIMENSIONS } from "../constants/constants";

type DatePickerProps = {
  isDarkModeEnabled?: boolean;
  onHide: () => any;
  onChange: (date: Date) => any;
};

export type DateTimePicker2Props = DatePickerProps &
  Omit<ReactNativeModalDateTimePickerProps, "onCancel" | "onConfirm">;

export default function ({
  date: value,
  onHide,
  onChange,
  mode,
  ...rest
}: DateTimePicker2Props) {
  const colorScheme = useColorScheme();
  const [date, setDate] = useState(value ? moment(value).toDate() : new Date());
  useEffect(() => {
    setDate(value ? moment(value).toDate() : new Date());
  }, [value]);

  if (Platform.OS === "web") {
    return (
      <Modal
        visible={rest.isVisible}
        transparent
        onRequestClose={() => onHide()}
      >
        <TouchableOpacity
          onPress={() => onHide()}
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(0,0,0,.35)",
          }}
        >
          <FdbView
            style={{
              width: DIMENSIONS.width * 0.5,
              height: DIMENSIONS.height * 0.6,
              backgroundColor: "#FFF",
            }}
          >
            <WebDateTimePicker
              mode="single"
              date={date}
              locale="fr"
              timePicker={mode === "time"}
              onChange={(params) => {
                const { date } = params;
                if (date) {
                  if (typeof date === "string" || typeof date === "number") {
                    onChange(moment(date).toDate());
                  } else if ("toDate" in date) {
                    onChange(date.toDate());
                  } else {
                    onChange(moment(date).toDate());
                  }
                }
                onHide();
              }}
            />
          </FdbView>
        </TouchableOpacity>
      </Modal>
    );
  }

  return (
    <DateTimePickerModal
      mode={mode ?? "date"}
      confirmTextIOS="Confirmer"
      date={date}
      is24Hour
      locale="fr_FR"
      cancelTextIOS="Annuler"
      isDarkModeEnabled={colorScheme !== "light"}
      display={"spinner"}
      onCancel={onHide}
      onConfirm={(date: Date) => {
        if (date) {
          onChange(date);
        }
        onHide();
      }}
      {...rest}
    />
  );
}