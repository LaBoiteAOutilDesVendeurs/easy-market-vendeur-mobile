import { Image } from "@rneui/themed";
import { Redirect, router, Tabs } from "expo-router";
import * as React from "react";
import { Platform } from "react-native";
import TabBar from "../../components/TabBar";
import { FdbView } from "../../components/Utils";
import { useAppDispatch, useUser } from "../../redux/root";
import { setNotificationCount } from "../../redux/slices/notification-count.slice";
import NotificationHandler from "../../shared/NotificationHandler";
import { useThemeColors } from "../../theme/theme";
import { OrderApi } from "../../utils/api/order.api";
import { UserApi } from "../../utils/api/user.api";

function TabBarIcon({ img, active }: { img: number; active: boolean }) {
  const colors = useThemeColors();
  return (
    <Image
      source={img}
      resizeMode="contain"
      style={{
        width: 20,
        height: 20,
        tintColor: active ? colors.primary : colors.secondary,
      }}
    />
  );
}

export default function TabLayout() {
  const user = useUser();
  const dispatch = useAppDispatch();
  const [update] = UserApi.useAddTokenMutation();
  const { data } = UserApi.useNotificationsQuery(user?.slug || "");
  const isSubSeller = !!user?.proprietaire;
  React.useEffect(() => {
    if (data) {
      dispatch(setNotificationCount(data.filter((d) => !d.read).length));
    }
  }, [data]);

  if (!user?.id) {
    return <Redirect href={"/(auth)/login"} />;
  }

  return (
    <>
      {Platform.OS !== "web" && (
        <NotificationHandler
          onRecieve={() => {
            dispatch(OrderApi.util.invalidateTags(["dashboard", "orders"]));
            dispatch(
              UserApi.util.invalidateTags([
                "notifications",
                "notifications_non_lues",
              ])
            );
          }}
          onSelect={(notification: any) => {
            dispatch(OrderApi.util.invalidateTags(["dashboard", "orders"]));
            dispatch(
              UserApi.util.invalidateTags([
                "notifications",
                "notifications_non_lues",
              ])
            );
            
            if (notification?.data?.type === 'expense') {
              router.push({
                pathname: "/(tabs)/(modules)/detail-depense",
                params: { id: notification.data.expense_id, fromNotifications: 'true' }
              });
            }else if (
              notification?.data?.type === 'commande' ||
              notification?.data?.notif_type === 'commande' || 
              (notification?.data?.data && notification.data.data.id)   
            ) {
              // Utiliser le slug de la commande depuis les données sérialisées
              const orderSlug = 
                notification.data.data?.slug || 
                notification.data.slug ||
                notification.data.order_slug ||
                notification.data.code_commande;
              if (orderSlug) {
                router.push({
                  pathname: "/(tabs)/(orders)/detail-order",
                  params: { slug: orderSlug }
                });
              }
            }
          }}
          onUpdateToken={async (token) => {
            update({ slug: user?.slug, token });
          }}
        />
      )}
      <Tabs
        screenOptions={{ headerShown: false }}
        backBehavior="history"
        tabBar={(props) => <TabBar {...props} />}
      >
        <Tabs.Screen
          name="home"
          options={{
            title: "Accueil",
            tabBarIcon: ({ focused }) => (
              <TabBarIcon
                active={focused}
                img={require("../../assets/icons/home.png")}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="(orders)"
          options={{
            title: "Commandes",
            tabBarIcon: ({ focused }) => (
              <TabBarIcon
                active={focused}
                img={require("../../assets/icons/orders.png")}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="(products)"
          options={{
            title: "Produits",
            tabBarIcon: ({ focused }) => (
              <FdbView>
                <TabBarIcon
                  active={focused}
                  img={require("../../assets/icons/products.png")}
                />
              </FdbView>
            ),
          }}
        />
        <Tabs.Screen
          name="(modules)"
          options={{
            title: isSubSeller ? "Dépenses" : "Modules",
            href: isSubSeller ? "/(tabs)/(modules)/depenses" : "/(tabs)/(modules)",
            tabBarIcon: ({ focused }) => (
              <TabBarIcon
                active={focused}
                img={isSubSeller 
                  ? require("../../assets/icons/depenses.png")
                  : require("../../assets/icons/modules.png")
                }
              />
            ),
          }}
        />
      </Tabs>
    </>
  );
}