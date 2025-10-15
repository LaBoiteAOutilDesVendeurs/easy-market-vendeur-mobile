import { router, useSegments } from "expo-router";
import React from "react";
import { View } from "react-native";
import { FdbView } from "../components/Utils";
import { useAppDispatch, useAppSelector } from "../redux/root";
import { cancelPasswordReset } from "../redux/slices/password-reset.slice";
import { AppColors } from "../theme/theme";
import { HeaderProps } from "../types";
import { TouchableComponent } from "./Input";
import MyIcon from "./MyIcon";
import { BoldText } from "./Texts";

function Header({
  title,
  rightHeaderComponent,
  leftHeaderComponent,
  titleComponent,
  leftIconColor,
  titleStyle,
  containerStyle,
  leftIcon,
  onLeftIconPress,
}: HeaderProps) {
  return (
    <View
      style={{
        margin: 0,
        paddingHorizontal: 15,
        paddingVertical: 15,
        backgroundColor: "transparent",
        ...containerStyle,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View>
          {leftIcon &&
            (leftHeaderComponent || (
              <LeftHeaderIcon
                onPress={onLeftIconPress}
                color={leftIconColor || AppColors.primary}
              />
            ))}
        </View>
        {titleComponent ? (
          titleComponent
        ) : (
          <FdbView flex ai="center" jc="center" mx={10}>
            {!!title && (
              <BoldText
                semibold
                style={{
                  color: "#000",
                  fontSize: 13,
                  ...titleStyle,
                }}
              >
                {title}
              </BoldText>
            )}
          </FdbView>
        )}
        <View>{rightHeaderComponent}</View>
      </View>
    </View>
  );
}

export default Header;

type LeftIconProps = {
  color?: string;
  onPress?: () => void;
  size?: number;
};

export function LeftHeaderIcon({
  color = AppColors.primary,
  onPress,
  size = 24,
}: LeftIconProps) {
  const segments = useSegments();
  const dispatch = useAppDispatch();
  const passwordResetState = useAppSelector((s) => s?.passwordReset);
  const user = useAppSelector((s) => s?.user?.user);
  const isSubSeller = !!user?.proprietaire;
  
  // Masquer la flèche de retour pour les gérants dans l'écran des dépenses
  if (isSubSeller && segments.includes('depenses')) {
    return null;
  }
  
  return (
    <TouchableComponent
      style={{ padding: 5 }}
      onPress={() => {
        if (onPress) {
          onPress();
        } else {
          // Vérifier si on est dans l'écran des dépenses
          const isInDepenses = segments.includes('depenses');
          const isInForgetPassword = segments.includes('forget-password');
          const isInResetPassword = segments.includes('reset-password');
          
          if (isInDepenses) {
            // Si on est dans l'écran des dépenses, aller vers l'écran modules
            router.navigate("/(tabs)/(modules)");
          } else if (isInForgetPassword && passwordResetState.isResetting) {
            // Si on est dans l'écran "Mot de passe oublié" et qu'un reset est en cours,
            // annuler le processus et retourner à la connexion
            console.log("🔒 Annulation du processus de réinitialisation depuis forget-password");
            dispatch(cancelPasswordReset());
            setTimeout(() => {
              router.navigate("/(auth)/login");
            }, 100);
          } else if (isInResetPassword && passwordResetState.isResetting) {
            // Si on est dans l'écran de reset et qu'un reset est en cours,
            // annuler le processus et retourner à la connexion
            console.log("🔒 Annulation du processus de réinitialisation depuis reset-password");
            dispatch(cancelPasswordReset());
            setTimeout(() => {
              router.navigate("/(auth)/login");
            }, 100);
          } else if (router.canGoBack()) {
            // Sinon, utiliser la navigation normale
            router.back();
          } else {
            // Fallback vers l'écran principal
            router.navigate("/(tabs)/home");
          }
        }
      }}
    >
      <MyIcon name="left" type="antdesign" size={size} color={color} />
    </TouchableComponent>
  );
}
