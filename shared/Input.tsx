import { IconNode } from "@rneui/base";
import { InputProps, Input as ReactInput, useTheme } from "@rneui/themed";
import moment from "moment";
import React from "react";
import {
  Platform,
  TextInput,
  TextStyle,
  TouchableOpacity as TouchableOpacityRN,
  View,
} from "react-native";
import { TouchableOpacity } from "react-native-gesture-handler";
import { launchImageLibraryAsync } from "../shared/image-picker/ImagePicker";
import DateTimePicker2, { DateTimePicker2Props } from "./DateTimePicker";
import MyIcon, { MyIconProps } from "./MyIcon";
import { PickerItem, PickerModalCentered } from "./Picker";
import { NormalText } from "./Texts";
export { MyCheckbox } from "./Picker";

// Utilisation du TouchableOpacity natif pour éviter les conflits de gestes sur iOS dans les listes
export const TouchableComponent = TouchableOpacityRN;
export interface InputComponentProps extends InputProps {
  error?: string;
  editableBackgoundColor?: string;
  enableShowPassword?: boolean;
  label?: string | React.ReactElement;
  marginVertical?: number;
  placeholderTextColor?: string;
}
const Input = React.forwardRef(
  (props: InputComponentProps, ref: React.Ref<TextInput>) => {
    const {
      value,
      onChangeText,
      marginVertical = 5,
      label,
      error,
      secureTextEntry,
      inputStyle,
      inputContainerStyle,
      containerStyle,
      editable = true,
      editableBackgoundColor = "rgba(0, 0, 0, 0.22)",
      enableShowPassword,
      rightIcon,
      errorStyle,
      placeholder,
      placeholderTextColor,
      ...options
    } = props;
    const { theme } = useTheme();
    const [ste, setSte] = React.useState(secureTextEntry);
    const getRightIcon = React.useCallback(() => {
      if (rightIcon) return rightIcon;
      if (enableShowPassword) {
        if (ste) {
          return {
            name: "eye",
            type: "entypo",
            size: 20,
            color: theme.colors.primary,
            onPress: () => setSte(!ste),
          };
        }
        return {
          name: "eye-with-line",
          type: "entypo",
          size: 20,
          color: theme.colors.primary,
          onPress: () => setSte(!ste),
        };
      }
      return {};
    }, [ste, rightIcon]);
    return (
      <View style={{ marginVertical }}>
        <ReactInput
          inputStyle={[
            {
              fontWeight: "600",
              fontSize: 14,
              fontFamily: "Montserrat",
              color: "#000",
            },
            inputStyle,
          ]}
          ref={ref}
          containerStyle={[
            {
              paddingStart: 0,
              paddingEnd: 0,
              paddingBottom: 0,
              marginStart: 0,
              marginEnd: 0,
              marginTop: 0,
              marginBottom: 0,
              height: error ? undefined : 50,
            },
            containerStyle,
          ]}
          inputContainerStyle={[
            {
              paddingHorizontal: 20,
              backgroundColor: editable ? "#FFF" : editableBackgoundColor,
              borderRadius: 7,
              height: 50,
              borderWidth: 1,
              borderColor: "#FFF",
            },
            inputContainerStyle,
          ]}
          onChangeText={onChangeText}
          returnKeyType="done"
          leftIconContainerStyle={{ marginRight: 13 }}
          placeholder={typeof label === 'string' ? label : placeholder}
          errorStyle={[{ color: theme.colors.error }, errorStyle]}
          value={typeof value === "number" ? String(value) : value}
          errorMessage={error}
          rightIcon={getRightIcon()}
          placeholderTextColor={placeholderTextColor || "#CACACA"}
          secureTextEntry={ste}
          editable={editable}
          {...options}
        />
      </View>
    );
  }
);

export default Input;

export type InputFormProps = Partial<InputComponentProps> &
  Partial<Omit<DateTimePicker2Props, "date">> & {
    autoCompleteType?: string;
    icon?: IconNode | undefined;
    date?: boolean;
    format?: string;
    serverFormat?: string;
    inputFormat?: string;
    input?: boolean;
    placeholderTextColor?: string;
    inputStyle?: any;
    file?: boolean;
    document?: boolean;
    all?: boolean;
    allLabel?: string;
    rightIconInside?: boolean;
    onChange?: (value: any) => any;
    items?: PickerItem[];
    minHeight?: number;
    maxHeight?: number;
    borderColor?: string;
    labelAlign?: boolean;
    placeholder?: string;
    onPress?: () => any;
  };

export type PickerMultipleProps<T> = {
  placeholder?: string;
  value?: string | number;
  items: PickerItem[];
  onItemsChange: (values: T[]) => any;
  error?: string;
};

export function InputForm({
  icon,
  placeholder,
  value,
  date,
  input,
  placeholderTextColor,
  inputStyle,
  file,
  document,
  allLabel = "Aucun",
  label,
  onChange,
  all = true,
  inputFormat = "YYYY-MM-DD",
  serverFormat,
  format = "DD/MM/YYYY",
  error,
  items = [],
  minHeight = 50,
  onPress,
  maxHeight = 50,
  borderColor = "#fff",
  labelStyle,
  inputContainerStyle,
  labelAlign,
  rightIconInside,
  ...props
}: InputFormProps) {
  const { theme } = useTheme();
  const [visible, setVisible] = React.useState(false);
  const [momentDate, setMomentDate] = React.useState(moment().toDate());
  React.useEffect(() => {
    if (date) {
      let d = moment(value || undefined);
      if (!d.isValid()) {
        d = moment(value, inputFormat);
      }
      setMomentDate(d.toDate());
    }
  }, [value]);

  if (input) {
    return (
      <View>
        {!!label && (
          typeof label === 'string' ? (
            <NormalText mt={5}>{label}</NormalText>
          ) : (
            <View style={{ marginTop: 5 }}>{label}</View>
          )
        )}
        <Input
          value={value}
          placeholder={placeholder}
          placeholderTextColor={placeholderTextColor || "#A9A9A9"}
          inputStyle={inputStyle || { fontSize: 14, fontWeight: "500", fontFamily: "Montserrat" }}
          onChangeText={onChange}
          error={error}
          inputContainerStyle={[
            {
              borderRadius: 7,
              // borderWidth: 1,
              // borderColor: "rgba(0, 0, 0, 0.22)",
              minHeight,
              maxHeight,
            },
            inputContainerStyle,
          ]}
          {...props}
        />
      </View>
    );
  }
  const selected = items.find((i) => i.value == value);
  let displayValue = value;
  if (selected?.label) {
    displayValue = selected?.label;
  } else if (date) {
    if (value) {
      displayValue = moment(momentDate).format(format);
    } else {
      displayValue = "";
    }
  }
  let iconRight: MyIconProps = {
    name: "keyboard-arrow-down",
    type: "metrial",
    size: 24,
    color: theme.colors.primary,
  };
  if (file || icon) {
    iconRight = {
      name: "upload",
      type: "antdesign",
      size: 24,
      color: theme.colors.primary,
    };
  }
  if (date) {
    iconRight = {
      name: "date-range",
      type: "material",
      size: 24,
      color: theme.colors.primary,
    };
  }

  return (
    // @ts-ignore
    <View>
      {!!label && <NormalText mt={5}>{label}</NormalText>}
      {!date && (
        <PickerModalCentered
          onItemChange={(value) => {
            if (onChange) {
              onChange(value);
            }
          }}
          visible={visible}
          onHide={() => setVisible(false)}
          selectedItem={value}
          all={all}
          items={all ? [{ label: allLabel, value: "" }, ...items] : items}
          placeholder={placeholder}
        />
      )}

      {date && (
        <DateTimePicker2
          onHide={() => setVisible(false)}
          date={momentDate}
          isVisible={visible}
          onChange={(date: any) => {
            console.log("picked date", date);
            setVisible(false);
            setMomentDate(date);
            if (onChange) {
              onChange(moment(date).format(serverFormat ?? inputFormat));
            }
          }}
          {...props}
        />
      )}

      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <View style={{ flex: 1 }}>
          <TouchableComponent
            disabled={props.editable === false}
            onPress={() => {
              if (onPress) {
                onPress();
              } else if (file) {
                launchImageLibraryAsync().then((res) => {
                  if (res?.assets && res.assets[0]) {
                    if (onChange) {
                      // @ts-ignore
                      onChange(res.assets[0].uri);
                    }
                  }
                });
              } else {
                setVisible(true);
              }
            }}
          >
            <Input
              value={displayValue}
              placeholder={placeholder}
              placeholderTextColor={placeholderTextColor}
              inputStyle={inputStyle}
              onChange={onChange}
              error={error}
              editable={false}
              focusable={false}
              disabled
              inputContainerStyle={[
                {
                  borderRadius: 7,
                  borderWidth: 1,
                  borderColor: "rgba(0, 0, 0, 0.22)",
                  minHeight,
                  maxHeight,
                },
                inputContainerStyle,
              ]}
              editableBackgoundColor="#FFF"
              {...props}
              rightIcon={
                props.rightIcon && typeof props.rightIcon === 'object' && 'onPress' in props.rightIcon
                  ? {
                      ...props.rightIcon,
                      onPress: undefined, // Désactiver l'onPress dans l'Input
                    }
                  : rightIconInside === false
                  ? iconRight
                  : props.rightIcon || iconRight
              }
            />
          </TouchableComponent>
        </View>
        {/* Gestion des icônes à droite */}
        {rightIconInside === false && props.rightIcon && typeof props.rightIcon === 'object' && !('onPress' in props.rightIcon) && (
          <View style={{ marginLeft: 10 }}>
            <MyIcon {...(props.rightIcon as MyIconProps)} />
          </View>
        )}
        {/* Bouton de suppression personnalisé */}
        {props.rightIcon && typeof props.rightIcon === 'object' && 'onPress' in props.rightIcon && (
          <TouchableComponent
            onPress={(props.rightIcon as MyIconProps).onPress}
            style={{ marginLeft: 10 }}
          >
            <MyIcon {...(props.rightIcon as MyIconProps)} />
          </TouchableComponent>
        )}
      </View>
    </View>
  );
}

export function FormError({
  error,
  style,
}: {
  style?: TextStyle;
  error: string;
}) {
  return (
    <View style={{ marginBottom: 10 }}>
      <NormalText style={{ color: "#DD3300", ...style }}>{error}</NormalText>
    </View>
  );
}