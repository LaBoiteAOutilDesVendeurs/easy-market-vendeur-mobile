import { CheckBoxProps } from "@rneui/base";
import { CheckBox } from "@rneui/themed";
import React from "react";
import {
  Image,
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { COLORS, DIMENSIONS } from "../constants/constants";
import { AppColors } from "../theme/theme";
import MyIcon from "./MyIcon";

export type PickerItem = {
  label: string;
  value: string | number;
  image?: number;
  icon?: {
    name: string;
    type: string;
    color: string;
    size: number;
  };
  noCheckbox?: boolean;
};
export type PickerProps = {
  placeholder?: string;
  selectedItem?: string | number | null;
  items: PickerItem[];
  onItemChange: (value: PickerItem["value"]) => any;
  error?: string | null;
};

interface PcikerModalProps extends PickerProps {
  visible: boolean;
  onHide: () => any;
  all?: boolean;
}
export function PickerModal({
  visible,
  onHide,
  placeholder,
  items,
  onItemChange,
  selectedItem,
  all = true,
}: PcikerModalProps) {
  const { length } = items;
  return (
    <Modal
      onRequestClose={onHide}
      animationType="slide"
      visible={visible}
      transparent
      presentationStyle="overFullScreen"
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,.4)",
          justifyContent: "flex-end",
        }}
      >
        <TouchableOpacity style={{ flex: 1 }} onPress={() => onHide()} />
        <View
          style={{
            maxHeight: DIMENSIONS.height * 0.8,
          }}
        >
          <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
            <View
              style={{
                backgroundColor: "#FFF",
                borderBottomLeftRadius: 10,
                borderBottomRightRadius: 10,
                paddingVertical: 20,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  paddingHorizontal: 15,
                  justifyContent: "space-between",
                }}
              >
                <View style={{ flex: 1, marginLeft: 5 }}>
                  {!!placeholder && (
                    <Text
                      style={{
                        fontSize: 16,
                        opacity: 0.6,
                        fontFamily: "Montserrat",
                      }}
                    >
                      {placeholder}
                    </Text>
                  )}
                </View>
                <MyIcon
                  name="close"
                  color={COLORS.red}
                  size={26}
                  onPress={onHide}
                />
              </View>
              <View
                style={{
                  height: 2,
                  backgroundColor: "#f5f6fd",
                  marginVertical: 10,
                }}
              />
              {items.length > (all ? 1 : 0) &&
                items.map((i, index) => {
                  const text = i.label || i.value;
                  const checked = i.value == selectedItem;
                  return (
                    <View key={i.value}>
                      <View style={{ paddingHorizontal: 10 }}>
                        {i.noCheckbox ? (
                          <TouchableOpacity
                            onPress={() => {
                              onHide();
                              setTimeout(() => onItemChange(i.value), 100);
                            }}
                          >
                            <View
                              style={{
                                flexDirection: "row",
                                alignItems: "center",
                                paddingVertical: 15,
                                paddingHorizontal: 10,
                              }}
                            >
                              {!!i.icon && (
                                <MyIcon
                                  {...i.icon}
                                  style={{ marginRight: 10 }}
                                />
                              )}
                              <Text
                                style={{
                                  fontFamily: "Montserrat",
                                  fontSize: 13,
                                  color: i.icon?.color || "#000",
                                }}
                              >
                                {text}
                              </Text>
                            </View>
                          </TouchableOpacity>
                        ) : (
                          <MyCheckbox
                            label={
                              <View
                                style={{
                                  flexDirection: "row",
                                  alignItems: "center",
                                  marginLeft: 5,
                                }}
                              >
                                {!!i.image && (
                                  <Image
                                    source={i.image}
                                    style={{
                                      width: 24,
                                      height: 24,
                                      borderRadius: 5,
                                    }}
                                    resizeMode="contain"
                                  />
                                )}
                                {!!i.icon && (
                                  <MyIcon
                                    {...i.icon}
                                    style={{ marginRight: 5 }}
                                  />
                                )}
                                <Text
                                  style={{
                                    textTransform: "uppercase",
                                    fontFamily: "Montserrat",
                                    marginLeft: 5,
                                    fontSize: 13,
                                  }}
                                >
                                  {text}
                                </Text>
                              </View>
                            }
                            checked={checked}
                            value={checked}
                            onChange={() => {
                              onHide();
                              setTimeout(() => onItemChange(i.value), 100);
                            }}
                          />
                        )}
                      </View>
                      {index !== length - 1 && (
                        <View
                          style={{
                            height: 1,
                            backgroundColor: "#f5f6fd",
                          }}
                        />
                      )}
                    </View>
                  );
                })}
              {items.length === (all ? 1 : 0) && (
                <View style={{ marginTop: 25 }}>
                  <Text style={{ textAlign: "center", fontFamily: "Montserrat" }}>
                    Pas d'options disponible
                  </Text>
                </View>
              )}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// NOUVEAU - Modal centré flottant comme les modals d'alerte
export function PickerModalCentered({
  visible,
  onHide,
  placeholder,
  items,
  onItemChange,
  selectedItem,
  all = true,
}: PcikerModalProps) {
  const { length } = items;
  return (
    <Modal
      onRequestClose={onHide}
      animationType="fade"
      visible={visible}
      transparent
      statusBarTranslucent={false}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          justifyContent: "center",
          alignItems: "center",
          padding: 20,
        }}
      >
        <View
          style={{
            backgroundColor: "white",
            borderRadius: 20,
            padding: 20,
            width: "90%",
            maxWidth: 500,
            maxHeight: "80%",
            elevation: 10,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
          }}
        >
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Header avec titre et bouton fermer */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 15,
              }}
            >
              <View style={{ flex: 1 }}>
                {!!placeholder && (
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: "bold",
                      fontFamily: "Montserrat",
                      color: "#333",
                    }}
                  >
                    {placeholder}
                  </Text>
                )}
              </View>
              <TouchableOpacity
                onPress={onHide}
                style={{
                  padding: 5,
                  borderRadius: 15,
                  backgroundColor: "#f5f5f5",
                }}
              >
                <MyIcon
                  name="close"
                  color="#666"
                  size={20}
                />
              </TouchableOpacity>
            </View>

            {/* Séparateur */}
            <View
              style={{
                height: 1,
                backgroundColor: "#f0f0f0",
                marginBottom: 15,
              }}
            />

            {/* Liste des options */}
            {items.length > (all ? 1 : 0) &&
              items.map((i, index) => {
                const text = i.label || i.value;
                const checked = i.value == selectedItem;
                return (
                  <View key={i.value}>
                    <View style={{ paddingHorizontal: 5 }}>
                      {i.noCheckbox ? (
                        <TouchableOpacity
                          onPress={() => {
                            onHide();
                            setTimeout(() => onItemChange(i.value), 100);
                          }}
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            paddingVertical: 15,
                            paddingHorizontal: 10,
                            borderRadius: 8,
                            backgroundColor: checked ? "rgba(247, 143, 6, 0.1)" : "transparent",
                          }}
                        >
                          {!!i.icon && (
                            <MyIcon
                              {...i.icon}
                              style={{ marginRight: 10 }}
                            />
                          )}
                          {!!i.image && (
                            <Image
                              source={i.image}
                              style={{
                                width: 24,
                                height: 24,
                                borderRadius: 5,
                                marginRight: 10,
                              }}
                              resizeMode="contain"
                            />
                          )}
                          <Text
                            style={{
                              fontFamily: "Montserrat",
                              fontSize: 16,
                              color: checked ? "#F78F06" : "#333",
                              fontWeight: checked ? "600" : "400",
                            }}
                          >
                            {text}
                          </Text>
                          {checked && (
                            <View style={{ marginLeft: "auto" }}>
                              <MyIcon
                                name="check"
                                type="feather"
                                color="#F78F06"
                                size={20}
                              />
                            </View>
                          )}
                        </TouchableOpacity>
                      ) : (
                        <MyCheckbox
                          label={
                            <View
                              style={{
                                flexDirection: "row",
                                alignItems: "center",
                                marginLeft: 5,
                              }}
                            >
                              {!!i.image && (
                                <Image
                                  source={i.image}
                                  style={{
                                    width: 24,
                                    height: 24,
                                    borderRadius: 5,
                                    marginRight: 10,
                                  }}
                                  resizeMode="contain"
                                />
                              )}
                              {!!i.icon && (
                                <MyIcon
                                  {...i.icon}
                                  style={{ marginRight: 10 }}
                                />
                              )}
                              <Text
                                style={{
                                  fontFamily: "Montserrat",
                                  marginLeft: 5,
                                  fontSize: 16,
                                  color: checked ? "#F78F06" : "#333",
                                  fontWeight: checked ? "600" : "400",
                                }}
                              >
                                {text}
                              </Text>
                            </View>
                          }
                          checked={checked}
                          value={checked}
                          onChange={() => {
                            onHide();
                            setTimeout(() => onItemChange(i.value), 100);
                          }}
                        />
                      )}
                    </View>
                    {index !== length - 1 && (
                      <View
                        style={{
                          height: 1,
                          backgroundColor: "#f0f0f0",
                          marginVertical: 5,
                        }}
                      />
                    )}
                  </View>
                );
              })}
            {items.length === (all ? 1 : 0) && (
              <View style={{ marginTop: 25, marginBottom: 15 }}>
                <Text style={{ 
                  textAlign: "center", 
                  fontFamily: "Montserrat",
                  fontSize: 16,
                  color: "#666",
                }}>
                  Pas d'options disponible
                </Text>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

interface MyCheckboxProps extends CheckBoxProps {
  value: boolean;
  label: any;
  onChange?: (value: boolean) => any;
  radio?: boolean;
  onLabelPress?: () => any;
}

export function MyCheckbox({
  value,
  label,
  onChange,
  checkedColor = AppColors.secondary,
  uncheckedColor,
  radio = false,
  onLabelPress,
}: MyCheckboxProps) {
  const icons = !radio
    ? {
        iconType: "material",
        checkedIcon: "check-box",
        uncheckedIcon: "check-box-outline-blank",
      }
    : { checkedIcon: "dot-circle-o", uncheckedIcon: "circle-o" };
  const onChange2 = () => {
    if (onChange) {
      onChange(!value);
    }
  };

  return (
    <CheckBox
      size={28}
      onIconPress={onChange2}
      onPress={onLabelPress ?? onChange2}
      wrapperStyle={{ marginVertical: 10 }}
      containerStyle={{
        backgroundColor: "transparent",
        borderWidth: 0,
        margin: 0,
        padding: 0,
        paddingStart: 0,
        marginStart: 0,
      }}
      title={label}
      titleProps={{
        style: { marginLeft: 10, width: "90%", fontFamily: "Montserrat" },
      }}
      uncheckedColor={uncheckedColor}
      checkedColor={checkedColor}
      {...icons}
      checked={value}
    />
  );
}
