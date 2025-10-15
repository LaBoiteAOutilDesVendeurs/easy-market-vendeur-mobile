import { Image, SpeedDial, useTheme } from "@rneui/themed";
import { router } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { TouchableOpacity, View } from "react-native";
import { useAppDispatch, useAppSelector, useUser } from "../redux/root";
import { onLogout } from "../redux/slices/user.slice";
import MyIcon, { MyIconProps } from "../shared/MyIcon";
import { PickerModalCentered } from "../shared/Picker";
import { BoldText } from "../shared/Texts";
import { SellerItem } from "../types";
import { useDeleteToken } from "../utils/api/user.api";
import { FdbView } from "./Utils";

export type FloatingButtonActionItem = {
  image: MyIconProps | number;
  onPress: () => void;
  title: string;
};

type FloatingButtonProps = {
  actions: FloatingButtonActionItem[];
};

export function FloatingButtonAction({ actions }: FloatingButtonProps) {
  const { theme } = useTheme();
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <SpeedDial
        isOpen={open}
        icon={{
          name: "add",
          color: "#FFF",
        }}
        openIcon={{
          name: "close",
          type: "antdesign",
          color: "#F00",
        }}
        buttonStyle={{
          backgroundColor: theme.colors.primary,
          width: 60,
          height: 60,
          borderRadius: 60,
          elevation: 2,
          borderWidth: 1,
          borderColor: theme.colors.primary,
        }}
        onOpen={() => setOpen(!open)}
        onClose={() => setOpen(!open)}
      >
        {actions.map((m) => {
          const onPress = () => {
            setOpen(false);
            m.onPress();
          };
          return (
            <SpeedDial.Action
              key={m.title}
              title={
                <TouchableOpacity
                  onPress={() => {
                    m.onPress();
                  }}
                  style={{
                    backgroundColor: theme.colors.primary,
                    paddingVertical: 5,
                    paddingHorizontal: 5,
                  }}
                >
                  <BoldText style={{ color: "#FFF" }}>{m.title}</BoldText>
                </TouchableOpacity>
              }
              titleStyle={{ backgroundColor: theme.colors.primary }}
              TouchableComponent={TouchableOpacity}
              ViewComponent={View}
              titleProps={{ onPress: onPress }}
              buttonStyle={{
                backgroundColor: theme.colors.primary,
                alignItems: "center",
                justifyContent: "center",
                width: 65,
                height: 65,
                borderWidth: 0,
                borderRadius: 65,
              }}
              icon={
                typeof m.image === "number" ? (
                  <Image
                    source={m.image}
                    style={{
                      width: 35,
                      borderRadius: 35,
                      height: 35,
                    }}
                  />
                ) : (
                  m.image
                )
              }
              onPress={() => {
                onPress();
              }}
            />
          );
        })}
      </SpeedDial>
    </>
  );
}

export function SellerPicker({ title }: { title?: string }) {
  const user = useUser();
  const [visible, setVisible] = useState(false);
  const sellers = useOtherSellers();
  const onDelete = useDeleteToken();
  const dispatch = useAppDispatch();
  const logout = useCallback(
    (seller: SellerItem) => {
      if (user) {
        router.replace(`/(auth)/login?email=${seller.email}`);
        onDelete(user?.slug);
        dispatch(onLogout());
      } else {
        router.setParams({ email: seller.email });
      }
    },
    [user]
  );
  const disabled = sellers.length <= 0;
  return (
    <>
      <PickerModalCentered
        all={false}
        items={sellers.map((c) => ({
          // ANCIEN CODE : label: c.user?.nom_de_la_boutique || `${c.user.prenom} ${c.user.nom}`,
          label: `${c.user?.nom_de_la_boutique} - ${c.user?.prenom} ${c.user?.nom}`,
          value: c.user.email,
        }))}
        placeholder="Choisir un vendeur"
        visible={visible}
        onHide={() => setVisible(false)}
        onItemChange={(value) => {
          const finded = sellers.find((s) => s.user.email === value);
          if (finded) {
            logout(finded);
          }
        }}
      />
      <FdbView flex style={{ alignItems: "center", justifyContent: "center" }}>
        <TouchableOpacity disabled={disabled} onPress={() => setVisible(true)}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Icône de modification du profil */}
            {/* <TouchableOpacity 
              onPress={() => router.navigate("/update-profile")}
              style={{ 
                marginRight: 8,
                cursor: "pointer" as any
              }}
            >
              <Image
                source={require("../assets/icons/edit.png")}
                style={{ 
                  width: 18, 
                  height: 18,
                  tintColor: "#E58924"
                }}
                resizeMode="contain"
              />
            </TouchableOpacity> */}
            
            <BoldText style={{ fontSize: 16 }}>
              {disabled && !!title ? title : `${user?.nom_de_la_boutique}`}
            </BoldText>
            {!disabled && (
              <MyIcon
                name="down"
                type="antdesign"
                containerStyle={{ marginLeft: 5 }}
              />
            )}
          </View>
        </TouchableOpacity>
      </FdbView>
    </>
  );
}

export function useOtherSellers() {
  const [data, setData] = useState<SellerItem[]>([]);
  const user = useUser();
  const sellers = useAppSelector((s) => s.sellers);
  useEffect(() => {
    setData(sellers.filter((s) => s.user.email !== user?.email));
  }, [sellers, user]);

  return data;
}
