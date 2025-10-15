import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Button, Image } from "@rneui/themed";
import { router } from "expo-router";
import moment from "moment";
import * as React from "react";
import { ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import {
    Modal,
    Platform,
    Pressable,
    ScrollView,
    TouchableOpacity,
    View,
} from "react-native";
// import { ActivityIndicator } from "react-native";
// Lazy loading pour le graphique
import { SellerPicker } from "../../components/common";
import { LazyBarChart, LazyWrapper } from "../../components/LazyComponents";
import { FdbView, getClient, OutlineButton } from "../../components/Utils";
import { DIMENSIONS } from "../../constants/constants";
import { useAppDispatch, useAppSelector, useUser } from "../../redux/root";
import { setCanals } from "../../redux/slices/canal.slice";
import { CustomModal, useCustomModal } from "../../shared/CustomModal";
import { FdbFlatList } from "../../shared/FdbFLatlist";
import { InputForm, MyCheckbox, TouchableComponent } from "../../shared/Input";
import MyIcon, { MyIconProps } from "../../shared/MyIcon";
import { BoldText, NormalText } from "../../shared/Texts";
import { useExpenseStore } from "../../stores/expenseStore";
import { AppColors, useTc, useThemeColors } from "../../theme/theme";
import { Dashboard, Order, Product, User } from "../../types";
import { getFullName, getProductImage } from "../../utils/api/common.api";
import { DashboardQuery, OrderApi } from "../../utils/api/order.api";
import { getSafeMaximumDate, getSafeMinimumDate, isValidDate } from "../../utils/date-validation";
import { useFormatAmount } from "../../utils/formatter";
import {
    CANAL,
    Canal,
    isTablet,
    PAYMENT_METHODS,
    TIMEOUT,
    TypeDepense,
    UnpiadStatus,
    useExpenseTypes,
    useHasAccess,
} from "../../utils/hooks";
import { getExpenseTypeImage, getSafeImage } from "../../utils/imageConfig";
import { useStatistiques } from "../../utils/statistique";

import { getAutreCanalIcon } from "../../utils/hooks";

import { getItem, setItem } from "../../utils/userStorage";
import { HeaderButtons } from "./(products)/detail-product";

const screenWidth = DIMENSIONS.width;


// Composant pour le contrôle global des valeurs sensibles
type GlobalSensitiveToggleProps = {
  showAllSensitive: boolean;
  onToggle: () => void;
};

function GlobalSensitiveToggle({
  showAllSensitive,
  onToggle,
}: GlobalSensitiveToggleProps) {
  return (
    <TouchableOpacity
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 15,
        paddingVertical: 8,
        backgroundColor: "#f5f5f5",
        borderRadius: 8,
        gap: 8,
        marginTop: 10,
        marginBottom: 1,
      }}
      onPress={onToggle}
    >
      <MyIcon
        name={showAllSensitive ? "eye" : "eye-off"}
        type="feather"
        size={16}
        color="#E58924"
      />
      <BoldText style={{ fontSize: 12, color: "#666" }}>
        {showAllSensitive ? "Masquer tout" : "Afficher tout"}
      </BoldText>
    </TouchableOpacity>
  );
}

// Fonction utilitaire pour valider et sécuriser les images
const getValidImage = (imageData: any, fallbackImage: any) => {
  try {
    const isWeb = Platform.OS === "web";

    // Si c'est déjà un require() valide (number)
    if (typeof imageData === "number" && imageData > 0) {
      // Sur le web, utiliser des chemins statiques au lieu des IDs
      if (isWeb) {
        // Mapper les IDs vers les chemins d'images pour le web
        const webImageMap: { [key: number]: any } = {
          28: require("../../assets/icons/notifications.png"),
          29: require("../../assets/icons/profile.png"),
          30: require("../../assets/icons/calendrier.png"),
          31: require("../../assets/icons/eau.png"),
          32: require("../../assets/icons/salaire.png"),
          33: require("../../assets/icons/electricite.png"),
          34: require("../../assets/icons/transport.png"),
          35: require("../../assets/icons/approvisionnement.png"),
          36: require("../../assets/icons/publicite.png"),
          37: require("../../assets/icons/impots-taxes.png"),
          38: require("../../assets/icons/Loyer_icon.png"),
          39: require("../../assets/icons/autre.png"), // Fallback pour approvisionnement
          40: require("../../assets/icons/autre.png"),
          41: require("../../assets/icons/autre.png"),
          42: require("../../assets/icons/autre.png"),
          43: require("../../assets/icons/autre.png"),
          44: require("../../assets/icons/autre.png"),
          45: require("../../assets/icons/autre.png"),
          46: require("../../assets/icons/autre.png"),
          47: require("../../assets/icons/autre.png"),
          48: require("../../assets/icons/autre.png"),
          49: require("../../assets/icons/autre.png"),
          50: require("../../assets/icons/autre.png"),
        };

        const webImage = webImageMap[imageData];
        if (webImage) {
          return webImage;
        } else {
          console.warn(
            `Image ID ${imageData} non mappée pour le web, utilisation du fallback`
          );
          return fallbackImage;
        }
      }
      return imageData;
    }

    // Si c'est un objet valide
    if (typeof imageData === "object" && imageData !== null) {
      return imageData;
    }

    // Si c'est une chaîne JSON, essayer de la parser
    if (typeof imageData === "string") {
      try {
        const parsed = JSON.parse(imageData);
        if (typeof parsed === "object" && parsed !== null) {
          return parsed;
        }
      } catch {
        // Si le parsing échoue, utiliser le fallback
      }
    }

    return fallbackImage;
  } catch (error) {
    console.warn("Erreur lors de la validation de l'image:", error);
    return fallbackImage;
  }
};

const Index = React.memo(() => {
  const user = useUser();

  // Vérifier que l'utilisateur existe avant d'appeler useDashboard
  if (!user) {
    return (
      <FdbView flex bg="#FFF" ai="center" jc="center">
        <BoldText>Chargement...</BoldText>
      </FdbView>
    );
  }

  const {
    render,
    data,
    loading,
    refetch,
    active,
    date_debut,
    date_fin,
    showAllSensitive,
    toggleAllSensitiveValues,
  } = useDashboard(user as User);
  
  // Hook pour la sélection multiple des commandes
  const {
    isSelected,
    onSelect,
    selectionEnabled,
    selections,
    disableSelection,
  } = useSelectOrders();
  
  // Hook pour la suppression de commandes
  const [deleteOrder, { isLoading: isDeleting }] = OrderApi.useDeleteMutation();
  const { showSuccess, showError, showConfirmation, renderModal } = useCustomModal();
  
  // Vérifier si l'utilisateur est un propriétaire (pas un gérant)
  const isOwner = !user?.proprietaire;
  
  // Fonction pour gérer la suppression multiple
  const handleDeleteMultiple = async () => {
    if (!selections || selections.length === 0) return;
    
    // Afficher une modal de confirmation
    showConfirmation(
      `Êtes-vous sûr de vouloir supprimer ${selections.length === 1 ? 'cette commande' : `ces ${selections.length} commandes`} ?`,
      async () => {
        try {
          // Supprimer toutes les commandes sélectionnées
          for (const orderSlug of selections) {
            await deleteOrder(orderSlug);
          }
          
          showSuccess(
            `${selections.length} commande${selections.length > 1 ? 's' : ''} supprimée${selections.length > 1 ? 's' : ''} avec succès`,
            "Félicitation🎉",
            true
          );
          
          // Désactiver la sélection
          disableSelection();
          
          // Rafraîchir les données
          refetch();
        } catch (error) {
          console.error("Erreur lors de la suppression:", error);
          showError("Une erreur est survenue lors de la suppression", "Erreur");
        }
      }
    );
  };

  // Écouter les changements dans le store des dépenses pour forcer le rechargement du dashboard
  const lastUpdate = useExpenseStore((state) => state.lastUpdate);
  useEffect(() => {
    if (lastUpdate) {
      // Forcer le rechargement du dashboard quand une dépense est modifiée
      refetch();
    }
  }, [lastUpdate, refetch]);

  //  Filtrer les commandes avec optimisations agressives
  const filteredOrders = useMemo(() => {
    if (!data?.orders || data.orders.length === 0) return [];

    //  Cache des dates pour éviter les recalculs
    const now = moment();
    const startDate = date_debut ? moment(date_debut, "DD-MM-YYYY") : null;
    const endDate = date_fin ? moment(date_fin, "DD-MM-YYYY") : null;

    const filtered = data.orders.filter((order) => {
      const orderDate = moment(order.date_de_reception || order.created_at);

      // Si une période est sélectionnée (today, week, month, year)
      if (active) {
        switch (active) {
          case "today":
            return orderDate.isSame(now, "day");
          case "week":
            return orderDate.isSame(now, "week");
          case "month":
            return orderDate.isSame(now, "month");
          case "year":
            return orderDate.isSame(now, "year");
          default:
            return true;
        }
      }

      // Si des dates personnalisées sont sélectionnées
      if (startDate && endDate) {
        // Si on a une plage de dates
        return orderDate.isBetween(startDate, endDate, "day", "[]");
      } else if (startDate) {
        // Si on a seulement une date de début
        return orderDate.isSame(startDate, "day");
      } else if (endDate) {
        // Si on a seulement une date de fin
        return orderDate.isSame(endDate, "day");
      }

      return true;
    });

    return filtered;
  }, [data?.orders, active, date_debut, date_fin]);

  return (
    <FdbView flex bg="#FFF">
      <HomeHeader title={<SellerPicker />} />
      <FdbView style={{ flex: 1 }}>
        {render().filterComponent}
        <FdbFlatList
          data={filteredOrders}
          loading={false}
          skeletonCount={0}
          Skelaton={() => <></>}
          numColumns={isTablet() ? 2 : 1}
          {...(isTablet()
            ? {
                columnWrapperStyle: {
                  justifyContent: "space-between",
                  alignItems: "stretch",
                  gap: 10,
                  backgroundColor: "#F5F5F5",
                  // Étendre à la largeur totale selon le padding du contentContainerStyle
                  marginLeft: -20,
                  marginRight: -20,
                  paddingLeft: 20,
                  paddingRight: 20,
                },
              }
            : {})}
          getData={refetch}
          contentContainerStyle={{
            padding: isTablet() ? 20 : 10,
            paddingTop: 130,
          }}
          emptyMessage={
            active || (date_debut && date_fin)
              ? "Aucune commande pour cette période"
              : "Aucune commande enregistrée"
          }
          //  Optimisations de performance pour les listes
          removeClippedSubviews={true}
          maxToRenderPerBatch={8}
          updateCellsBatchingPeriod={100}
          initialNumToRender={6}
          windowSize={8}
          getItemLayout={(data, index) => ({
            length: isTablet() ? 200 : 150, // Hauteur estimée des items
            offset: (isTablet() ? 200 : 150) * index,
            index,
          })}
          ListEmptyComponent={
            <FdbView py={50} ai="center">
              <BoldText>
                {active || (date_debut && date_fin)
                  ? "Aucune commande pour cette période"
                  : "Aucune commande enregistrée"}
              </BoldText>
            </FdbView>
          }
          // ListHeaderComponent={<>{render().content}</>}
          ListHeaderComponent={
            <>
              {render().content}
              {filteredOrders.length > 0 && (
                <FdbView
                  style={{
                    backgroundColor: "#F5F5F5",
                    paddingTop: 10,
                    // Étendre à la largeur totale selon le padding du contentContainerStyle
                    marginLeft: -(isTablet() ? 20 : 10),
                    marginRight: -(isTablet() ? 20 : 10),
                    paddingHorizontal: isTablet() ? 20 : 10,
                    marginBottom: 0,
                    paddingBottom: 10,
                  }}
                >
                  <BoldText light fz={18}>
                    Dernières commandes
                  </BoldText>
                </FdbView>
              )}
            </>
          }
          keyExtractor={(i) => i?.id ? String(i.id) : `item-${Math.random()}`}
          renderItem={({ item, index }) => {
            // Vérifier si l'item existe pour éviter les erreurs
            if (!item) return null;

            const isLastItem = index === filteredOrders.length - 1;
            const isOddNumberOfItems = filteredOrders.length % 2 === 1;
            const shouldTakeFullWidth =
              isTablet() && isLastItem && isOddNumberOfItems;
            const isLeftColumn = isTablet() && index % 2 === 0;
            const selected = isSelected(item.slug);

            return (
              <FdbView
                style={{
                  paddingRight: isLeftColumn ? 5 : 0,
                  paddingLeft: !isLeftColumn ? 5 : 0,
                  // Fond gris sur mobile uniquement pour éviter la confusion avec les cartes blanches
                  backgroundColor: !isTablet() ? "#F5F5F5" : "transparent",
                  // Étendre à la largeur totale sur mobile
                  ...(!isTablet() && {
                    marginLeft: -10,
                    marginRight: -10,
                    paddingLeft: 10,
                    paddingRight: 10,
                  }),
                }}
              >
                <OrderItem
                  item={item}
                  isOwner={isOwner}
                  showManager={true}
                  isLastItem={shouldTakeFullWidth}
                  selected={selected}
                  onSelect={() => onSelect(item.slug)}
                  selectionEnabled={selectionEnabled}
                />
              </FdbView>
            );
          }}
        />
      </FdbView>
      
      {/* Menu contextuel en bas pour la suppression multiple */}
      <OrderBottomMenu
        visible={selectionEnabled}
        onHide={disableSelection}
        onDelete={handleDeleteMultiple}
        isOwner={isOwner}
        selectedCount={selections?.length || 0}
      />
      
      {/* Modal de feedback */}
      {renderModal()}
    </FdbView>
  );
});

const Index2 = React.memo(() => {
  const user = useUser();

  // Vérifier que l'utilisateur existe avant d'appeler useDashboardSeller
  if (!user) {
    return (
      <FdbView flex bg="#FFF" ai="center" jc="center">
        <BoldText>Chargement...</BoldText>
      </FdbView>
    );
  }
  const {
    render,
    data,
    loading,
    refetch,
    showAllSensitive,
    toggleAllSensitiveValues,
  } = useDashboardSeller(user as User);
  const { active, date_debut, date_fin } = useMinMaxFilter();

  // Écouter les changements dans le store des dépenses pour forcer le rechargement du dashboard
  const lastUpdate = useExpenseStore((state) => state.lastUpdate);
  useEffect(() => {
    if (lastUpdate) {
      // Forcer le rechargement du dashboard quand une dépense est modifiée
      refetch();
    }
  }, [lastUpdate, refetch]);

  //  Filtrer les commandes avec optimisations (pour les gérants)
  const filteredOrders = useMemo(() => {
    if (!data?.orders) return [];

    console.log(` Filtrage de ${data.orders.length} commandes pour le dashboard gérant...`);

    //  Cache des dates pour éviter les recalculs
    const now = moment();
    const startDate = date_debut ? moment(date_debut, "DD-MM-YYYY") : null;
    const endDate = date_fin ? moment(date_fin, "DD-MM-YYYY") : null;

    const filtered = data.orders.filter((order) => {
      const orderDate = moment(order.date_de_reception || order.date_reglement);

      // Si une période est sélectionnée (today, week, month, year)
      if (active) {
        switch (active) {
          case "today":
            return orderDate.isSame(now, "day");
          case "week":
            return orderDate.isSame(now, "week");
          case "month":
            return orderDate.isSame(now, "month");
          case "year":
            return orderDate.isSame(now, "year");
          default:
            return true;
        }
      }

      // Si des dates personnalisées sont sélectionnées
      if (startDate && endDate) {
        // Si on a une plage de dates
        return orderDate.isBetween(startDate, endDate, "day", "[]");
      } else if (startDate) {
        // Si on a seulement une date de début
        return orderDate.isSame(startDate, "day");
      } else if (endDate) {
        // Si on a seulement une date de fin
        return orderDate.isSame(endDate, "day");
      }

      return true;
    });

    console.log(`✅ ${filtered.length} commandes filtrées pour le dashboard gérant`);
    return filtered;
  }, [data?.orders, active, date_debut, date_fin]);

  return (
    <FdbView flex bg={"#FFF"}>
      <HomeHeader title={<SellerPicker />} />
        <FdbFlatList
          // data={data?.orders}
          data={filteredOrders}
          loading={false}
          skeletonCount={0}
          Skelaton={() => <></>}
          getData={refetch}
          // emptyMessage="Aucune commande enregistrée pour le moment"
          emptyMessage={
            active || (date_debut && date_fin)
              ? "Aucune commande pour cette période"
              : "Aucune commande enregistrée"
          }
          //  Optimisations de performance pour les listes (gérants)
          removeClippedSubviews={true}
          maxToRenderPerBatch={8}
          updateCellsBatchingPeriod={100}
          initialNumToRender={6}
          windowSize={8}
          getItemLayout={(data, index) => ({
            length: isTablet() ? 200 : 150, // Hauteur estimée des items
            offset: (isTablet() ? 200 : 150) * index,
            index,
          })}
          ListEmptyComponent={
            <FdbView py={50} ai="center">
              <BoldText>
                {active || (date_debut && date_fin)
                  ? "Aucune commande pour cette période"
                  : "Aucune commande enregistrée"}
              </BoldText>
            </FdbView>
          }
          // ListHeaderComponent={<>{render()}</>}
          ListHeaderComponent={
            <>
              {render()}
              {filteredOrders.length > 0 && (
                <FdbView
                  style={{
                    backgroundColor: "#F5F5F5",
                    paddingTop: 10,
                    margin: -9,
                    marginLeft: -25,
                    marginRight: -25,
                    paddingHorizontal: 25,
                    marginBottom: 0,
                    paddingBottom: 10,
                    padding: 5,
                  }}
                >
                  <BoldText light fz={18}>
                    Dernières commandes
                  </BoldText>
                </FdbView>
              )}
            </>
          }
          keyExtractor={(i) => i?.id ? String(i.id) : `item-${Math.random()}`}
          renderItem={({ item, index }) => {
            // Vérifier si l'item existe pour éviter les erreurs
            if (!item) return null;

            const isLastItem = index === filteredOrders.length - 1;
            const isOddNumberOfItems = filteredOrders.length % 2 === 1;
            const shouldTakeFullWidth =
              isTablet() && isLastItem && isOddNumberOfItems;

            return (
              <FdbView
                style={{
                  backgroundColor: "#F5F5F5",
                  // Étendre chaque ligne à la largeur totale (comme côté propriétaire)
                  marginLeft: -(isTablet() ? 20 : 10),
                  marginRight: -(isTablet() ? 20 : 10),
                  paddingLeft: isTablet() ? 20 : 10,
                  paddingRight: isTablet() ? 20 : 10,
                  paddingTop: 0,
                  ...(shouldTakeFullWidth && {
                    width: "100%",
                    alignSelf: "stretch",
                  }),
                }}
              >
                <OrderItem
                  item={item}
                  isOwner={false}
                  isLastItem={shouldTakeFullWidth}
                />
              </FdbView>
            );
          }}
          // renderItem={({ item }) => <OrderItem item={item} />}
          numColumns={isTablet() ? 2 : 1}
          {...(isTablet()
            ? {
                columnWrapperStyle: {
                  justifyContent: "space-between",
                  alignItems: "stretch",
                  flexWrap: "wrap",
                },
              }
            : {})}
          contentContainerStyle={{ padding: isTablet() ? 20 : 10 }}
        />
    </FdbView>
  );
});

export default React.memo(() => {
  const user = useUser();
  if (user?.proprietaire) return <Index2 />;
  return <Index />;
});
export function HomeHeader({ title }: { title: string | ReactNode }) {
  const count = useAppSelector((s) => s.notification_count.count);
  return (
    <>
      <FdbView
        px={10}
        py={5}
        row
        ai="center"
        jc="space-between"
        style={{
          borderBottomWidth: 1,
          borderBottomColor: isTablet() ? "#EEE" : "transparent",
        }}
      >
        <TouchableComponent
          onPress={() => {
            router.navigate("/(tabs)/home");
          }}
        >
          <Image
            source={require("../../assets/small.png")}
            style={{
              width: 45,
              height: 45,
            }}
            resizeMode="contain"
          />
        </TouchableComponent>
        {typeof title === "string" ? (
          <FdbView flex>
            <BoldText ta="center" fz={20} semibold={false}>
              {title}
            </BoldText>
          </FdbView>
        ) : (
          title
        )}
        <FdbView row ai="center">
          <TouchableComponent onPress={() => router.navigate("/notifications")}>
            <Image
              source={require("../../assets/icons/notifications.png")}
              style={{ width: 28, height: 28 }}
              resizeMode="contain"
            />
            {count > 0 && (
              <Badge
                status="error"
                value={count}
                containerStyle={{ position: "absolute", top: 0, right: 3 }}
              />
            )}
          </TouchableComponent>
          <FdbView mx={6} />
          <TouchableComponent onPress={() => router.navigate("/profile")}>
            <Image
              source={require("../../assets/icons/profile.png")}
              style={{ width: 28, height: 28 }}
              resizeMode="contain"
            />
          </TouchableComponent>
        </FdbView>
      </FdbView>
    </>
  );
}

export function LeftInputButton({
  icon,
  onPress,
  bg = "#FFF",
}: {
  icon: MyIconProps;
  onPress: () => void;
  bg?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        width: 55,
        height: 55,
        borderRadius: 5,
        marginLeft: 3,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: bg,
      }}
    >
      <MyIcon {...icon} />
    </Pressable>
  );
}

export type StateItemProps = {
  icon: any;
  value: string | number;
  title: string;
  full?: boolean;
  onPress?: () => void;
  isManager?: boolean; // Nouvelle prop pour identifier les cartes du gérant
  isSensitive?: boolean; // Nouvelle prop pour identifier les cartes avec valeurs sensibles
  isValueVisible?: boolean; // État de visibilité de la valeur
  onToggleVisibility?: () => void; // Fonction pour basculer la visibilité
};

export function StateItem({
  icon,
  title,
  value,
  full,
  onPress,
  isManager,
  isSensitive,
  isValueVisible,
  onToggleVisibility,
}: StateItemProps) {
  const isTab = !full && isTablet();
  const isWeb = Platform.OS === "web";
  const [imageError, setImageError] = useState(false);

  // const ITEM_WIDTH =
  //   (DIMENSIONS.width - (isTab ? 50 : 30)) * (isTab ? 0.33 : 0.5);
  // const IMG_WIDTH = ITEM_WIDTH * 0.12;
  const ITEM_WIDTH = isWeb
    ? (DIMENSIONS.width - 60) / 4 // 4 cartes par ligne pour le web
    : (DIMENSIONS.width - (isTab ? 50 : 30)) * (isTab ? 0.33 : 0.5);
  const ITEM_WIDTH2 = isWeb
    ? (DIMENSIONS.width - 20) / 3 // 3 cartes par ligne pour le web avec moins d'espace
    : (DIMENSIONS.width - (isTab ? 50 : 30)) * (isTab ? 0.33 : 0.5);

  const IMG_WIDTH = ITEM_WIDTH * 0.12;
  const IMG_WIDTH2 = ITEM_WIDTH2 * 0.12;

  // Fonction pour gérer les erreurs d'images
  const handleImageError = () => {
    console.warn(`Erreur de chargement d'image pour: ${title}`);
    setImageError(true);
  };

  // Icône de fallback en cas d'erreur
  const fallbackIcon = require("../../assets/icons/autre.png");

  // Fonction pour obtenir une image sécurisée
  const getSafeIcon = (iconData: any) => {
    try {
      const isWeb = Platform.OS === "web";

      // Si c'est déjà un require() valide (number)
      if (typeof iconData === "number" && iconData > 0) {
        // Sur le web, utiliser des chemins statiques au lieu des IDs
        if (isWeb) {
          // Mapper les IDs vers les chemins d'images pour le web
          const webImageMap: { [key: number]: any } = {
            28: require("../../assets/icons/notifications.png"),
            29: require("../../assets/icons/profile.png"),
            30: require("../../assets/icons/calendrier.png"),
            31: require("../../assets/icons/eau.png"),
            32: require("../../assets/icons/salaire.png"),
            33: require("../../assets/icons/electricite.png"),
            34: require("../../assets/icons/transport.png"),
            35: require("../../assets/icons/autre.png"), // Remplacement pour approvisionnement
            36: require("../../assets/icons/publicite.png"),
            37: require("../../assets/icons/impots-taxes.png"),
            38: require("../../assets/icons/Loyer_icon.png"),
            39: require("../../assets/icons/autre.png"), // Fallback pour approvisionnement
            40: require("../../assets/icons/autre.png"),
            41: require("../../assets/icons/autre.png"),
            42: require("../../assets/icons/autre.png"),
            43: require("../../assets/icons/autre.png"),
            44: require("../../assets/icons/autre.png"),
            45: require("../../assets/icons/autre.png"),
            46: require("../../assets/icons/autre.png"),
            47: require("../../assets/icons/autre.png"),
            48: require("../../assets/icons/autre.png"),
            49: require("../../assets/icons/autre.png"),
            50: require("../../assets/icons/autre.png"),
          };

          const webImage = webImageMap[iconData];
          if (webImage) {
            return webImage;
          } else {
            console.warn(
              `Image ID ${iconData} non mappée pour le web, utilisation du fallback`
            );
            return fallbackIcon;
          }
        }
        return iconData;
      }

      // Si c'est un objet valide
      if (typeof iconData === "object" && iconData !== null) {
        return iconData;
      }

      // Si c'est une chaîne JSON, essayer de la parser
      if (typeof iconData === "string") {
        try {
          const parsed = JSON.parse(iconData);
          if (typeof parsed === "object" && parsed !== null) {
            return parsed;
          }
        } catch {
          // Si le parsing échoue, utiliser le fallback
        }
      }

      return fallbackIcon;
    } catch (error) {
      console.warn("Erreur lors de la validation de l'image:", error);
      return fallbackIcon;
    }
  };

  const displayIcon = imageError ? fallbackIcon : getSafeIcon(icon);

  // Utiliser ITEM_WIDTH2 pour les cartes du gérant, sinon ITEM_WIDTH
  const finalWidth = isManager ? ITEM_WIDTH2 : ITEM_WIDTH;
  const finalImgWidth = isManager ? IMG_WIDTH2 : IMG_WIDTH;

  // Fonction pour masquer la valeur avec des astérisques
  const getMaskedValue = (originalValue: string | number) => {
    const valueStr = String(originalValue);
    // Si c'est un montant (contient des chiffres), remplacer par des astérisques
    if (/\d/.test(valueStr)) {
      return "****";
    }
    return valueStr;
  };

  // Déterminer la valeur à afficher
  const displayValue =
    isSensitive && !isValueVisible ? getMaskedValue(value) : value;

  // Fonction pour déterminer si c'est une icône vectorielle
  const isVectorIcon = (iconData: any) => {
    return (
      typeof iconData === "object" &&
      iconData !== null &&
      iconData.name &&
      iconData.type &&
      !iconData.uri
    );
  };

  // Rendu de l'icône (image ou vectorielle)
  const renderIcon = () => {
    if (isVectorIcon(displayIcon)) {
      return (
        <MyIcon
          {...displayIcon}
          size={finalImgWidth}
          style={{ width: finalImgWidth, height: finalImgWidth }}
        />
      );
    } else {
      return (
        <Image
          source={displayIcon}
          style={{ width: finalImgWidth, height: finalImgWidth }}
          resizeMode="contain"
          onError={handleImageError}
          onLoadStart={() => {
            if (isWeb) {
              // console.log(`Tentative de chargement de l'image pour: ${title}`);
            }
          }}
          onLoad={() => {
            if (isWeb) {
              // console.log(`Image chargée avec succès pour: ${title}`);
            }
          }}
        />
      );
    }
  };

  return (
    <TouchableOpacity
      style={{
        borderRadius: 15,
        // width: full ? ITEM_WIDTH * 2 + 20 : ITEM_WIDTH,
        width: full ? "100%" : finalWidth,
        paddingHorizontal: 15,
        backgroundColor: "#F7F7F7",
        paddingVertical: 10,
        marginBottom: 5,
        alignItems: full ? "center" : "flex-start",
        position: "relative", // Pour positionner l'icône œil
      }}
      disabled={!onPress}
      onPress={onPress}
    >
      {/* Icône œil pour les cartes sensibles */}
      {isSensitive && onToggleVisibility && (
        <TouchableOpacity
          style={{
            position: "absolute",
            top: 10,
            right: 15,
            zIndex: 10,
            padding: 5,
          }}
          onPress={onToggleVisibility}
          hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
        >
          <MyIcon
            name={isValueVisible ? "eye" : "eye-off"}
            type="feather"
            size={16}
            color="#E58924"
          />
        </TouchableOpacity>
      )}

      {renderIcon()}
      <BoldText
        numberOfLines={2}
        mt={10}
        mb={15}
        semibold={true}
        fz={finalImgWidth * 0.8}
      >
        {displayValue}
      </BoldText>
      <NormalText fz={13} style={{ color: "#373737" }}>
        {title}
      </NormalText>
    </TouchableOpacity>
  );
}

type StateCanalItemProps = {
  icon: { name: string; type: string };
  value: string | number;
  title: string;
};

function StateCanalItem({ icon, title, value }: StateCanalItemProps) {
  const ITEM_WIDTH = (DIMENSIONS.width - 40) / (isTablet() ? 5.5 : 3.5);
  const IMG_WIDTH = ITEM_WIDTH * 0.14;
  return (
    <FdbView
      bg={"#F7F7F7"}
      px={10}
      py={10}
      ml={5}
      style={{ borderRadius: 15, width: ITEM_WIDTH }}
    >
      <FdbView ai="flex-start">
        <MyIcon color={AppColors.primary} {...icon} size={22} />
      </FdbView>
      <BoldText
        numberOfLines={2}
        my={5}
        ta="center"
        semibold={false}
        fz={IMG_WIDTH * 1.3}
      >
        {value}
      </BoldText>
      <NormalText
        numberOfLines={1}
        ta="center"
        fz={11}
        style={{ color: "#373737" }}
      >
        {title}
      </NormalText>
    </FdbView>
  );
}

// Composant de menu contextuel pour les commandes
// Hook pour la sélection multiple des commandes
export const useSelectOrders = () => {
  const [selections, setSelections] = React.useState<string[]>();

  const onSelect = React.useCallback((id: string) => {
    setSelections((old) => {
      if (!old) return [id];
      if (old.includes(id)) {
        return old.filter((f) => f !== id);
      }
      return [...old, id];
    });
  }, []);

  const disableSelection = () => {
    setSelections(undefined);
  };

  const isSelected = React.useCallback(
    (id: string) => {
      return selections && selections.includes(id);
    },
    [selections]
  );

  const selectionEnabled = React.useMemo(() => {
    return !!selections;
  }, [selections]);

  return {
    selections,
    onSelect,
    selectionEnabled,
    isSelected,
    disableSelection,
  };
};

// Composant de menu contextuel en bas pour les commandes
function OrderBottomMenu({
  visible,
  onHide,
  onDelete,
  isOwner,
  selectedCount,
}: {
  visible: boolean;
  onHide: () => void;
  onDelete: () => void;
  isOwner: boolean;
  selectedCount: number;
}) {
  if (!visible || !isOwner) return null;

  return (
    <View style={{
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: '#FFF',
      borderTopLeftRadius: 10,
      borderTopRightRadius: 10,
      elevation: 10,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
    }}>
      <HeaderButtons
        cancelButtonText="Annuler"
        confirmButtonText={selectedCount === 1 ? "Supprimer" : "Supprimer"}
        onPressCancel={onHide}
        onPressConfirm={onDelete}
        showBackButton={false}
        confirmButtonProps={{ disabled: selectedCount === 0 }}
        leftTitle={`${selectedCount} commande${selectedCount > 1 ? 's' : ''} sélectionnée${selectedCount > 1 ? 's' : ''}`}
      />
    </View>
  );
}

//  Composant OrderItem optimisé avec React.memo
export const OrderItem = React.memo(function OrderItem({
  item,
  panier,
  isOwner,
  showManager,
  isLastItem,
  selected,
  onSelect,
  selectionEnabled,
}: {
  item: Order;
  panier?: boolean;
  isOwner?: boolean;
  showManager?: boolean;
  isLastItem?: boolean;
  selected?: boolean;
  onSelect?: () => void;
  selectionEnabled?: boolean;
}) {
  const formatAmount = useFormatAmount();
  const user = useUser();
  const { showSuccess, showError, renderModal } = useCustomModal();
  
  // États pour le menu contextuel et la suppression
  const [showContextMenu, setShowContextMenu] = React.useState(false);
  const [showDeleteModal, setShowDeleteModal] = React.useState(false);
  
  // Hook pour la suppression de commande
  const [deleteOrder, { isLoading: isDeleting }] = OrderApi.useDeleteMutation();
  
  // Vérifier si l'utilisateur est un propriétaire (pas un gérant)
  const isOwnerUser = !user?.proprietaire;
  
  // Fonction pour gérer l'appui long
  const handleLongPress = () => {
    if (isOwnerUser && onSelect) {
      onSelect();
    }
  };
  
  // Fonction pour gérer la suppression
  const handleDelete = async () => {
    try {
      const result = await deleteOrder(item.slug);
      if ("data" in result) {
        showSuccess(
          "Commande supprimée avec succès",
          "Félicitation🎉",
          true
        );
        setShowDeleteModal(false);
      } else {
        const errorData = result.error as any;
        const message = errorData?.data?.message || "Une erreur est survenue lors de la suppression";
        showError(message, "Erreur");
      }
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
      showError("Une erreur est survenue lors de la suppression", "Erreur");
    }
  };
  const lastPaymentMethod =
    item?.reglements && item.reglements.length > 0
      ? item.reglements[item.reglements.length - 1]?.mode_de_paiement
      : item.mode_de_paiement;
  const pm =
    PAYMENT_METHODS.find((u) => lastPaymentMethod === u.type) ?? UnpiadStatus;

  const client = getClient(item);
  const displayDate = useMemo(() => {
    const created = moment(item.created_at);
    const received = item.date_de_reception
      ? moment(item.date_de_reception)
      : null;
    if (received && received.isSame(created, "day")) {
      return {
        date: created,
        prefix: "",
      };
    }
    if (received) {
      return {
        date: received,
        prefix: "",
      };
    }
    return {
      date: created,
      prefix: "",
    };
  }, [item.date_de_reception, item.created_at]);

  const orderCreator = useMemo(() => {
    // ANCIENNE VERSION - Le nom du gérant ne s'affichait que si isOwner était true
    // if (item.gerant && isOwner) {
    //   return {
    //     text: getFullName(item.gerant),
    //     color: "#FFB802",
    //   };
    // }
    // return { text: "", color: "" };
    // }, [item.gerant, isOwner]);

    // NOUVELLE VERSION - Le nom du gérant s'affiche toujours s'il existe
    if (item.gerant) {
      return {
        text: getFullName(item.gerant),
        color: "#FFB802",
      };
    }
    return { text: "", color: "" };
  }, [item.gerant]);

  return (
    <>
      <TouchableComponent
        onPress={() => {
          if (selectionEnabled) {
            onSelect?.();
          } else {
            if (!panier) {
              router.navigate({
                pathname: "/(tabs)/(orders)/detail-order",
                params: {
                  slug: item.slug,
                },
              });
            } else {
              router.navigate({
                pathname: "/detail-panier",
                params: {
                  slug: item.slug,
                },
              });
            }
          }
        }}
        onLongPress={handleLongPress}
      >
        <FdbView
          px={15}
          py={10}
          mb={10}
          bg="#FFFFFF"
          style={{
            borderRadius: 10,
            overflow: "hidden",
            width: isTablet()
              ? isLastItem
                ? DIMENSIONS.width - 50
                : (DIMENSIONS.width - 50) / 2
              : undefined,
          }}
          row
        >
          {selectionEnabled && isOwnerUser && (
            <FdbView style={{ paddingRight: 10, justifyContent: "center" }}>
              <MyCheckbox
                label={<View />}
                checked={!!selected}
                onChange={onSelect}
                value={!!selected}
              />
            </FdbView>
          )}
          <FdbView flex>
            <FdbView row jc="space-between" mb={10}>
              {/* <BoldText semibold>{getFullName(client)}</BoldText> */}
              <BoldText
                numberOfLines={1}
                style={{
                  maxWidth: 225, // adapte selon l'espace disponible
                  overflow: "hidden",
                  fontFamily: "Montserrat-Bold",
                  fontWeight: "bold",
                }}
              >
                {getFullName(client)}
              </BoldText>
              <BoldText
                style={{
                  fontFamily: "Montserrat-Bold",
                  fontWeight: "bold",
                }}
              >
                {formatAmount(item.montant_total_apres_remise)}
              </BoldText>
            </FdbView>
            <FdbView row>
              <OrderStatus status={item.statut} />
            </FdbView>

            <FdbView mt={10} ai="center" row jc="space-between">
              {/* <NormalText my={5}>
                          {moment(item.created_at).fromNow()}
                        </NormalText> */}
              <NormalText>
                {/* ANCIENNE VERSION - Le nom du gérant ne s'affichait que si isOwner était true */}
                {/* {isOwner && item.gerant ? ( */}

                {/* NOUVELLE VERSION - Le nom du gérant s'affiche toujours s'il existe */}
                {item.gerant ? (
                  <>
                    Ajoutée par{" "}
                    <NormalText
                      style={{
                        fontSize: 12,
                        color: orderCreator.color,
                        marginTop: 2,
                      }}
                    >
                      {orderCreator.text}
                    </NormalText>{" "}
                    {displayDate.date.fromNow()}
                  </>
                ) : (
                  displayDate.date.fromNow()
                )}
                {/* {`${displayDate.prefix} ${displayDate.date.fromNow()}`}  */}
                {/* {`${displayDate.prefix} ${displayDate.date.fromNow()}`} */}
              </NormalText>
              <FdbView row ai="center">
                <PaidStatus status={item.paid_statut} />
                <Image
                  source={pm.icon}
                  resizeMode="contain"
                  style={{ height: 38, width: 38, marginLeft: 5 }}
                />
              </FdbView>
            </FdbView>
          </FdbView>
        </FdbView>
      </TouchableComponent>
      
      {/* Modal de feedback */}
      {renderModal()}
    </>
  );
}, (prevProps, nextProps) => {
  //  Fonction de comparaison personnalisée pour éviter les re-renders inutiles
  return (
    prevProps.item.id === nextProps.item.id &&
    prevProps.item.statut === nextProps.item.statut &&
    prevProps.item.paid_statut === nextProps.item.paid_statut &&
    prevProps.item.montant_total_apres_remise === nextProps.item.montant_total_apres_remise &&
    prevProps.selected === nextProps.selected &&
    prevProps.selectionEnabled === nextProps.selectionEnabled &&
    prevProps.isOwner === nextProps.isOwner &&
    prevProps.showManager === nextProps.showManager &&
    prevProps.isLastItem === nextProps.isLastItem &&
    prevProps.panier === nextProps.panier
  );
});

export function OrderFilter({
  active,
  setActive,
  items,
}: {
  active: number;
  setActive: (val: number) => void;
  items: string[];
  px?: number;
  bg?: string;
}) {
  const isDesktop = isTablet();
  const colors = useThemeColors();
  return (
    <FdbView px={10} row ai="flex-start" jc={"space-between"} bg="#F5F5F5">
      {items.map((c, i) => {
        const isActive = active === i;
        return (
          <TouchableComponent key={c} onPress={() => setActive(i)}>
            <FdbView ml={isDesktop ? 25 : 0} px={5} py={10}>
              {isActive && (
                <BoldText fz={16} color="primary" semibold>
                  {c}
                </BoldText>
              )}
              {!isActive && (
                <BoldText fz={14} light semibold>
                  {c}
                </BoldText>
              )}
              <FdbView mt={5} row ai="center">
                <FdbView
                  // style={{ width: 15, height: 2 }}
                  style={{ width: 0, height: 0 }}
                  bg={isActive ? colors.primary : "transparent"}
                />
                <FdbView
                  mx={3}
                  // style={{ width: 15, height: 2 }}
                  style={{ width: 0, height: 0 }}
                  bg={isActive ? colors.primary : "transparent"}
                />
                <FdbView
                  mx={3}
                  // style={{ width: 12, height: 2 }}
                  style={{ width: 0, height: 0 }}
                  bg={isActive ? colors.primary : "transparent"}
                />
              </FdbView>
            </FdbView>
          </TouchableComponent>
        );
      })}
    </FdbView>
  );
}

export function DefaultFilter({
  active,
  setActive,
  items,
}: {
  active: number;
  setActive: (val: number) => void;
  items: string[];
  px?: number;
}) {
  return (
    <FdbView
      px={3}
      py={3}
      mx={15}
      row
      ai="flex-start"
      jc={"space-between"}
      bg="#EEE"
      style={{ borderRadius: 5 }}
    >
      {items.map((c, i) => {
        const isActive = active === i;
        return (
          <TouchableOpacity
            style={{
              backgroundColor: isActive ? "#FFF" : "#EEE",
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 5,
              flex: 1,
            }}
            key={c}
            onPress={() => setActive(i)}
          >
            <BoldText fz={16} color="black" ta="center" semibold>
              {c}
            </BoldText>
          </TouchableOpacity>
        );
      })}
    </FdbView>
  );
}

export const ORDER_STATUS: {
  [key in Order["statut"]]: { title: string; color: string; bg: string };
} = {
  NOUVELLE_COMMANDE: {
    bg: "#FFF3CD",
    color: "#856404",
    title: "Nouvelle commande",
  },
  EN_COURS_DE_TRAITEMENT: {
    bg: "#F2F2F4",
    color: "#333333",
    title: "En cours de traitement",
  },
  EN_COURS_DE_LIVRAISON: {
    bg: "#05365F",
    color: "#FFFFFF",
    title: "En cours de livraison",
  },
  LIVRE: {
    bg: "#20DF7F",
    color: "#FFFFFF",
    title: "Livrée",
  },
  ANNULE: {
    bg: "#DB242A",
    color: "#FFFFFF",
    title: "Annulée",
  },
};

export function OrderStatus({ status }: { status: Order["statut"] }) {
  const { bg, color, title } =
    ORDER_STATUS[status] ?? ORDER_STATUS["EN_COURS_DE_TRAITEMENT"];
  return (
    <FdbView bg={bg} style={{ borderRadius: 7.5 }} px={7.5} py={5}>
      <NormalText fz={10} style={{ color }}>
        {title}
      </NormalText>
    </FdbView>
  );
}

export const PAID_STATUS = {
  paid: {
    bg: "#FFFFFF",
    color: "#20DF7F",
    title: "Payée",
  },
  unpaid: {
    bg: "#FFFFFF",
    color: "#DB242A",
    title: "Impayée",
  },
  partial: {
    bg: "#FFF",
    color: AppColors.primary ?? "",
    title: "Partiellement payée",
  },
};

export function PaidStatus({ status }: { status: Order["paid_statut"] }) {
  let it = status === "payée" ? PAID_STATUS.paid : PAID_STATUS.unpaid;
  if (status === "partiellement payée") {
    it = PAID_STATUS.partial;
  }
  const { bg, color, title } = it;
  return (
    <FdbView bg={bg} style={{ borderRadius: 7.5 }} px={7.5} py={5}>
      <NormalText fz={10} style={{ color }}>
        {title}
      </NormalText>
    </FdbView>
  );
}

function TopSells({ data }: { data?: Product[] }) {
  const sortedData = useMemo(() => {
    if (!data) return [];
    return [...data]
      .filter((product) => product.nbfoisvendu > 0)
      .sort((a, b) => (b.nbfoisvendu || 0) - (a.nbfoisvendu || 0));
  }, [data]);

  return (
    <FdbFlatList
      emptyMessage={!data ? "" : "Aucune vente pour cette période"}
      contentContainerStyle={{ padding: 10 }}
      showsHorizontalScrollIndicator={false}
      bounces={false}
      keyField="id"
      renderItem={({ item }) => {
        if (!item) return null;
        return <TopProductItem item={item} />;
      }}
      data={sortedData}
      horizontal
    />
  );
}

const IMG_WIDTH = DIMENSIONS.width * 0.27;
function TopProductItem({ item }: { item: Product }) {
  if (!item) return null;
  
  const width = isTablet() ? IMG_WIDTH * 0.8 : IMG_WIDTH;
  return (
    <TouchableComponent
      style={{ flex: 1 }}
      onPress={() => router.navigate(`/detail-product?slug=${item.slug}`)}
    >
      <FdbView
        style={{
          borderRadius: 10,
          overflow: "hidden",
          borderWidth: 1,
          borderColor: "rgba(92, 92, 92, .1)",
          shadowColor: "#00000014",
          shadowOffset: { width: 0, height: 2 },
          width: width,
        }}
        flex
        bg="#FFF"
        mr={5}
      >
        <Image
          source={getProductImage(item)}
          resizeMode="cover"
          style={{ width: width, height: width }}
        />
        <FdbView flex style={{ padding: 10 }}>
          <BoldText
            mb={5}
            ta="center"
            numberOfLines={2}
            semibold={false}
            fz={13}
          >
            {item.nom}
          </BoldText>
          <FdbView
            px={15}
            py={2.5}
            mt="auto"
            bg="#D9D9D9"
            mb={5}
            style={{ alignSelf: "center", borderRadius: 10 }}
          >
            <BoldText light fz={13}>
              {item.nbfoisvendu}
            </BoldText>
          </FdbView>
        </FdbView>
      </FdbView>
    </TouchableComponent>
  );
}

type TopCanalItem = Canal & {
  count: number;
  ca: number;
};

function useTopCanals(data?: Dashboard) {
  const dispatch = useAppDispatch();
  const formatAmount = useFormatAmount();
  const [topCanals, setTopCanals] = useState<TopCanalItem[]>(
    CANAL.map((c) => ({ ...c, count: 0, ca: 0 }))
  );

  useEffect(() => {
    const canals = [...CANAL.map((c) => ({ ...c, count: 0, ca: 0 }))];

    // Trouver ou créer le canal "Autre"
    let autreIndex = canals.findIndex((c) => c.value === "Autre");
    if (autreIndex === -1) {
      autreIndex =
        canals.push({
          count: 0,
          ca: 0,
          icon: { name: "link", type: "antdesign", color: "#666" },
          label: "Autre",
          value: "Autre",
        }) - 1;
    }

    if (data?.ca_par_canal) {
      for (let it of data.ca_par_canal) {
        const { canal, chiffre_affaires, nombre_commandes } = it;

        if (!canal) {
          // Ajouter aux statistiques "Autre"
          canals[autreIndex].ca += chiffre_affaires;
          canals[autreIndex].count += nombre_commandes;
          // console.log(`Ajout aux statistiques "Autre":`, {
          //   ca: chiffre_affaires,
          //   count: nombre_commandes,
          // });
        } else {
          const index = canals.findIndex((i) => i.value === canal);
          if (index !== -1) {
            canals[index].ca += chiffre_affaires;
            canals[index].count += nombre_commandes;
            // console.log(`Mise à jour canal ${canal}:`, {
            //   ca: canals[index].ca,
            //   count: canals[index].count,
            // });
          } else {
            canals.push({
              count: nombre_commandes,
              ca: chiffre_affaires,
              icon: { name: "link", type: "antdesign", color: "#666" },
              label: canal,
              value: canal,
            });
          }
        }
      }
    }

    // Ne garder "Autre" que s'il y a des données
    const finalCanals = canals.filter((canal) =>
      canal.value === "Autre" ? canal.count > 0 || canal.ca > 0 : true
    );

    // Mise à jour de l'état
    const all = finalCanals.map((c) => c.value).filter((v) => v !== "Autre");

    dispatch(setCanals(all));
    setTopCanals(finalCanals.sort((a, b) => b.count - a.count));
  }, [data?.ca_par_canal]);

  const renderCanals = () => {
    return (
      <FdbView style={{}}>
        <BoldText light fz={18} mb={15}>
          Nombre de commandes par canal
        </BoldText>
        <FdbFlatList
          bounces={false}
          keyField="id"
          contentContainerStyle={{}}
          showsHorizontalScrollIndicator={false}
          keyExtractor={(_, index) => String(index)}
          renderItem={({ item }) => {
            return (
              <StateCanalItem
                value={item.count}
                icon={item.icon}
                title={item.label}
              />
            );
          }}
          data={topCanals}
          horizontal
        />
      </FdbView>
    );
  };

  const renderChiffreDaffaire = () => {
    return (
      <FdbView>
        <FdbView row ai="center" jc="space-between" my={10}>
          <BoldText light fz={18}>
          Chiffre d'affaires par canal
        </BoldText>
        </FdbView>
        <FdbView style={{ marginVertical: 5, marginBottom: 20 }}>
        <FdbFlatList
          bounces={false}
          keyField="id"
          contentContainerStyle={{}}
          showsHorizontalScrollIndicator={false}
          keyExtractor={(_, index) => String(index)}
          ItemSeparatorComponent={() => <FdbView style={{ width: 10 }} />}
            renderItem={({ item }) => (
              <StateItem
                value={formatAmount(item.ca)}
                icon={item.icon}
                title={item.label}
              />
            )}
          data={topCanals}
          horizontal
        />
        </FdbView>
      </FdbView>
    );
  };

  return {
    renderCanals,
    renderChiffreDaffaire,
  };
}

type DashboardDateFilterType = "today" | "week" | "month" | "year";

function useMinMaxFilter() {
  const colors = useTc();
  const [active, setActive] = useState<DashboardDateFilterType | undefined>(
    undefined
  );
  const [items] = useState(["Aujourd'hui", "Semaine", "Mois", "Année"]);
  const [date, setDate] = useState<{ min?: string; max?: string }>({
    min: "",
    max: "",
  });

  const renderFilter = () => {
    return (
      <FdbView
        mb={10}
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          zIndex: 1000,
          backgroundColor: "#FFF",
          shadowColor: "#000",
          shadowOffset: {
            width: 0,
            height: 2,
          },
          shadowOpacity: 0.15,
          shadowRadius: 3.84,
          paddingBottom: 10,
        }}
      >
        <DashboardDateFilter
          active={active}
          onPress={(newActive) => {
            setActive(newActive);
            if (newActive === "today") {
              const date = moment();
              setDate({
                min: date.format("YYYY-MM-DD"),
                max: date.format("YYYY-MM-DD"),
              });
            } else {
              const start = moment().startOf(newActive);
              const end = moment().endOf(newActive);
              setDate({
                min: start.format("YYYY-MM-DD"),
                max: end.format("YYYY-MM-DD"),
              });
            }
          }}
        />
        <FdbView row ai="center" jc="center" mt={5}>
          <FdbView flex>
            <InputForm
              date
              value={date.min}
              minimumDate={getSafeMinimumDate()}
              maximumDate={getSafeMaximumDate()}
              onChange={(date) => {
                // Protection contre le bug iOS du 1er janvier 1970
                if (!isValidDate(date)) {
                  console.warn("📅 Date début dashboard invalide ignorée");
                  return;
                }
                
                setActive(undefined);
                setDate((old) => {
                  if (old.max && moment(old.max) < moment(date)) {
                    return { min: date, max: "" };
                  }
                  return { min: date, max: old.max };
                });
              }}
              placeholderTextColor={"#000"}
              placeholder="Date début"
              minHeight={50}
              maxHeight={50}
              inputContainerStyle={{
                borderTopWidth: 0,
                borderLeftWidth: 0,
                borderRightWidth: 0,
              }}
              inputStyle={{ fontSize: 12, fontWeight: "500" }}
              rightIcon={
                <Image
                  source={require("../../assets/icons/calendrier.png")}
                  style={{
                    width: 22,
                    height: 22,
                  }}
                />
              }
            />
          </FdbView>
          <FdbView mx={5}>
            <MyIcon color="#051B44" name="right" type="antdesign" />
          </FdbView>
          <FdbView style={{ flex: 1 }}>
            <InputForm
              date
              minimumDate={date.min ? moment(date.min).toDate() : getSafeMinimumDate()}
              onChange={(date) => {
                // Protection contre le bug iOS du 1er janvier 1970
                if (!isValidDate(date)) {
                  console.warn("📅 Date fin dashboard invalide ignorée");
                  return;
                }
                
                setActive(undefined);
                setDate((old) => ({ ...old, max: date }));
              }}
              value={date.max}
              minHeight={50}
              placeholderTextColor={"#000"}
              placeholder="Date fin"
              maxHeight={50}
              inputContainerStyle={{
                borderTopWidth: 0,
                borderLeftWidth: 0,
                borderRightWidth: 0,
              }}
              inputStyle={{ fontSize: 12, fontWeight: "500" }}
              rightIcon={
                <Image
                  source={require("../../assets/icons/calendrier.png")}
                  style={{
                    width: 22,
                    height: 22,
                  }}
                />
              }
            />
          </FdbView>

          {!!(date.min || date.max) && (
            <TouchableOpacity
              onPress={() => {
                setActive(undefined);
                setDate({ min: "", max: "" });
              }}
              style={{ padding: 10 }}
            >
              <MaterialIcons
                name="close"
                size={28}
                color={colors.error}
              />
            </TouchableOpacity>
          )}
        </FdbView>
      </FdbView>
    );
  };

  return {
    renderFilter,
    setDate,
    active,
    date_debut: date.min ? moment(date.min).format("DD-MM-YYYY") : undefined,
    date_fin: date.max ? moment(date.max).format("DD-MM-YYYY") : undefined,
  };
}

function StatChart({
  data,
  active,
  date_debut,
  date_fin,
}: {
  data?: Dashboard;
  active: DashboardDateFilterType | string;
  date_debut?: string;
  date_fin?: string;
}) {
  const { statsVendeur, isLoading, error, refetchStats } = useStatistiques(
    date_debut,
    date_fin
  );

  // --- Utilitaires ---
  const viewportWidth = screenWidth - 70;
  const MS = 24 * 60 * 60 * 1000;
  const jsDayToMon0 = (jsDay: number) => (jsDay + 6) % 7;
  const rotateLeft = <T,>(arr: T[], offset: number): T[] => {
    if (!arr || arr.length === 0) return arr;
    const k = ((offset % arr.length) + arr.length) % arr.length;
    return [...arr.slice(k), ...arr.slice(0, k)];
  };
  const daysFr = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
  const monthNamesShortFr = [
    "Jan","Fév","Mar","Avr","Mai","Juin","Juil","Août","Sep","Oct","Nov","Déc"
  ];

  const parseDDMMYYYY = (s: string) => {
    const [d, m, y] = s.split("-").map((x) => parseInt(x, 10));
    return new Date(y, m - 1, d);
  };
  const fmtDD = (d: Date) => String(d.getDate()).padStart(2, "0");
  const fmtMM = (d: Date) => String(d.getMonth() + 1).padStart(2, "0");
  const fmtYYYY = (d: Date) => String(d.getFullYear());
  const fmtDDMM = (d: Date) => `${fmtDD(d)}/${fmtMM(d)}`;
  const fmtMMYYYY = (d: Date) => `${fmtMM(d)}/${fmtYYYY(d)}`;
  const addDays = (d: Date, n: number) => new Date(d.getTime() + n * MS);
  const monthEnd = (d: Date) => new Date(d.getFullYear(), d.getMonth() + 1, 0);

  // Estimation largeur labels
  const CHAR_PX = Platform.OS === "web" ? 8 : 7;
  const estimateLabelWidth = (label: string) => CHAR_PX * label.length + 16;
  const computeChartWidth = (labels: string[]) => {
    const barMinPx = 28;
    const perLabelPx = Math.max(
      barMinPx,
      Math.min(110, Math.max(...labels.map(estimateLabelWidth)))
    );
    return Math.max(viewportWidth, Math.ceil(labels.length * perLabelPx));
  };
  const computeCharBudget = (labels: string[]) => {
    const perLabelPx = Math.max(
      28,
      Math.min(110, Math.max(...labels.map(estimateLabelWidth)))
    );
    const budget = Math.floor((perLabelPx - 10) / CHAR_PX);
    return Math.max(3, budget);
  };
  const formatTickLabelFactory = (charBudget: number) => (label: string) => {
    if (!label) return label;
    if (label.length <= charBudget) return label;

    const mmYYYY = label.match(/^(\d{2})\/(\d{4})$/);
    if (mmYYYY) {
      const mm = mmYYYY[1];
      const yy2 = mmYYYY[2].slice(2);
      const compact = `${mm}/${yy2}`;
      if (compact.length <= charBudget) return compact;
      return mm;
    }
    const ddDD = label.match(/^(\d{2})\/(\d{2})$/);
    if (ddDD) {
      if (label.length <= charBudget) return label;
      return `${ddDD[1]}…`;
    }
    const tq = label.match(/^T(\d) (\d{4})$/);
    if (tq) {
      const compact = `T${tq[1]}'${tq[2].slice(2)}`;
      if (compact.length <= charBudget) return compact;
      return `T${tq[1]}`;
    }
    return label.slice(0, Math.max(1, charBudget - 1)) + "…";
  };

  // --- Séries depuis commandes (uniquement pour petites plages) ---
  const eligibleOrders: Order[] = React.useMemo(() => {
    if (!data?.orders?.length) return [];
    return data.orders.filter((o) => {
      const notCancelled = o.statut !== "ANNULE";
      const isPaid = o.paid_statut === "payée" || o.paid_statut === "partiellement payée";
      const isOffline = (o as any).offline === true;
      const isCash = (o as any).mode_de_paiement === "CASH";
      return notCancelled && (isPaid || isOffline || isCash);
    });
  }, [data?.orders]);

  const getOrderMoment = (o: Order) =>
    moment(o.date_de_reception || (o as any).date_reglement || o.created_at);

  const sumOrdersBetweenInclusive = (start: Date, end: Date) => {
    if (!eligibleOrders.length) return 0;
    const mStart = moment(start).startOf("day");
    const mEnd = moment(end).endOf("day");
    let total = 0;
    for (const o of eligibleOrders) {
      const od = getOrderMoment(o);
      if (od.isBetween(mStart, mEnd, "millisecond", "[]")) {
        total += Number(o.montant_total_apres_remise || 0);
      }
    }
    return total;
  };

  const buildDailySeries = (start: Date, end: Date) => {
    const labels: string[] = [];
    const values: number[] = [];
    for (let d = new Date(start.getTime()); d.getTime() <= end.getTime(); d = addDays(d, 1)) {
      labels.push(fmtDDMM(d));
      values.push(sumOrdersBetweenInclusive(d, d));
    }
    return { labels, values };
  };

  const buildWeeklySeries = (start: Date, end: Date) => {
    const labels: string[] = [];
    const values: number[] = [];
    let cursor = new Date(start.getTime());
    while (cursor.getTime() <= end.getTime()) {
      const bucketStart = new Date(cursor.getTime());
      const bucketEnd = addDays(bucketStart, 6);
      const cappedEnd = bucketEnd.getTime() > end.getTime() ? end : bucketEnd;
      labels.push(`${fmtDD(bucketStart)}/${fmtDD(cappedEnd)}`);
      values.push(sumOrdersBetweenInclusive(bucketStart, cappedEnd));
      cursor = addDays(cappedEnd, 1);
    }
    return { labels, values };
  };

  const buildMonthlySeries = (start: Date, end: Date) => {
    const labels: string[] = [];
    const values: number[] = [];
    let cursor = new Date(start.getFullYear(), start.getMonth(), 1);
    while (cursor.getTime() <= end.getTime()) {
      const thisMonthStart = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
      const thisMonthEnd = monthEnd(cursor);
      const bucketStart = thisMonthStart.getTime() < start.getTime() ? start : thisMonthStart;
      const bucketEnd = thisMonthEnd.getTime() > end.getTime() ? end : thisMonthEnd;
      labels.push(fmtMMYYYY(cursor));
      values.push(sumOrdersBetweenInclusive(bucketStart, bucketEnd));
      cursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1);
    }
    return { labels, values };
  };

  const buildQuarterlySeries = (start: Date, end: Date) => {
    const labels: string[] = [];
    const values: number[] = [];
    const quarterStart = (y: number, q: number) => new Date(y, (q - 1) * 3, 1);
    const quarterEnd = (y: number, q: number) => new Date(y, q * 3, 0);
    for (let year = start.getFullYear(); year <= end.getFullYear(); year++) {
      for (let q = 1; q <= 4; q++) {
        const qStart = quarterStart(year, q);
        const qEnd = quarterEnd(year, q);
        const bucketStart = qStart.getTime() < start.getTime() ? start : qStart;
        const bucketEnd = qEnd.getTime() > end.getTime() ? end : qEnd;
        if (bucketStart.getTime() > bucketEnd.getTime()) continue;
        labels.push(`T${q} ${year}`);
        // borne de fin corrigée
        values.push(sumOrdersBetweenInclusive(bucketStart, bucketEnd));
      }
    }
    return { labels, values };
  };

  // --- Rafraîchissement ---
  React.useEffect(() => {
    refetchStats();
    const interval = setInterval(() => {
      refetchStats();
    }, 10000);
    return () => clearInterval(interval);
  }, [active, date_debut, date_fin, refetchStats]);

  // --- États ---
  if (isLoading) {
    return (
      <FdbView style={{ marginVertical: 15 }}>
        <BoldText light fz={18}>Chargement des statistiques...</BoldText>
      </FdbView>
    );
  }
  if (error) {
    return (
      <FdbView>
        <BoldText light fz={18} mt={15} mb={10} color="error">
          Erreur lors du chargement des statistiques
        </BoldText>
      </FdbView>
    );
  }
  if (!statsVendeur) {
    return (
      <FdbView>
        <BoldText light fz={18} mb={15} mt={15}>
          Aucune donnée statistique disponible
        </BoldText>
      </FdbView>
    );
  }

  // --- Choix période/labels/data ---
  let period = statsVendeur.année;
  let labelsToUse: string[] = [];
  let titleLabel = "";

  const makeHourlyLabels = () =>
    Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, "0")}h`);

  if (date_debut && date_fin) {
    const startDate = parseDDMMYYYY(date_debut);
    const endDate = parseDDMMYYYY(date_fin);
    const diffDaysInc = Math.floor((endDate.getTime() - startDate.getTime()) / MS) + 1;

    if (diffDaysInc === 1) {
      period = statsVendeur.jour;
      labelsToUse = makeHourlyLabels();
      titleLabel = `Évolution des ventes (${date_debut}) - Horaire`;

    } else if (diffDaysInc >= 2 && diffDaysInc <= 7) {
      period = statsVendeur.semaine;
      const jsStart = startDate.getDay();
      const startIdxMon0 = jsDayToMon0(jsStart);
      const rotatedData7 = rotateLeft(period.data, startIdxMon0);
      const slicedData = rotatedData7.slice(0, diffDaysInc);
      labelsToUse = Array.from({ length: diffDaysInc }, (_, i) => {
        const d = addDays(startDate, i);
        const dayName = daysFr[jsDayToMon0(d.getDay())];
        const dayNumber = d.getDate();
        return `${dayName} ${dayNumber}`;
      });
      period = { ...period, data: slicedData };
      titleLabel = `Évolution des ventes (${date_debut} → ${date_fin})`;

    } else if (diffDaysInc > 7 && diffDaysInc <= 15) {
      // on s'appuie sur la série "journalier" backend
      const dailyBlock = statsVendeur.jour;
      const isDailyFromApi =
        Array.isArray(dailyBlock?.labels) &&
        dailyBlock.labels.length === diffDaysInc &&
        typeof dailyBlock.labels[0] === "string" &&
        dailyBlock.labels[0].includes("/");

      if (isDailyFromApi) {
        period = dailyBlock as any;
        labelsToUse = dailyBlock.labels;
      } else {
        const daily = buildDailySeries(startDate, endDate);
        period = { label: "Évolution des ventes (Journalier)", data: daily.values, labels: daily.labels } as any;
        labelsToUse = daily.labels;
      }
      titleLabel = `Évolution des ventes (${date_debut} → ${date_fin})`;

    } else if (diffDaysInc > 15 && diffDaysInc <= 62) {
      // Mois complet -> backend "mois", sinon -> hebdo glissant backend "semaine"
      const sameMonth =
        startDate.getFullYear() === endDate.getFullYear() &&
        startDate.getMonth() === endDate.getMonth();
      const isFullMonth =
        sameMonth &&
        startDate.getDate() === 1 &&
        endDate.getDate() === monthEnd(startDate).getDate();

      if (isFullMonth && statsVendeur?.mois?.data?.length) {
        period = statsVendeur.mois;
        labelsToUse = period.labels;
      } else {
        period = statsVendeur.semaine;
        labelsToUse = period.labels;
      }
      titleLabel = `Évolution des ventes (${date_debut} → ${date_fin})`;

    } else if (diffDaysInc > 62 && diffDaysInc <= 370) {
      // Année / quasi-année
      const sameYear = startDate.getFullYear() === endDate.getFullYear();
      const isFullYear =
        sameYear &&
        startDate.getMonth() === 0 &&
        startDate.getDate() === 1 &&
        endDate.getMonth() === 11 &&
        endDate.getDate() === monthEnd(endDate).getDate();

      if (isFullYear && statsVendeur?.année?.data?.length === 12) {
        // Année calendaire complète -> backend mois
        period = statsVendeur.année;
        labelsToUse = period.labels;

      } else if (sameYear && statsVendeur?.année?.data?.length === 12) {
        // Même année mais plage partielle -> on masque les mois hors plage
        const startM = startDate.getMonth();
        const endM = endDate.getMonth();
        const masked = statsVendeur.année.data.map((v, i) =>
          i < startM || i > endM ? 0 : v
        );
        period = {
          label: "Évolution des ventes (Année - plage sélectionnée)",
          data: masked,
          labels: statsVendeur.année.labels,
        } as any;
        labelsToUse = period.labels;

      } else if (statsVendeur?.année?.data?.length === 12) {
        // *** NOUVEAU *** : plage traverse l'année mais <= 12 mois
        // On dérive les TRIMESTRES à partir des 12 mois backend (année de départ)
        const y = startDate.getFullYear();
        const monthly = (statsVendeur.année.data as number[]) || [];
        const q = [0, 0, 0, 0];
        for (let m = 0; m < 12; m++) {
          q[Math.floor(m / 3)] += Number(monthly[m] || 0);
        }
        period = {
          label: `Évolution des ventes (Trimestriel ${y})`,
          data: q,
          labels: [`T1 ${y}`, `T2 ${y}`, `T3 ${y}`, `T4 ${y}`],
        } as any;
        labelsToUse = period.labels;

      } else {
        // Fallback rarissime
        const quarterly = buildQuarterlySeries(startDate, endDate);
        period = {
          label: "Évolution des ventes (Trimestriel)",
          data: quarterly.values,
          labels: quarterly.labels,
        } as any;
        labelsToUse = period.labels;
      }
      titleLabel = `Évolution des ventes (${date_debut} → ${date_fin})`;

    } else {
      const quarterly = buildQuarterlySeries(startDate, endDate);
      if (eligibleOrders.length) {
        labelsToUse = quarterly.labels;
        period = { label: "Évolution des ventes (Trimestriel)", data: quarterly.values, labels: quarterly.labels } as any;
      } else {
        period = statsVendeur.année;
        labelsToUse = monthNamesShortFr;
      }
      titleLabel = `Évolution des ventes (${date_debut} → ${date_fin})`;
    }

  } else {
    switch (active) {
      case "today":
        period = statsVendeur.jour;
        break;
      case "week":
        period = statsVendeur.semaine;
        break;
      case "month":
        period = statsVendeur.mois;
        break;
      case "year":
      default:
        period = statsVendeur.année;
        break;
    }
    labelsToUse = period.labels;
    titleLabel = period.label;
  }

  if (labelsToUse.length === 0) labelsToUse = period.labels;

  // --- Affichage des labels ---
  const chartWidth = computeChartWidth(labelsToUse);
  const needsScroll = chartWidth > viewportWidth;
  // Augmenter légèrement la taille globale des labels
  const labelFontSize = labelsToUse.length > 10 || labelsToUse.some(l => l.length > 6) ? 11 : 12;
  const verticalLabelRotation = labelsToUse.length > 8 || labelsToUse.some(l => l.length > 7) ? 0 : 0;
  const charBudget = computeCharBudget(labelsToUse);
  const formatXLabel = formatTickLabelFactory(charBudget);
  
  // Fonction améliorée pour formater les valeurs Y avec des espaces
  const formatYLabel = (value: string | number) => {
    const num = Number(value);
    if (!isFinite(num)) return String(value);
    
    // Arrondir la valeur
    const rounded = Math.round(num);
    
    // Convertir en string et ajouter des espaces tous les 3 chiffres
    return String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  };

  // --- Chart config ---
  const chartConfig = {
    backgroundColor: "#fff",
    backgroundGradientFrom: "#fff",
    backgroundGradientTo: "#fff",
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(255, 140, 0, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: { borderRadius: 10 },
    propsForDots: { r: "4", strokeWidth: "2", stroke: "orange" },
    propsForLabels: { fontSize: labelFontSize },
    // Formateur personnalisé pour les valeurs Y
    formatYLabel: (value: string) => {
      const num = Number(value);
      if (!isFinite(num)) return value;
      const rounded = Math.round(num);
      return String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    },
  };

  const chartData = {
    labels: labelsToUse,
    datasets: [
      { data: period.data, color: (opacity = 1) => `rgba(255, 140, 0, ${opacity})` },
    ],
  };

  return (
    <FdbView style={{ marginVertical: -15, paddingHorizontal: 2 }}>
      <BoldText light fz={18} mt={40}>
        {titleLabel}
      </BoldText>

      <FdbView style={{ marginBottom: 20 }}>
        {needsScroll ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <FdbView style={{ height: 220 }}>
              <LazyWrapper>
                <LazyBarChart
                data={chartData}
                width={chartWidth}
                height={180}
                chartConfig={chartConfig}
                yAxisLabel=""
                yAxisSuffix=""
                verticalLabelRotation={verticalLabelRotation}
                style={{ marginVertical: 8, borderRadius: 16 }}
              />
              </LazyWrapper>
            </FdbView>
          </ScrollView>
        ) : (
          <FdbView
            style={{
              backgroundColor: "#F7F7F7",
              padding: 15,
              borderRadius: 10,
              height: 220,
            }}
          >
            <LazyWrapper>
              <LazyBarChart
              data={chartData}
              width={viewportWidth}
              height={180}
              chartConfig={chartConfig}
              yAxisLabel=""
              yAxisSuffix=""
              verticalLabelRotation={verticalLabelRotation}
              style={{ marginVertical: 8, borderRadius: 16 }}
            />
            </LazyWrapper>
          </FdbView>
        )}
      </FdbView>
    </FdbView>
  );
}

function useGroupedExpenses(date_debut?: string, date_fin?: string) {
  const { expenses, lastUpdate } = useExpenseStore();
  const fetchExpenses = useExpenseStore((state) => state.fetchExpenses);
  const { expenseTypes } = useExpenseTypes();
  const [groupedExpenses, setGroupedExpenses] = useState(TypeDepense);

  useEffect(() => {
    fetchExpenses();
  }, [lastUpdate]);

  useEffect(() => {
    if (expenses?.length > 0) {
      let updatedExpenses = TypeDepense.map((type) => ({
        ...type,
        value: 0,
      }));
      // Pour les types personnalisés
      const customTypes: {
        [key: string]: {
          label: string;
          value: number;
          type: string;
          image: any;
        };
      } = {};

      const filteredExpenses = expenses.filter((expense) => {
        const expenseDate = moment(
          expense.date_ajout_personnalise || expense.created_at
        );
        if (date_debut && date_fin) {
          // Si on a une plage de dates
          const start = moment(date_debut, "DD-MM-YYYY");
          const end = moment(date_fin, "DD-MM-YYYY");
          return expenseDate.isBetween(start, end, "day", "[]");
        } else if (date_debut) {
          // Si on a seulement une date de début
          const start = moment(date_debut, "DD-MM-YYYY");
          return expenseDate.isSame(start, "day");
        } else if (date_fin) {
          // Si on a seulement une date de fin
          const end = moment(date_fin, "DD-MM-YYYY");
          return expenseDate.isSame(end, "day");
        }
        return true;
      });

      const getMeta = (value: string) => {
        const found = expenseTypes.find((t) => t.value === value);

        // Fonction pour obtenir l'icône appropriée avec gestion d'erreur robuste
        const getIconForType = (typeValue: string) => {
          try {
            // Utiliser la nouvelle configuration d'images
            const standardIcon = getExpenseTypeImage(typeValue);
            if (standardIcon) {
              return standardIcon;
            }

            // Si c'est un type personnalisé, utiliser la fonction de validation
            if (found?.icon) {
              return getSafeImage(
                found.icon,
                // require("../../assets/icons/autre.png")
                getAutreCanalIcon()
              );
            }

            // Par défaut, utiliser l'icône "autre"
            return getAutreCanalIcon();
          } catch (error) {
            console.warn(
              `Erreur lors du chargement de l'icône pour ${typeValue}:`,
              error
            );
            // En cas d'erreur, retourner l'icône "autre"
            // return require("../../assets/icons/autre.png");
            return getAutreCanalIcon();
          }
        };

        return {
          label: found?.label ?? value,
          image: getIconForType(value),
        };
      };

      filteredExpenses.forEach((expense) => {
        const expenseType =
          expense.type === "autre" && expense.custom_type
            ? expense.custom_type
            : expense.type;

        const { label, image } = getMeta(expenseType);

        const expenseAmount = parseFloat(expense.amount);
        if (!isNaN(expenseAmount)) {
          // Vérifier si c'est un type standard (existe dans TypeDepense)
          const standardTypeIndex = updatedExpenses.findIndex(
            (item) => item.type === expenseType
          );

          if (standardTypeIndex !== -1) {
            // C'est un type standard
            updatedExpenses[standardTypeIndex].value += expenseAmount;
          } else {
            // C'est un type personnalisé (pas dans TypeDepense)
            if (!customTypes[expenseType]) {
              customTypes[expenseType] = {
                label,
                value: 0,
                type: expenseType,
                image,
              };
            }
            customTypes[expenseType].value += expenseAmount;
          }
        }
      });

      // Fusionner les types standards et personnalisés
      setGroupedExpenses([
        ...updatedExpenses.filter((e) => e.value > 0),
        ...Object.values(customTypes),
      ]);
    } else {
      setGroupedExpenses(TypeDepense);
    }
  }, [expenses, date_debut, date_fin]);

  return groupedExpenses;
}

export function useDashboard(user: User) {
  const formatAmount = useFormatAmount();
  const { best_seller, stock_management } = useHasAccess();
  const { date_debut, date_fin, renderFilter, active } = useMinMaxFilter();

  // Visibilité individuelle des cartes sensibles
  const [sensitiveCardsVisibility, setSensitiveCardsVisibility] =
    React.useState<{ [key: string]: boolean }>({});

  // État global pour afficher/masquer toutes les cartes sensibles
  const [showAllSensitive, setShowAllSensitive] = React.useState(false);

  // Flag d’hydratation: empêche d’écraser le storage avant lecture initiale
  const [hydrated, setHydrated] = React.useState(false);

  // Clés de persistance par utilisateur
  const visibilityStorageKey = React.useMemo(
    () => (user?.slug ? `sensitive_visibility_${user.slug}` : `sensitive_visibility`),
    [user?.slug]
  );
  const globalVisibilityStorageKey = React.useMemo(
    () => (user?.slug ? `sensitive_visibility_all_${user.slug}` : `sensitive_visibility_all`),
    [user?.slug]
  );

  // Charger l'état persistant au montage
  React.useEffect(() => {
    let mounted = true;
    (async () => {
      const savedMap = await getItem(visibilityStorageKey, null);
      const savedAll = await getItem(globalVisibilityStorageKey, null);

      if (mounted && savedMap && typeof savedMap === "object") {
        setSensitiveCardsVisibility(savedMap);
      }
      if (mounted && typeof savedAll === "boolean") {
        setShowAllSensitive(savedAll);
      }

      // (optionnel) migration d’anciennes clés non namespacées
      // const legacyMap = await getItem('sensitive_visibility', null);
      // const legacyAll = await getItem('sensitive_visibility_all', null);
      // if (legacyMap && typeof legacyMap === 'object') {
      //   setSensitiveCardsVisibility(legacyMap);
      //   await setItem(visibilityStorageKey, legacyMap);
      // }
      // if (typeof legacyAll === 'boolean') {
      //   setShowAllSensitive(legacyAll);
      //   await setItem(globalVisibilityStorageKey, legacyAll);
      // }

      if (mounted) setHydrated(true);
    })();
    return () => {
      mounted = false;
    };
  }, [visibilityStorageKey, globalVisibilityStorageKey]);

  // Persister les changements (ne rien faire tant que pas hydraté)
  React.useEffect(() => {
    if (!hydrated) return;
    setItem(visibilityStorageKey, sensitiveCardsVisibility);
  }, [visibilityStorageKey, sensitiveCardsVisibility, hydrated]);

  React.useEffect(() => {
    if (!hydrated) return;
    setItem(globalVisibilityStorageKey, showAllSensitive);
  }, [globalVisibilityStorageKey, showAllSensitive, hydrated]);

  // Vérifier si l'utilisateur est un gérant (sous-vendeur)
  const isSubSeller = !!user?.proprietaire;

  let query: DashboardQuery = {
    slug: user?.slug,
  };
  if (date_fin) {
    query.date_fin = date_fin;
  }
  if (date_debut) {
    query.date_debut = date_debut;
  }
  //  Optimisation agressive du cache pour le dashboard
  const { data, isLoading, isFetching, refetch, error } =
    OrderApi.useDashboardQuery(query, {
      //  Options de cache ultra-optimisées pour le dashboard
      refetchOnMountOrArgChange: 300, // Refetch si les données ont plus de 5 minutes
      refetchOnFocus: false, // Évite les refetch automatiques
      refetchOnReconnect: false, // Pas de refetch automatique
      skip: false, // Ne pas skipper la requête
    });
  const { renderCanals, renderChiffreDaffaire } = useTopCanals(data);

  const redirectToOrders = (activeTab: number, status?: string) => {
    const params = new URLSearchParams();
    params.append("active", activeTab.toString());
    if (status) {
      params.append("status", status);
    }
    router.navigate(`/(tabs)/(orders)/?${params.toString()}`);
  };

  const redirectToProducts = () => {
    router.navigate(`/(tabs)/(products)/`);
  };
  const redirectToDepenses = () => {
    router.navigate(`/(tabs)/(modules)/depenses`);
  };

  // Basculer la visibilité d’une carte spécifique
  const toggleCardVisibility = (cardTitle: string) => {
    setSensitiveCardsVisibility((prev) => {
      const hasOverride = Object.prototype.hasOwnProperty.call(prev, cardTitle);
      const currentVisibility = hasOverride ? !!prev[cardTitle] : showAllSensitive;
      return {
        ...prev,
        [cardTitle]: !currentVisibility,
      };
    });
  };

  // Afficher/masquer toutes les cartes sensibles — persistance immédiate
  const toggleAllSensitiveValues = React.useCallback(async () => {
    const newShowAll = !showAllSensitive;

    // 1) MAJ UI
    setShowAllSensitive(newShowAll);
    setSensitiveCardsVisibility({}); // remove overrides pour suivre l’état global

    // 2) Persister immédiatement (couvre un unmount juste après)
    try {
      await setItem(globalVisibilityStorageKey, newShowAll);
      await setItem(visibilityStorageKey, {}); // propre mais facultatif
    } catch (_) {
      // les useEffect repersisteront si besoin
    }
  }, [showAllSensitive, globalVisibilityStorageKey, visibilityStorageKey]);

  // Résolution de visibilité: override individuel > global
  const resolveCardVisibility = React.useCallback(
    (title: string) => {
      return Object.prototype.hasOwnProperty.call(sensitiveCardsVisibility, title)
        ? !!sensitiveCardsVisibility[title]
        : showAllSensitive;
    },
    [sensitiveCardsVisibility, showAllSensitive]
  );

  let STATE: StateItemProps[] = [
    ...(isSubSeller
      ? []
      : [
          {
            icon: require("../../assets/icons/chiffre-affaire.png"),
            title: "Chiffre d'affaires",
            value: formatAmount(data?.ca ?? 0),
            isSensitive: true,
            isValueVisible: resolveCardVisibility("Chiffre d'affaires"),
            onToggleVisibility: () =>
              toggleCardVisibility("Chiffre d'affaires"),
          },
        ]),
    {
      icon: require("../../assets/icons/encaissement.png"),
      title: "Encaissements (E)",
      value: formatAmount(data?.encaissements ?? 0),
      isSensitive: true,
      isValueVisible: resolveCardVisibility("Encaissements (E)"),
      onToggleVisibility: () => toggleCardVisibility("Encaissements (E)"),
    },
    {
      icon: require("../../assets/icons/engrenange.png"),
      title: "Coût des produits vendus",
      value: formatAmount(data?.cout_total_produit ?? 0),
      isSensitive: true,
      isValueVisible: resolveCardVisibility("Coût des produits vendus"),
      onToggleVisibility: () =>
        toggleCardVisibility("Coût des produits vendus"),
    },
    {
      icon: require("../../assets/icons/decroissant.png"),
      title: "Dépenses (D)",
      value: formatAmount(data?.total_depenses ?? 0),
      onPress: () => redirectToDepenses(),
      isSensitive: true,
      isValueVisible: resolveCardVisibility("Dépenses (D)"),
      onToggleVisibility: () => toggleCardVisibility("Dépenses (D)"),
    },
    {
      icon: require("../../assets/icons/marge-beneficier.png"),
      title: "Marge = CA - Coût",
      value: formatAmount(data?.benefice_net ?? 0),
      isSensitive: true,
      isValueVisible: resolveCardVisibility("Marge = CA - Coût"),
      onToggleVisibility: () => toggleCardVisibility("Marge = CA - Coût"),
    },
    {
      icon: require("../../assets/icons/porte-monnaie.png"),
      title: "Caisse = E - D",
      value: formatAmount(data?.caisse ?? 0),
      isSensitive: true,
      isValueVisible: resolveCardVisibility("Caisse = E - D"),
      onToggleVisibility: () => toggleCardVisibility("Caisse = E - D"),
    },
    {
      icon: require("../../assets/icons/livraison-rapide.png"),
      title: "Nouvelles Commandes",
      value: data?.nb_nouvelle_commande ?? 0,
      onPress: () => {
        redirectToOrders(0, "NOUVELLE_COMMANDE");
      },
    },
    {
      icon: require("../../assets/icons/livraison-rapide.png"),
      title: "Commandes en cours",
      value: data?.commande_en_cours ?? 0,
      onPress: () => {
        redirectToOrders(0, "EN_COURS");
      },
    },
    {
      icon: require("../../assets/icons/impaye.png"),
      title: "Commandes Impayées",
      value: data?.commandes_non_payees ?? 0,
      onPress: () => {
        redirectToOrders(3);
      },
    },
    {
      icon: require("../../assets/icons/total_products.png"),
      title: "Nombre D'articles en stock",
      value: data?.quantite_totale_stock ?? 0,
      onPress: () => redirectToProducts(),
    },
    {
      icon: require("../../assets/icons/logistique.png"),
      title: "Valeur Du Stock",
      value: formatAmount(data?.valeur_stock ?? 0),
      isSensitive: true,
      isValueVisible: resolveCardVisibility("Valeur Du Stock"),
      onToggleVisibility: () => toggleCardVisibility("Valeur Du Stock"),
    },
    {
      icon: require("../../assets/icons/total_products.png"),
      title: "Nombre de produits",
      value: data?.total_produits ?? 0,
      onPress: () => redirectToProducts(),
    },
  ];

  if (isTablet()) {
    STATE = [
      ...(isSubSeller
        ? []
        : [
            {
              icon: require("../../assets/icons/chiffre-affaire.png"),
              title: "Chiffre d'affaires",
              value: formatAmount(data?.ca ?? 0),
              isSensitive: true,
              isValueVisible:
                resolveCardVisibility("Chiffre d'affaires"),
              onToggleVisibility: () =>
                toggleCardVisibility("Chiffre d'affaires"),
            },
          ]),
      {
        icon: require("../../assets/icons/engrenange.png"),
        title: "Coût des produits vendus",
        value: formatAmount(data?.cout_total_produit ?? 0),
        isSensitive: true,
        isValueVisible: resolveCardVisibility("Coût des produits vendus"),
        onToggleVisibility: () =>
          toggleCardVisibility("Coût des produits vendus"),
      },
      {
        icon: require("../../assets/icons/marge-beneficier.png"),
        title: "Marge = CA - Coût",
        value: formatAmount(data?.benefice_net ?? 0),
        isSensitive: true,
        isValueVisible: resolveCardVisibility("Marge = CA - Coût"),
        onToggleVisibility: () => toggleCardVisibility("Marge = CA - Coût"),
      },
      {
        icon: require("../../assets/icons/livraison-rapide.png"),
        title: "Nouvelles Commandes",
        value: data?.nb_nouvelle_commande ?? 0,
        onPress: () => {
          redirectToOrders(0);
        },
      },
      {
        icon: require("../../assets/icons/encaissement.png"),
        title: "Encaissements (E)",
        value: formatAmount(data?.encaissements ?? 0),
        isSensitive: true,
        isValueVisible: resolveCardVisibility("Encaissements (E)"),
        onToggleVisibility: () => toggleCardVisibility("Encaissements (E)"),
      },
      {
        icon: require("../../assets/icons/decroissant.png"),
        title: "Dépenses (D)",
        value: formatAmount(data?.total_depenses ?? 0),
        onPress: () => redirectToDepenses(),
        isSensitive: true,
        isValueVisible: resolveCardVisibility("Dépenses (D)"),
        onToggleVisibility: () => toggleCardVisibility("Dépenses (D)"),
      },
      {
        icon: require("../../assets/icons/porte-monnaie.png"),
        title: "Caisse = E - D",
        value: formatAmount(data?.caisse ?? 0),
        isSensitive: true,
        isValueVisible: resolveCardVisibility("Caisse = E - D"),
        onToggleVisibility: () => toggleCardVisibility("Caisse = E - D"),
      },
      {
        icon: require("../../assets/icons/livraison-rapide.png"),
        title: "Commandes en cours",
        value: data?.commande_en_cours ?? 0,
        onPress: () => {
          redirectToOrders(0, "EN_COURS");
        },
      },
      {
        icon: require("../../assets/icons/total_products.png"),
        title: "Nombre de produits",
        value: data?.total_produits ?? 0,
        onPress: () => redirectToProducts(),
      },
      {
        icon: require("../../assets/icons/total_products.png"),
        title: "Nombre D'articles en stock",
        value: data?.quantite_totale_stock ?? 0,
        onPress: () => redirectToProducts(),
      },
      {
        icon: require("../../assets/icons/logistique.png"),
        title: "Valeur Du Stock",
        value: formatAmount(data?.valeur_stock ?? 0),
        isSensitive: true,
        isValueVisible: resolveCardVisibility("Valeur Du Stock"),
        onToggleVisibility: () => toggleCardVisibility("Valeur Du Stock"),
      },
      {
        icon: require("../../assets/icons/impaye.png"),
        title: "Commandes Impayées",
        value: data?.commandes_non_payees ?? 0,
        onPress: () => {
          redirectToOrders(3);
        },
      },
    ];
  }

  const renderTypeDepense = () => {
    const { expenses, lastUpdate } = useExpenseStore();
    const groupedExpenses = useGroupedExpenses(date_debut, date_fin);
    const formatAmount = useFormatAmount();
    const sortedExpenses = [...groupedExpenses].sort(
      (a, b) => b.value - a.value
    );
    return (
      <FdbView style={{ marginVertical: 5, marginBottom: 20 }}>
        <FdbFlatList
          bounces={false}
          keyField="id"
          contentContainerStyle={{}}
          showsHorizontalScrollIndicator={false}
          keyExtractor={(_, index) => String(index)}
          ItemSeparatorComponent={() => <FdbView style={{ width: 10 }} />}
          renderItem={({ item }) => (
            <StateItem
              value={formatAmount(item.value)}
              icon={item.image}
              title={item.label}
            />
          )}
          data={sortedExpenses}
          horizontal
        />
      </FdbView>
    );
  };

  const loading = isLoading || isFetching;

  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
    }, TIMEOUT);
    return () => clearInterval(interval);
  }, []);

  const render = () => {
    const isWeb = Platform.OS === "web";

    return {
      filterComponent: (
        <FdbView
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            zIndex: 1000,
            backgroundColor: "#FFF",
            shadowColor: "#000",
            shadowOffset: {
              width: 0,
              height: 2,
            },
            shadowOpacity: 0.15,
            shadowRadius: 3.84,
          }}
        >
          {renderFilter()}
        </FdbView>
      ),
      content: (
        <FdbView>
          {/* Contrôle global pour afficher/masquer toutes les valeurs sensibles */}
          <FdbView
            style={{
              flexDirection: "row",
              justifyContent: "center",
              paddingHorizontal: 10,
              paddingVertical: 5,
              marginBottom: 10,
            }}
          >
            <GlobalSensitiveToggle
              showAllSensitive={showAllSensitive}
              onToggle={toggleAllSensitiveValues}
            />
          </FdbView>

          {isWeb ? (
            <FdbView style={{ flexDirection: "column", gap: 15 }}>
              {STATE.reduce((rows: StateItemProps[][], item, index) => {
                if (index % 4 === 0) {
                  rows.push([item]);
                } else {
                  rows[rows.length - 1].push(item);
                }
                return rows;
              }, []).map((row, rowIndex) => (
                <FdbView
                  key={rowIndex}
                  row
                  ai="stretch"
                  style={{
                    gap: 5,
                    justifyContent: "space-between",
                  }}
                >
                  {row.map((state, index) => (
                    <StateItem
                      key={index}
                      {...state}
                    />
                  ))}
                </FdbView>
              ))}
            </FdbView>
          ) : (
            <FdbView
              row
              ai="stretch"
              style={{
                flexWrap: "wrap",
                gap: 5
              }}
            >
              {STATE.map((state, index) => (
                <StateItem key={index} {...state} />
              ))}
            </FdbView>
          )}

          <StatChart data={data} active={active || ""} date_debut={date_debut} date_fin={date_fin} />
          {renderCanals()}
          {!isSubSeller && renderChiffreDaffaire()}
          {best_seller && (
            <>
              <BoldText light fz={18} mt={15} mb={10}>
                Meilleures ventes
              </BoldText>
              <TopSells data={data?.dix_meilleurs_produits} />
            </>
          )}
          <FdbView row ai="center" jc="space-between" my={10}>
            <BoldText light fz={18}>
              Dépenses par type
            </BoldText>
            <TouchableComponent
              onPress={() => router.navigate("/(tabs)/(modules)/depenses")}
            >
              <BoldText fz={14} style={{ color: AppColors.primary }}>
                Voir plus
              </BoldText>
            </TouchableComponent>
          </FdbView>
          {renderTypeDepense()}
        </FdbView>
      ),
    };
  };

  return {
    data,
    render,
    loading,
    refetch,
    active,
    date_debut,
    date_fin,
    showAllSensitive,
    toggleAllSensitiveValues,
  };
}

type DashboardDateFilterProps = {
  active: DashboardDateFilterType | undefined;
  onPress: (active: DashboardDateFilterType) => void;
};

function DashboardDateFilter({ onPress, active }: DashboardDateFilterProps) {
  const [items] = useState(["Aujourd'hui", "Semaine", "Mois", "Année"]);
  const [values] = useState<DashboardDateFilterType[]>([
    "today",
    "week",
    "month",
    "year",
  ]);
  return (
    <FdbView
      row
      ai="stretch"
      py={2}
      px={2}
      bg="#F7F7F7"
      style={{ borderRadius: 15, overflow: "hidden" }}
    >
      {items.map((c, index) => (
        <DashboardDateFilterItem
          isLast={items.length - 1 === index}
          onPress={() => onPress(values[index])}
          key={c}
          title={c}
          active={values[index] === active}
        />
      ))}
    </FdbView>
  );
}

function DashboardDateFilterItem({
  title,
  active,
  isLast,
  onPress,
}: {
  title: string;
  active: boolean;
  isLast: boolean;
  onPress: () => void;
}) {
  return (
    <>
      <TouchableOpacity
        onPress={onPress}
        style={{
          flex: 1,
          alignItems: "center",
          backgroundColor: active ? "#FFF" : "transparent",
          paddingHorizontal: 5,
          paddingVertical: isTablet() ? 15 : 10,
          borderRadius: 10,
        }}
      >
        <BoldText ta="center" style={{ fontSize: 12 }}>
          {title}
        </BoldText>
      </TouchableOpacity>
      {!isLast && (
        <FdbView style={{ width: 2, marginHorizontal: 3 }} bg="#FFF" />
      )}
    </>
  );
}

export function useDashboardSeller(vendeur: User, showCanals = true) {
  const formatAmount = useFormatAmount();
  const { date_debut, date_fin, renderFilter } = useMinMaxFilter();

  // Visibilité individuelle des cartes sensibles
  const [sensitiveCardsVisibility, setSensitiveCardsVisibility] = React.useState<{ [key: string]: boolean }>({});

  // État global
  const [showAllSensitive, setShowAllSensitive] = React.useState(false);

  // Hydratation
  const [hydrated, setHydrated] = React.useState(false);

  // Clés par vendeur
  const visibilityStorageKey = React.useMemo(
    () => (vendeur?.slug ? `sensitive_visibility_${vendeur.slug}` : `sensitive_visibility`),
    [vendeur?.slug]
  );
  const globalVisibilityStorageKey = React.useMemo(
    () => (vendeur?.slug ? `sensitive_visibility_all_${vendeur.slug}` : `sensitive_visibility_all`),
    [vendeur?.slug]
  );

  // Lecture initiale
  React.useEffect(() => {
    let mounted = true;
    (async () => {
      const savedMap = await getItem(visibilityStorageKey, null);
      const savedAll = await getItem(globalVisibilityStorageKey, null);

      if (mounted && savedMap && typeof savedMap === "object") {
        setSensitiveCardsVisibility(savedMap);
      }
      if (mounted && typeof savedAll === "boolean") {
        setShowAllSensitive(savedAll);
      }

      // (optionnel) migration legacy:
      // const legacyMap = await getItem('sensitive_visibility', null);
      // const legacyAll = await getItem('sensitive_visibility_all', null);
      // if (legacyMap && typeof legacyMap === 'object') await setItem(visibilityStorageKey, legacyMap);
      // if (typeof legacyAll === 'boolean') await setItem(globalVisibilityStorageKey, legacyAll);

      if (mounted) setHydrated(true);
    })();
    return () => { mounted = false; };
  }, [visibilityStorageKey, globalVisibilityStorageKey]);

  // Persistance après hydratation
  React.useEffect(() => {
    if (!hydrated) return;
    setItem(visibilityStorageKey, sensitiveCardsVisibility);
  }, [visibilityStorageKey, sensitiveCardsVisibility, hydrated]);

  React.useEffect(() => {
    if (!hydrated) return;
    setItem(globalVisibilityStorageKey, showAllSensitive);
  }, [globalVisibilityStorageKey, showAllSensitive, hydrated]);

  // Query
  let query: DashboardQuery = {
    slug: vendeur?.slug,
  };
  if (date_fin) query.date_fin = date_fin;
  if (date_debut) query.date_debut = date_debut;

  const { data, refetch, isLoading, isFetching } =
    OrderApi.useDashboardSellerQuery(query);

  const { renderCanals } = useTopCanals(data);

  const loading = isLoading || isFetching;

  const redirectToOrders = (activeTab: number, status?: string) => {
    const params = new URLSearchParams();
    params.append("active", activeTab.toString());
    if (status) params.append("status", status);
    router.navigate(`/(tabs)/(orders)/?${params.toString()}`);
  };

  // Basculer carte spécifique
  const toggleCardVisibility = (cardTitle: string) => {
    setSensitiveCardsVisibility((prev) => {
      const hasOverride = Object.prototype.hasOwnProperty.call(prev, cardTitle);
      const currentVisibility = hasOverride ? !!prev[cardTitle] : showAllSensitive;
      return {
        ...prev,
        [cardTitle]: !currentVisibility,
      };
    });
  };

  // Toggle global + persistance immédiate
  const toggleAllSensitiveValues = React.useCallback(async () => {
    const newShowAll = !showAllSensitive;

    setShowAllSensitive(newShowAll);
    setSensitiveCardsVisibility({});

    try {
      await setItem(globalVisibilityStorageKey, newShowAll);
      await setItem(visibilityStorageKey, {});
    } catch (_) {
      // noop
    }
  }, [showAllSensitive, globalVisibilityStorageKey, visibilityStorageKey]);

  // Résolution visibilité
  const resolveCardVisibility = React.useCallback(
    (title: string) => {
      const result = Object.prototype.hasOwnProperty.call(sensitiveCardsVisibility, title)
        ? !!sensitiveCardsVisibility[title]
        : showAllSensitive;
      return result;
    },
    [sensitiveCardsVisibility, showAllSensitive]
  );

  let STATE: StateItemProps[] = [
    {
      icon: require("../../assets/icons/encaissement.png"),
      title: "Encaissements (E)",
      value: formatAmount(data?.encaissements ?? 0),
      isSensitive: true,
      isValueVisible: resolveCardVisibility("Encaissements (E)"),
      onToggleVisibility: () => toggleCardVisibility("Encaissements (E)"),
    },
    {
      icon: require("../../assets/icons/livraison-rapide.png"),
      title: "Nouvelles Commandes",
      value: data?.nb_nouvelle_commande ?? 0,
      onPress: () => {
        redirectToOrders(0, "NOUVELLE_COMMANDE");
      },
    },
    {
      icon: require("../../assets/icons/decroissant.png"),
      title: "Dépenses (D)",
      value: formatAmount(data?.total_depenses ?? 0),
      isSensitive: true,
      isValueVisible: resolveCardVisibility("Dépenses (D)"),
      onToggleVisibility: () => toggleCardVisibility("Dépenses (D)"),
    },
    {
      icon: require("../../assets/icons/pending_orders.png"),
      title: "Commande en cours",
      value: data?.commande_en_cours ?? 0,
      onPress: () => {
        redirectToOrders(0, "EN_COURS");
      },
    },
    {
      icon: require("../../assets/icons/porte-monnaie.png"),
      title: "Caisse = (E - D)",
      value: formatAmount(data?.caisse ?? 0),
      isSensitive: true,
      isValueVisible: resolveCardVisibility("Caisse = (E - D)"),
      onToggleVisibility: () => toggleCardVisibility("Caisse = (E - D)"),
    },
    {
      icon: require("../../assets/icons/unpaid_orders.png"),
      title: "Commandes Impayées",
      value: data?.commandes_non_payees ?? 0,
      onPress: () => {
        redirectToOrders(3);
      },
    },
  ];

  if (isTablet()) {
    STATE = [
      {
        icon: require("../../assets/icons/encaissement.png"),
        title: "Encaissements (E)",
        value: formatAmount(data?.encaissements ?? 0),
        isSensitive: true,
        isValueVisible: resolveCardVisibility("Encaissements (E)"),
        onToggleVisibility: () => toggleCardVisibility("Encaissements (E)"),
      },
      {
        icon: require("../../assets/icons/decroissant.png"),
        title: "Dépenses (D)",
        value: formatAmount(data?.total_depenses ?? 0),
        isSensitive: true,
        isValueVisible: resolveCardVisibility("Dépenses (D)"),
        onToggleVisibility: () => toggleCardVisibility("Dépenses (D)"),
      },
      {
        icon: require("../../assets/icons/porte-monnaie.png"),
        title: "Caisse = (E - D)",
        value: formatAmount(data?.caisse ?? 0),
        isSensitive: true,
        isValueVisible: resolveCardVisibility("Caisse = (E - D)"),
        onToggleVisibility: () => toggleCardVisibility("Caisse = (E - D)"),
      },
      {
        icon: require("../../assets/icons/livraison-rapide.png"),
        title: "Nouvelles Commandes",
        value: data?.nb_nouvelle_commande ?? 0,
        onPress: () => {
          redirectToOrders(0);
        },
      },
      {
        icon: require("../../assets/icons/pending_orders.png"),
        title: "Commande en cours",
        value: data?.commande_en_cours ?? 0,
        onPress: () => {
          redirectToOrders(0, "EN_COURS");
        },
      },
      {
        icon: require("../../assets/icons/unpaid_orders.png"),
        title: "Commandes Impayées",
        value: data?.commandes_non_payees ?? 0,
        onPress: () => {
          redirectToOrders(3);
        },
      },
    ];
  }

  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
    }, TIMEOUT);
    return () => clearInterval(interval);
  }, []);

  const render = () => {
    return (
      <FdbView>
        <FdbView style={{ marginBottom: 10, padding: 0 }}>
          {renderFilter()}
        </FdbView>

        {/* Contrôle global */}
        <FdbView
          style={{
            flexDirection: "row",
            justifyContent: "center",
            paddingHorizontal: 10,
            paddingVertical: 5,
            marginBottom: 15,
            marginTop: 100,
          }}
        >
          <GlobalSensitiveToggle
            showAllSensitive={showAllSensitive}
            onToggle={toggleAllSensitiveValues}
          />
        </FdbView>

        {/* Autres cartes */}
        <FdbView style={{ flexDirection: "column", gap: 10 }}>
          {STATE.slice()
            .reduce((rows: StateItemProps[][], item, index) => {
              const itemsPerRow = Platform.OS === "web" ? 3 : 2;
              if (index % itemsPerRow === 0) {
                rows.push([item]);
              } else {
                rows[rows.length - 1].push(item);
              }
              return rows;
            }, [])
            .map((row, rowIndex) => (
              <FdbView
                key={rowIndex}
                row
                ai="stretch"
                jc="center"
                style={{
                  gap: Platform.OS === "web" ? 2 : 5,
                  marginTop: rowIndex === 0 ? 3 : -8,
                  marginBottom:
                    Platform.OS === "web"
                      ? rowIndex === 1
                        ? 25
                        : 2
                      : rowIndex === 2
                      ? 25
                      : 2,
                }}
              >
                {row.map((state, index) => (
                  <StateItem key={index} {...state} isManager={true} />
                ))}
              </FdbView>
            ))}
        </FdbView>
      </FdbView>
    );
  };

  return {
    loading,
    render,
    data,
    refetch,
    showAllSensitive,
    toggleAllSensitiveValues,
  };
}

