import { Button, Image } from "@rneui/themed";
import { router } from "expo-router";
import moment from "moment";
import * as React from "react";
import { RefreshControl, SectionList, View } from "react-native";
import StackScreen from "../../components/StackScreen";
import { FdbView } from "../../components/Utils";
import { useAppDispatch, useUser } from "../../redux/root";
import { TouchableComponent } from "../../shared/Input";
import { BoldText, NormalText } from "../../shared/Texts";
import { useTc } from "../../theme/theme";
import { Notification, Order, isOrderData } from "../../types";
import { UserApi } from "../../utils/api/user.api";
import { PAYMENT_METHODS } from "../../utils/hooks";

type SectionData = {
  title: string;
  data: Notification[];
};

export default function Notifications() {
  const user = useUser();
  const [loading, setLoading] = React.useState(false);
  const [readNotification] = UserApi.useReadNotificationMutation();
  const dispatch = useAppDispatch();
  const [data, setData] = React.useState<SectionData[]>([]);
  const [count, setCount] = React.useState(0);
  const {
    data: notifications,
    isLoading,
    refetch,
    error,
  } = UserApi.useNotificationsQuery(user?.slug || "");
  React.useEffect(() => {
    if (notifications) {
      const notifs = notifications.filter((n) => !n.read);
      setCount(notifs.length);
      const sections: SectionData[] = [
        {
          title: "Notifications non lues",
          data: notifs,
        },
        {
          title: "Notifications déjà lues",
          data: notifications.filter((n) => n.read),
        },
      ].filter((i) => i.data.length);
      setData(sections);
    }
  }, [notifications]);

  const readAllNotifs = async () => {
    setLoading(true);
    const notifs = data[0]?.data;
    if (notifs) {
      const promises: Promise<any>[] = [];
      for (let n of notifs) {
        promises.push(readNotification(n.slug));
      }
      await Promise.all(promises);
      dispatch(
        UserApi.util.invalidateTags(["notifications", "notifications_non_lues"])
      );
    }
    setLoading(false);
  };

  const colors = useTc();

  return (
    <FdbView flex bg={colors.background}>
      <StackScreen leftIcon title="Notification" />
      <SectionList
        sections={data}
        ListEmptyComponent={
          isLoading ? null : (
            <NormalText ta="center" my={20}>
              Aucune notification
            </NormalText>
          )
        }
        refreshControl={
          <RefreshControl
            colors={[colors.primary]}
            refreshing={false}
            onRefresh={() => {
              refetch();
            }}
          />
        }
        renderSectionHeader={({ section }) => (
          <FdbView
            mt={15}
            mb={15}
            px={10}
            py={5}
            style={{
              alignSelf: "center",
              backgroundColor: "#FFF",
              borderRadius: 10,
            }}
          >
            <BoldText light semibold>
              {section.title}
            </BoldText>
          </FdbView>
        )}
        keyExtractor={(_, i) => String(i)}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{
          padding: 10,
        }}
        renderItem={({ item }) => (
          <NotifItem
            item={item}
            onNotificationPress={async () => {
              // Marquer comme lu si ce n'est pas déjà fait
              if (!item.read) {
                try {
                  await readNotification(item.slug);
                  // Rafraîchir les données après marquage
                  dispatch(
                    UserApi.util.invalidateTags(["notifications", "notifications_non_lues"])
                  );
                } catch (error) {
                  console.error('Erreur lors du marquage comme lu:', error);
                }
              }
              
              // Logique unifiée pour la redirection des notifications
              let orderSlug: string | null = null;
              
              // Pour les notifications de commande, vérifier d'abord les données sérialisées
              if (item.notif_type === 'commande' && 'data' in item.data && item.data.data) {
                orderSlug = item.data.data.slug;
              } else if ('slug' in item.data && item.data.slug) {
                orderSlug = item.data.slug;
              } else if ('order_slug' in item.data && item.data.order_slug) {
                orderSlug = item.data.order_slug;
              } else if ('code_commande' in item.data && item.data.code_commande) {
                orderSlug = item.data.code_commande;
              }

              if (item.notif_type === 'depense' && 'expense_id' in item.data) {
                return router.navigate(
                  `/(tabs)/(modules)/detail-depense?id=${item.data.expense_id}&fromNotifications=true`
                );
              }
              // Pour les notifications de produits (seuil atteint)
              if ("cout_de_revient" in item.data && "slug" in item.data) {
                return router.navigate(
                  `/(tabs)/(products)/detail-product?slug=${item.data.slug}`
                );
              }
              // Pour les notifications de commandes
              if (
                item.notif_type === 'commande' ||
                'is_paid' in item.data ||
                'statut' in item.data
              ) {
                if (orderSlug) {
                  return router.navigate(
                    `/(tabs)/(orders)/detail-order?slug=${orderSlug}`
                  );
                }
              }
              // Redirection par défaut vers la liste des commandes
              return router.navigate(`/(tabs)/(orders)/`);
            }}
          />
        )}
      />
      {count > 0 && (
        <View style={{ paddingVertical: 5, paddingHorizontal: 15 }}>
          <Button
            buttonStyle={{ backgroundColor: "transparent" }}
            titleStyle={{ color: colors.error }}
            onPress={() => readAllNotifs()}
            disabled={loading}
            title={loading ? "Chargements..." : "Marquer tous comme lues"}
          />
        </View>
      )}
    </FdbView>
  );
}

function NotifItem({
  item,
  onNotificationPress,
}: {
  item: Notification;
  onNotificationPress: () => void;
}) {
  const pm = PAYMENT_METHODS.find(
    (pm) =>
      "mode_de_paiement" in item.data && item.data.mode_de_paiement === pm.type
  );

  return (
    <TouchableComponent onPress={onNotificationPress}>
      <FdbView
        bg={!item.read ? "#EEE" : "#FFF"}
        px={5}
        py={10}
        row
        ai="center"
        mb={5}
      >
        <FdbView flex row ai="flex-start">
          {!!pm && (
            <Image
              source={pm.icon}
              resizeMode="contain"
              style={{ width: 24, height: 24 }}
            />
          )}
          <FdbView flex ml={15}>
            <NormalText>{item.content}</NormalText>
            <NormalText fz={12}>
              {moment(item.created_at).format("DD/MM/YYYY HH:mm")}
            </NormalText>
          </FdbView>
        </FdbView>
      </FdbView>
    </TouchableComponent>
  );
}
