import React from "react";
import { Modal, ScrollView, View } from "react-native";
import { FdbView } from "../components/Utils";
import { COLORS, DIMENSIONS } from "../constants/constants";
import { Variation } from "../types";
import { useHasAccess } from "../utils/hooks";
import MyIcon from "./MyIcon";
import { MyCheckbox } from "./Picker";
import { BoldText, NormalText } from "./Texts";

type PickerProps = {
  selectedItem?: string | number;
  items: Variation[];
  onItemChange: (value: string | number) => any;
};

interface PcikerModalProps extends PickerProps {
  visible: boolean;
  onHide: () => any;
}
export function ChoiceSizeModal({
  visible,
  onHide,
  items,
  onItemChange,
  selectedItem,
}: PcikerModalProps) {
  const { stock_management } = useHasAccess();
  const { length } = items;
  return (
    <Modal
      onRequestClose={onHide}
      animationType="slide"
      visible={visible}
      transparent
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,.4)",
          justifyContent: "flex-end",
        }}
      >
        <View
          style={{
            maxHeight: DIMENSIONS.height * 0.8,
          }}
        >
          <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
            <View
              style={{
                backgroundColor: "#FFF",
                borderTopLeftRadius: 10,
                borderTopRightRadius: 10,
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
                  <BoldText
                    light
                    style={{
                      fontSize: 14,
                    }}
                  >
                    Choisir la taille
                  </BoldText>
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
              {items.map((i, index) => {
                const checked = i.id == selectedItem;
                return (
                  <FdbView key={index}>
                    <FdbView px={10}>
                      <MyCheckbox
                        label={
                          <FdbView flex ml={15}>
                            <FdbView row ai="center" jc="space-between">
                              <FdbView row ai="center">
                                <FdbView
                                  style={{ width: 40, height: 20 }}
                                  bg={i.couleur}
                                  mr={5}
                                />
                                <BoldText fz={16}>{i.taille}</BoldText>
                              </FdbView>
                              {stock_management && (
                                <NormalText>Stock: {i.quantite}</NormalText>
                              )}
                            </FdbView>
                          </FdbView>
                        }
                        checked={checked}
                        value={checked}
                        onChange={() => {
                          onItemChange(i.id);
                          onHide();
                        }}
                      />
                    </FdbView>

                    {index !== length - 1 && (
                      <View
                        style={{
                          height: 1,
                          backgroundColor: "#f5f6fd",
                        }}
                      />
                    )}
                  </FdbView>
                );
              })}
              {items.length === 0 && (
                <View style={{ marginTop: 25 }}>
                  <NormalText style={{ textAlign: "center" }}>
                    Pas d'options taille disponible
                  </NormalText>
                </View>
              )}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
