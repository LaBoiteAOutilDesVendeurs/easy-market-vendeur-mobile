import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
// import { Badge } from "@rneui/themed";
import { router, usePathname, useSegments } from "expo-router";
import React, { useEffect, useState } from "react";
import { Platform, TouchableOpacity, View } from "react-native";
// import { FdbView } from "../components/Utils";
import { useUser } from "../redux/root";
import { NormalText } from "../shared/Texts";
import { useThemeColors } from "../theme/theme";


export default function TabBar({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) {
  const [show, setShow] = useState(true);
  const segments = useSegments();
  const routes = [...state.routes];
  const user = useUser();
  const isSubSeller = !!user?.proprietaire;
  const colors = useThemeColors();
  const isWeb = Platform.OS === "web";
  const pathname = usePathname();

  // Vérifier si le tabbar doit être masqué sur certaines pages
  const shouldHideTabBar =
    pathname.includes("/detail-order") ||
    pathname.includes("/update-order") ||
    pathname.includes("/add-order") ||
    pathname.includes("/detail-product") ||
    pathname.includes("/update-product") ||
    pathname.includes("/add-product") ||
    pathname.includes("/detail-depense") ||
    pathname.includes("/add-depense") ||
    pathname.includes("/update-depense");

  useEffect(() => {
    setShow(true);
  }, [segments]);

  // Masquer le TabBar si nécessaire
  if (!show || shouldHideTabBar) return null;

  // Filtrer les routes visibles pour éviter les onglets vides (surtout sur le web)
  const allowedForOwner = new Set(["home", "(orders)", "(products)", "(modules)"]);
  const allowedForSubSeller = new Set(["home", "(orders)", "(modules)"]);
  const visibleRoutes = routes.filter((route) => {
    const { options } = descriptors[route.key] || {};
    const hasTitle = !!options?.title;
    if (isSubSeller) return allowedForSubSeller.has(route.name) && hasTitle;
    return allowedForOwner.has(route.name) && hasTitle;
  });

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: isSubSeller && !isWeb ? "space-around" : "center",
        borderTopWidth: 1,
        borderTopColor: "#EEE",
        height: 60,
        backgroundColor: "#FFF",
        maxWidth: isWeb ? "100%" : 1200,
        width: "100%",
        // marginHorizontal: 'auto',
        // paddingHorizontal: isWeb ? 40 : 20,
        gap: isWeb ? 150 : 20,
      }}
    >
      {visibleRoutes.map((route) => {
        const { options } = descriptors[route.key];
        const isFocused = state.routes[state.index]?.key === route.key;

        // Masquer les onglets non nécessaires pour les sous-vendeurs
        // (La filtration des routes non autorisées est déjà appliquée dans visibleRoutes)

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            if (isSubSeller && route.name === "(modules)") {
              // Rediriger directement vers la page des dépenses pour les sous-vendeurs
              router.push("/(tabs)/(modules)/depenses");
            } else {
              navigation.navigate(route.name);
            }
          }
        };

        return (
          <View
            style={{
              alignItems: "center",
              justifyContent: "center",
              paddingVertical: 10,
              minWidth: isWeb ? 96 : 80,
              gap: isWeb ? 24 : 20,
            }}
            key={route.key}
          >
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={options.tabBarAccessibilityLabel}
              onPress={onPress}
              style={{
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {options.tabBarIcon?.({
                focused: isFocused,
                color: "",
                size: 0,
              })}
              <NormalText
                fz={10}
                style={{
                  color: isFocused ? colors.primary : colors.secondary,
                  marginTop: 2,
                }}
              >
                {options.title}
              </NormalText>
            </TouchableOpacity>
          </View>
        );
      })}
    </View>
  );
}
