import { Icon } from "@rneui/themed";
import moment, { Moment } from "moment";
import React, { useState } from "react";
import { Dimensions, Modal, Text, TouchableOpacity, View } from "react-native";

function range(start: number, end: number) {
  const array = [];
  for (let i = start; i < end; i++) {
    array.push(i);
  }
  return array;
}

const DIMENSIONS = Dimensions.get("screen");
function reset(date?: any): moment.Moment {
  return moment(date).seconds(0).hours(0).minutes(0).milliseconds(0);
}

type DateRangePickerProps = {
  min?: moment.Moment;
  max?: moment.Moment;
  onHide: () => void;
  visible: boolean;
  onChange: (min?: moment.Moment, max?: moment.Moment) => void;
  primaryColor?: string;
  secondaryColor?: string;
};
const DateRangePicker = ({
  onHide,
  visible,
  onChange,
  min,
  max,
  primaryColor = "#34495e",
  secondaryColor = "#8e44ad",
}: DateRangePickerProps) => {
  const [minDateValue, setMinDateValue] = useState<moment.Moment>();
  const [maxDateValue, setMaxDateValue] = useState<moment.Moment>();

  const [activeDate, setActiveDate] = React.useState(
    reset(min?.toDate()?.getTime()).set("date", 1)
  );
  React.useEffect(() => {
    if (visible) {
      if (min) {
        setMinDateValue(moment(min.toDate().getTime()));
      }
      if (max) {
        setMaxDateValue(moment(max.toDate().getTime()));
      }
    } else {
      setMinDateValue(undefined);
      setMaxDateValue(undefined);
    }
  }, [min?.format("L"), max?.format("L"), visible]);
  const addDate = React.useCallback(
    (amount: number) => {
      setActiveDate(
        reset(activeDate).set("date", 1).add(amount, "month").set("date", 1)
      );
    },
    [activeDate]
  );

  return (
    <Modal transparent visible={visible} onRequestClose={onHide}>
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,.3)",
          justifyContent: "flex-end",
        }}
      >
        <View style={{ width: DIMENSIONS.width, backgroundColor: "#FFF" }}>
          <Header
            primaryColor={primaryColor}
            activeDate={reset(activeDate)}
            addDate={addDate}
          />
          <View style={{ alignItems: "center" }}>
            <Days primaryColor={primaryColor} activeDate={reset(activeDate)} />
            <DaysNumber
              primaryColor={primaryColor}
              secondaryColor={secondaryColor}
              {...(minDateValue ? { minDate: minDateValue.toDate() } : {})}
              onPress={(date) => {
                if (!minDateValue) {
                  setMinDateValue(date);
                } else {
                  if (date.format("L") === minDateValue.format("L")) {
                    setMinDateValue(undefined);
                    setMaxDateValue(undefined);
                  } else {
                    setMaxDateValue(date);
                  }
                }
              }}
              min={minDateValue}
              max={maxDateValue}
              days={activeDate.daysInMonth() + 1}
              weekday={activeDate.weekday()}
              activeDate={reset(activeDate)}
            />
          </View>
          <Buttons
            onCancel={() => {
              if (minDateValue) {
                setMinDateValue(undefined);
                setMaxDateValue(undefined);
              } else {
                onHide();
              }
            }}
            primaryColor={primaryColor}
            onConfirm={() => {
              if (minDateValue) {
                onChange(minDateValue, maxDateValue || minDateValue);
              } else {
                onChange(undefined, undefined);
              }
              onHide();
            }}
          />
        </View>
      </View>
    </Modal>
  );
};

export default DateRangePicker;
const { width, height } = DIMENSIONS;

const ITEM_W = (width - 20) / 7;

const ITEM_H = height * 0.07;

type DaysProps = {
  activeDate: Moment;
  primaryColor: string;
};
function Days({ activeDate, primaryColor }: DaysProps) {
  const days = range(0, 7);
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 10,
        width: ITEM_W * 7,
        marginHorizontal: 10,
      }}
    >
      {days.map((d) => (
        <View
          key={d}
          style={{
            width: ITEM_W - 5,
            alignItems: "center",
            marginHorizontal: 2,
            justifyContent: "center",
          }}
        >
          <Text
            style={{
              textTransform: "uppercase",
              color: primaryColor,
              fontWeight: "bold",
            }}
            key={d}
          >
            {activeDate.weekday(d).format("ddd")}
          </Text>
        </View>
      ))}
    </View>
  );
}

type DaysNumberProps = {
  activeDate: Moment;
  weekday: number;
  onPress: (date: Moment) => void;
  min?: Moment;
  max?: Moment;
  primaryColor: string;
  secondaryColor: string;
  minDate?: Date;
  maxDate?: Date;
  days: number;
};
function DaysNumber({
  activeDate,
  weekday,
  onPress,
  min,
  max,
  days,
  minDate,
  maxDate,
  primaryColor,
  secondaryColor,
}: DaysNumberProps) {
  const items = range(1, days);
  const dec = range(0, weekday);
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        flexWrap: "wrap",
        width: ITEM_W * 7,
        paddingVertical: 10,
        marginHorizontal: 10,
      }}
    >
      {dec.map((d: number) => (
        <View
          key={d}
          style={{
            width: ITEM_W - 5,
            marginHorizontal: 2,
            marginVertical: 2,
            height: ITEM_H,
          }}
        ></View>
      ))}
      {items.map((d: number) => {
        const date = reset(activeDate).set("date", d);
        let selected = false;
        if (min && max) {
          selected = date >= min && date <= max;
        } else if (min && !max) {
          selected = date.format("L") === min.format("L");
        }
        let disabled = false;
        if (minDate) {
          disabled = reset(minDate) > date;
        }
        if (maxDate && !disabled) {
          disabled = reset(maxDate) < date;
        }

        return (
          <TouchableOpacity
            key={d}
            onPress={() => {
              if (!disabled) {
                onPress(date);
              }
            }}
          >
            <View
              style={{
                width: ITEM_W - 5,
                marginHorizontal: 2,
                marginVertical: 2,
                height: ITEM_H,
                borderRadius: ITEM_H * 0.1,
                opacity: disabled ? 0.3 : 1,
                backgroundColor: selected ? primaryColor : secondaryColor,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "bold",
                  color: "#FFF",
                }}
              >
                {d}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

type ButtonsProps = {
  onCancel: () => void;
  onConfirm: () => void;
  primaryColor: string;
};
function Buttons({ onCancel, onConfirm, primaryColor }: ButtonsProps) {
  return (
    <View
      style={{
        marginTop: "auto",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-around",
        paddingHorizontal: 5,
        paddingBottom: 5,
      }}
    >
      <Icon
        name="close"
        size={30}
        onPress={onCancel}
        color="#FFF"
        style={{ opacity: 0.5 }}
        containerStyle={{
          alignItems: "center",
          justifyContent: "center",
          width: 60,
          height: 60,
          backgroundColor: "#F00",
          borderRadius: 60,
        }}
      />
      <Icon
        style={{ opacity: 0.5 }}
        name="check"
        size={30}
        color="#FFF"
        onPress={onConfirm}
        containerStyle={{
          alignItems: "center",
          justifyContent: "center",
          width: 60,
          height: 60,
          backgroundColor: primaryColor,
          borderRadius: 60,
        }}
      />
    </View>
  );
}

function Header({
  activeDate,
  addDate,
  primaryColor,
}: {
  activeDate: moment.Moment;
  addDate: Function;
  primaryColor: string;
}) {
  return (
    <View style={{ marginBottom: 15 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          padding: 20,
          justifyContent: "space-between",
        }}
      >
        <Icon
          onPress={() => addDate(-1)}
          name="left"
          type="antdesign"
          color={primaryColor}
        />
        <Text
          style={{
            color: primaryColor,
            fontWeight: "bold",
            fontSize: 16,
            textTransform: "uppercase",
          }}
        >
          {activeDate.format("MMMM YYYY")}
        </Text>
        <Icon
          onPress={() => addDate(1)}
          name="right"
          type="antdesign"
          color={primaryColor}
        />
      </View>
      <Separator primaryColor={primaryColor} />
    </View>
  );
}

function Separator({ primaryColor }: { primaryColor: string }) {
  return (
    <View
      style={{ width: "100%", height: 0.7, backgroundColor: primaryColor }}
    />
  );
}