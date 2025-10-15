import { MaterialIcons } from '@expo/vector-icons';
import { FAB, SearchBar } from "@rneui/themed";
import { router, useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import moment from "moment";
import * as React from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Platform,
  SectionList,
  TouchableOpacity,
  View,
} from "react-native";
import { HeaderButtons } from "../(products)/detail-product";
import {
  FloatingButtonAction,
  FloatingButtonActionItem,
} from "../../../components/common";
import StackScreen from "../../../components/StackScreen";
import { FdbView } from "../../../components/Utils";
import { DIMENSIONS } from "../../../constants/constants";
import { useUser } from "../../../redux/root";
import { CustomModal, useCustomModal } from "../../../shared/CustomModal";
import { Empty } from "../../../shared/FdbFLatlist";
import { InputForm } from "../../../shared/Input";
import Loader from "../../../shared/Loader";
import MyIcon, { MyIconProps } from "../../../shared/MyIcon";
import { BoldText, NormalText } from "../../../shared/Texts";
import { AppColors, useTc, useThemeColors } from "../../../theme/theme";
import { Order } from "../../../types";
import {
  GroupedByDate,
  groupeByDate,
  usePaginatedQuery,
  useQuery,
} from "../../../utils/api/common.api";
import { OrderApi } from "../../../utils/api/order.api";
import { getSafeMaximumDate, getSafeMinimumDate, isValidDate } from "../../../utils/date-validation";
import { useDownloadFile } from "../../../utils/download";
import { useFormatAmount } from "../../../utils/formatter";
import {
  getCommonFdbCommonProps,
  isTablet,
  useHasAccess,
} from "../../../utils/hooks";
import { useFilterOrders } from "../../../utils/hooks/use-filter-orders";
import { normalizeForSearch } from "../../../utils/string-utils";
import { HomeHeader, ORDER_STATUS, OrderFilter, OrderItem, useSelectOrders } from "../home";
import { InfosClient } from "./detail-order";

//  Composant Skeleton pour le chargement des commandes
const OrderSkeleton = React.memo(() => {
  const colors = useTc();
  return (
    <FdbView style={{ padding: 10 }}>
      {Array.from({ length: 5 }).map((_, index) => (
        <FdbView
          key={index}
          style={{
            backgroundColor: "#FFF",
            borderRadius: 10,
            padding: 15,
            marginBottom: 10,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 3,
            elevation: 2,
          }}
        >
          <FdbView row ai="center" jc="space-between" mb={10}>
            <FdbView flex>
              <FdbView
                style={{
                  height: 16,
                  backgroundColor: "#E0E0E0",
                  borderRadius: 4,
                  width: "70%",
                  marginBottom: 8,
                }}
              />
              <FdbView
                style={{
                  height: 14,
                  backgroundColor: "#E0E0E0",
                  borderRadius: 4,
                  width: "50%",
                }}
              />
            </FdbView>
            <FdbView
              style={{
                height: 20,
                backgroundColor: "#E0E0E0",
                borderRadius: 4,
                width: 60,
              }}
            />
          </FdbView>
          <FdbView row ai="center" jc="space-between">
            <FdbView
              style={{
                height: 14,
                backgroundColor: "#E0E0E0",
                borderRadius: 4,
                width: "40%",
              }}
            />
            <FdbView
              style={{
                height: 14,
                backgroundColor: "#E0E0E0",
                borderRadius: 4,
                width: "30%",
              }}
            />
          </FdbView>
        </FdbView>
      ))}
    </FdbView>
  );
});

// Fonction utilitaire importée depuis utils/date-validation.ts

// Fonction de filtrage par date pour les commandes (basée sur useMinMaxFilter du dashboard)
// ANCIEN SYSTÈME AVEC BOUTONS SUPPRIMÉ - Seuls les sélecteurs de dates sont conservés
function useOrderDateFilter() {
  const colors = useTc();
  const [date, setDate] = useState<{ min?: string; max?: string }>({
    min: "",
    max: "",
  });

  const renderFilter = () => {
    return (
      <FdbView
        mb={10}
        style={{
          backgroundColor: "#F5F5F5",
          // shadowColor: "#000",
          // shadowOffset: {
          //   width: 0,
          //   height: 2,
          // },
          // shadowOpacity: 0.15,
          // shadowRadius: 3.84,
          // paddingBottom: 10,
          // borderRadius: 10,
          // margin: 10,
        }}
      >
        <FdbView row ai="center" jc="center" mt={5} px={10}>
          <FdbView flex>
            <InputForm
              date
              value={date.min}
              minimumDate={getSafeMinimumDate()}
              maximumDate={getSafeMaximumDate()}
              onChange={(date) => {
                // Validation de la date pour éviter le bug iOS du 1er janvier 1970
                if (!isValidDate(date)) {
                  console.warn("📅 Date début invalide ignorée");
                  return;
                }
                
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
                backgroundColor: "#F5F5F5",
                borderLeftWidth: 0,
                borderRightWidth: 0,
              }}
              inputStyle={{ fontSize: 12, fontWeight: "500" }}
              rightIcon={
                <Image
                  source={require("../../../assets/icons/calendrier.png")}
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
                // Validation de la date pour éviter le bug iOS du 1er janvier 1970
                if (!isValidDate(date)) {
                  console.warn("📅 Date fin invalide ignorée");
                  return;
                }
                
                setDate((old) => ({ ...old, max: date }));
              }}
              value={date.max}
              minHeight={50}
              placeholderTextColor={"#000"}
              placeholder="Date fin"
              maxHeight={50}
              inputContainerStyle={{
                borderTopWidth: 0,
                backgroundColor: "#F5F5F5",
                borderLeftWidth: 0,
                borderRightWidth: 0,
              }}
              inputStyle={{ fontSize: 12, fontWeight: "500" }}
              rightIcon={
                <Image
                  source={require("../../../assets/icons/calendrier.png")}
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
    date_debut: date.min ? moment(date.min).format("DD-MM-YYYY") : undefined,
    date_fin: date.max ? moment(date.max).format("DD-MM-YYYY") : undefined,
  };
}

export default function Orders() {
  const params = useLocalSearchParams<{ active: string }>();
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (params.active) {
      setActive(parseInt(params.active));
    }
  }, [params?.active]);
  const user = useUser();

  // Utiliser le filtre de date pour les commandes
  const {
    renderFilter: renderDateFilter,
    date_debut,
    date_fin,
  } = useOrderDateFilter();

  return (
    <>
      <HomeHeader title="Commandes" />
      <StackScreen />
      <OrderFilter
        items={["Tout", "Payées", "Paiement partiel", "Impayées"]}
        active={active}
        setActive={(val) => {
          setActive(val);
        }}
      />
      {/* Filtre de date pour les commandes */}
      {renderDateFilter()}
      <FdbView flex>
        {active === 0 && (
          <ListOrders
            proprietaire={!user?.proprietaire}
            slug={user?.slug || ""}
            date_debut={date_debut}
            date_fin={date_fin}
          />
        )}
        {active === 1 && (
          <ListOrders
            proprietaire={!user?.proprietaire}
            paid_statut="payée"
            slug={user?.slug || ""}
            date_debut={date_debut}
            date_fin={date_fin}
          />
        )}
        {active === 2 && (
          <ListOrders
            proprietaire={!user?.proprietaire}
            paid_statut="partiellement payée"
            slug={user?.slug || ""}
            date_debut={date_debut}
            date_fin={date_fin}
          />
        )}
        {active === 3 && (
          <ListOrders
            proprietaire={!user?.proprietaire}
            paid_statut="non payée"
            slug={user?.slug || ""}
            date_debut={date_debut}
            date_fin={date_fin}
          />
        )}
      </FdbView>
      <FloatingButton />
    </>
  );
}

export function FloatingButton() {
  const user = useUser();
  const { add_order } = useHasAccess();
  const { loading: downloading, onDonwload } = useDownloadFile();

  const actions: FloatingButtonActionItem[] = [
    {
      image: { name: "shopping-cart", type: "feather", color: "white" },
      onPress: () => {
        router.navigate("/(tabs)/panier");
      },
      title: "Paniers abandonnés",
    },
    {
      image: { name: "download", type: "antdesign", color: "white" },
      onPress: () => {
        onDonwload(user?.slug || "");
      },
      title: "Exporter",
    },
  ];
  if (add_order) {
    actions.push({
      // @ts-ignore
      image: { name: "add", color: "white" },
      title: "Ajouter une commande",
      onPress: () => router.navigate("/(tabs)/(orders)/add-order"),
    });
  }
  return (
    <>
      <Loader visible={downloading} title="Téléchargement..." />
      {add_order && (
        <FdbView style={{ position: "absolute", bottom: 85, right: 15 }}>
          <FAB
            icon={{ name: "flash", type: "ionicon", color: "#FFF" }}
            size="large"
            onPress={() =>
              router.navigate({
                pathname: "/(tabs)/(orders)/add-order",
                params: { flash: 1 },
              })
            }
            buttonStyle={{ width: 60, height: 60, borderRadius: 60 }}
            color={AppColors.primary}
          />
        </FdbView>
      )}
      <FloatingButtonAction actions={actions} />
    </>
  );
}

type OrderQuery = {
  slug: string;
  // paid?: "true" | "false";
  paid_statut?: Order["paid_statut"];
  statut?: Order["statut"];
};

// Composant pour afficher les statistiques de paiement (3 cartes)
// Utilise maintenant l'API pour récupérer les statistiques directement depuis la BD
const PaymentStatsCards: React.FC<{
  slug: string;
  proprietaire: boolean;
  paid_statut?: string;
  date_debut?: string;
  date_fin?: string;
}> = ({
  slug,
  proprietaire,
  paid_statut,
  date_debut,
  date_fin,
}) => {
  const formatAmount = useFormatAmount();
  const colors = useTc();

  // Récupérer les statistiques depuis l'API (calcul côté backend)
  // proprietaire=true → c'est un propriétaire → utiliser /mobile/vendeur/
  // proprietaire=false → c'est un gérant → utiliser /mobile/gerant/
  const { data: stats, isLoading, isFetching, error } = proprietaire
    ? OrderApi.usePaymentStatsQuery({ slug, paid_statut, date_debut, date_fin })
    : OrderApi.usePaymentStatsSellerQuery({ slug, paid_statut, date_debut, date_fin });

  // Tous les hooks doivent être appelés avant tout return conditionnel
  const user = useUser();
  const isSubSeller = useMemo(() => !!user?.proprietaire, [user?.proprietaire]);

  const CARD_WIDTH = (DIMENSIONS.width - 40) / 3;

  // Afficher un loader pendant le chargement ou le rafraîchissement
  if (isLoading || isFetching) {
    return (
      <FdbView row jc="space-between" mb={15} px={10} style={{ gap: 5 }}>
        {[1, 2, 3].map((i) => (
          <FdbView
            key={i}
            style={{
              flex: 1,
              height: 100,
              backgroundColor: "#F7F7F7",
              borderRadius: 10,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ActivityIndicator size="small" color="#F78F06" />
          </FdbView>
        ))}
      </FdbView>
    );
  }

  // Valeurs par défaut si pas de données
  const paid = stats?.paid || 0;
  const partiallyPaid = stats?.partially_paid || 0;
  const partiallyPaidRemaining = stats?.partially_paid_remaining || 0;
  const unpaid = stats?.unpaid || 0;

  // Si c'est un sous-vendeur (gérant), ne pas afficher les cartes de statistiques
  if (isSubSeller) {
    return null;
  }

  return (
    <FdbView row jc="space-between" mb={15} px={10} style={{ gap: 5 }}>
      {/* Carte Commandes Payées */}
      <FdbView
        style={{
          flex: 1,
          backgroundColor: "#FFFFFF",
          borderRadius: 10,
          padding: 10,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Image
          source={require("../../../assets/icons/success.png")}
          style={{ width: 30, height: 30, marginBottom: 5 }}
          resizeMode="contain"
        />
        <BoldText fz={14} semibold mt={5} numberOfLines={2} ta="center">
          {formatAmount(paid)}
        </BoldText>
        <NormalText fz={11} ta="center" style={{ color: "#373737", marginTop: 5 }}>
          Payées
        </NormalText>
      </FdbView>

      {/* Carte Commandes Partiellement Payées */}
      <FdbView
        style={{
          flex: 1,
          backgroundColor: "#FFFFFF",
          borderRadius: 10,
          padding: 10,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Image
          source={require("../../../assets/icons/pending_orders.png")}
          style={{
            width: isTablet() ? 30 : 40,
            height: 30,
            marginBottom: 5
          }}
          resizeMode="contain"
        />
        {isTablet() ? (
          // Mode web/tablette - affichage compact
          <>
            <BoldText fz={14} semibold mt={5} numberOfLines={2} ta="center">
              {formatAmount(partiallyPaid)} / {formatAmount(partiallyPaidRemaining)}
            </BoldText>
            <NormalText fz={11} ta="center" style={{ color: "#373737", marginTop: 5 }}>
              Partiellement payées / Reste à payer
            </NormalText>
          </>
        ) : (
          // Mode mobile - affichage séparé
          <>
            <BoldText fz={14} semibold mt={5} numberOfLines={2} ta="center">
              {formatAmount(partiallyPaid)}
            </BoldText>
            <NormalText fz={11} ta="center" style={{ color: "#373737", marginTop: 5 }}>
              Partiellement payées
            </NormalText>
            <BoldText fz={14} semibold mt={5} numberOfLines={2} ta="center">
              {formatAmount(partiallyPaidRemaining)}
            </BoldText>
            <NormalText fz={11} ta="center" style={{ color: "#373737", marginTop: 5 }}>
              Reste à payer
            </NormalText>
          </>
        )}
      </FdbView>

      {/* Carte Commandes Impayées */}
      <FdbView
        style={{
          flex: 1,
          backgroundColor: "#FFFFFF",
          borderRadius: 10,
          padding: 10,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Image
          source={require("../../../assets/icons/impaye.png")}
          style={{ width: 30, height: 30, marginBottom: 5 }}
          resizeMode="contain"
        />
        <BoldText fz={14} semibold mt={5} numberOfLines={2} ta="center">
          {formatAmount(unpaid)}
        </BoldText>
        <NormalText fz={11} ta="center" style={{ color: "#373737", marginTop: 5 }}>
          Impayées
        </NormalText>
      </FdbView>
    </FdbView>
  );
};

export function ListOrders({
  paid_statut,
  slug,
  proprietaire,
  disableScroll = false,
  date_debut,
  date_fin,
}: {
  paid_statut?: OrderQuery["paid_statut"];
  slug: string;
  proprietaire: boolean;
  disableScroll?: boolean;
  date_debut?: string;
  date_fin?: string;
}) {
  const [finalData, setFinalData] = useState<GroupedByDate<Order>[]>([]);
  const [searchText, setSearchText] = useState("");
  
  //  État pour l'indicateur de rechargement
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Dans la fonction ListOrders, ajoutez cette ligne après les autres useState
  const params = useLocalSearchParams<{ status?: string }>();
  const routerHook = useRouter();
  const [selectedStatus, setSelectedStatus] = useState<
    Order["statut"] | "EN_COURS" | ""
  >((params.status as Order["statut"] | "EN_COURS" | "") || "");

  // Hook pour la sélection multiple des commandes
  const {
    isSelected,
    onSelect,
    selectionEnabled,
    selections,
    disableSelection,
  } = useSelectOrders();

  // Hook pour la suppression multiple
  const [deleteOrder, { isLoading: isDeleting }] = OrderApi.useDeleteMutation();
  const { showSuccess, showError, showConfirmation, renderModal } = useCustomModal();

  // Vérifier si l'utilisateur est un propriétaire (pas un gérant)
  const isOwner = !proprietaire;

  // Fonction pour gérer la suppression multiple
  const handleDeleteMultiple = async () => {
    if (!selections || selections.length === 0) return;

    // Afficher une modal de confirmation
    showConfirmation(
      `Êtes-vous sûr de vouloir supprimer ${selections.length === 1 ? 'cette commande' : `ces ${selections.length} commandes`} ?`,
      async () => {
        try {
          for (const orderSlug of selections) {
            await deleteOrder(orderSlug);
          }

          showSuccess(
            `${selections.length} commande${selections.length > 1 ? 's' : ''} supprimée${selections.length > 1 ? 's' : ''} avec succès`,
            "Félicitation🎉",
            true
          );

          disableSelection();
          // Recharger les données sera fait automatiquement par le hook
        } catch (error) {
          console.error("Erreur lors de la suppression:", error);
          showError("Une erreur est survenue lors de la suppression", "Erreur");
        }
      }
    );
  };

  // Synchroniser selectedStatus avec les paramètres URL
  useEffect(() => {
    if (params.status) {
      setSelectedStatus(params.status as Order["statut"] | "EN_COURS" | "");
    } else {
      // Réinitialiser si aucun paramètre status
      setSelectedStatus("");
    }
  }, [params.status]);

  // Réinitialiser le filtre de statut quand le filtre de paiement change
  useEffect(() => {
    setSelectedStatus("");
  }, [paid_statut]);

  // Plus besoin de debouncing - géré par le hook hybride

  // Créer un objet de requête stable pour éviter les re-renders inutiles
  const queryParams = useMemo(
    () => ({
      slug: slug,
      paid_statut,
      // Ne pas filtrer par statut côté serveur pour garder la logique client
      q: "",
      // N'activer le filtrage serveur QUE si la plage est complète
      date_debut: date_debut && date_fin ? date_debut : undefined,
      date_fin: date_debut && date_fin ? date_fin : undefined,
    }),
    [slug, paid_statut, date_debut, date_fin]
  );

  const { query, setQuery } = useQuery(queryParams);
  const colors = useThemeColors();
  const navigation = useNavigation();

  //  Optimisation des requêtes avec cache et staleTime
  const props = usePaginatedQuery<Order, OrderQuery>(
    proprietaire ? OrderApi.useOrdersQuery : OrderApi.useSellerOrdersQuery,
    query
  );

  // Synchroniser la requête quand les dates changent (réinitialise la pagination dans le hook)
  useEffect(() => {
    setQuery((old) => ({
      ...old,
      date_debut: date_debut && date_fin ? date_debut : undefined,
      date_fin: date_debut && date_fin ? date_fin : undefined,
    }));
    if (date_debut && date_fin) {
      console.log(`\uD83D\uDD27 Filtre par plage: ${date_debut} → ${date_fin}`);
    }
  }, [date_debut, date_fin, setQuery]);

  // Recherche hybride (locale + serveur) pour les commandes - APRÈS déclaration de props
  const { orders: hybridFilteredOrders, isSearchingServer } = useFilterOrders(
    props.data || [], 
    searchText, 
    slug,
    proprietaire
  );

  const load = props.loading || props.fetching;
  // Déterminer s'il reste des pages à charger (basé sur count retourné par l'API)
  const hasNext = useMemo(() => {
    const total = props.count || 0;
    const loaded = (props.data || []).length;
    return total > 0 && loaded < total;
  }, [props.count, props.data]);

  //  Fonction de refresh optimisée
  const handleRefresh = useCallback(async () => {
    console.log("🔄 Refresh manuel des commandes...");
    setIsRefreshing(true);
    try {
      await props.refetch();
      console.log("✅ Refresh terminé");
    } catch (error) {
      console.error("❌ Erreur lors du refresh:", error);
    } finally {
      setIsRefreshing(false);
    }
  }, [props.refetch]);

  //  Refetch optimisé avec debouncing pour éviter les rechargements excessifs
  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      console.log("🔄 Rechargement des commandes au focus de l'écran");
      // Debouncing pour éviter les rechargements multiples
      setTimeout(() => {
        props.refetch();
      }, 100);
    });
    return unsubscribe;
  }, [navigation, props.refetch]);

  //  Préchargement intelligent des données
  useEffect(() => {
    // Précharger les données si elles ne sont pas encore chargées
    if (!props.data || props.data.length === 0) {
      console.log(" Préchargement des commandes...");
      props.refetch();
    }
  }, [props.data, props.refetch]);

  //  Rechargement automatique quand les données changent (nouvelle commande créée)
  useEffect(() => {
    if (props.data && props.data.length > 0) {
      console.log(`📊 ${props.data.length} commandes chargées`);
      
      //  Indicateur visuel de nouvelle commande (si on vient de créer une commande)
      const hasNewOrders = props.data.some(order => {
        const orderDate = moment(order.created_at);
        const now = moment();
        return orderDate.diff(now, 'minutes') > -2; // Commandes créées dans les 2 dernières minutes
      });
      
      if (hasNewOrders) {
        console.log("🆕 Nouvelles commandes détectées !");
      }
    }
  }, [props.data]);

  //  Fonction de filtrage optimisée - utilise recherche hybride quand applicable
  const filterOrders = useCallback(
    (orders: Order[]) => {
      console.log(` Filtrage de ${orders.length} commandes...`);
      
      // Si recherche active, utiliser les résultats hybrides comme base
      let filteredOrders = searchText.trim() 
        ? hybridFilteredOrders 
        : orders;

      // Filtrage par statut (après la recherche hybride si active)
      if (selectedStatus) {
        if (selectedStatus === "EN_COURS") {
          // Cas spécial pour les commandes en cours (livraison + traitement)
          filteredOrders = filteredOrders.filter(
            (order) =>
              order.statut === "EN_COURS_DE_LIVRAISON" ||
              order.statut === "EN_COURS_DE_TRAITEMENT"
          );
        } else {
          // Filtrage normal par statut
          filteredOrders = filteredOrders.filter(
            (order) => order.statut === selectedStatus
          );
        }
      }

      // Filtrage par date (après la recherche hybride si active)
      // N'appliquer le filtre local QUE si la plage est complète
      if (!searchText.trim() && date_debut && date_fin) {
        filteredOrders = filteredOrders.filter((order) => {
          const orderDate = moment(order.date_de_reception || order.created_at);
          const startDate = moment(date_debut, "DD-MM-YYYY");
          const endDate = moment(date_fin, "DD-MM-YYYY");
          return orderDate.isBetween(startDate, endDate, "day", "[]");
        });
      }

      console.log(`✅ ${filteredOrders.length} commandes filtrées`);
      return filteredOrders;
    },
    [searchText, hybridFilteredOrders, selectedStatus, date_debut, date_fin]
  );

  // Mettre à jour les données finales quand les données changent
  useEffect(() => {
    const filteredOrders = filterOrders(props.data || []);
    setFinalData(groupeByDate(filteredOrders, "date_de_reception"));
  }, [props.data, filterOrders]);

  // Fonction pour gérer le changement de statut de manière stable
  const handleStatusChange = useCallback(
    (val: any) => {
      const statusValue = val as Order["statut"] | "EN_COURS" | "";
      setSelectedStatus(statusValue);

      // Mettre à jour l'URL pour maintenir la synchronisation
      const params: Record<string, string> = {
        active: "0", // Garder l'onglet actif
      };
      if (statusValue) {
        params.status = statusValue;
      }

      // Mettre à jour l'URL avec le router d'Expo
      routerHook.setParams(params);

      // Ne plus modifier la requête côté serveur, le filtrage se fait côté client
      // setQuery((old) => ({ ...old, statut: statusValue || undefined }));
    },
    [routerHook]
  );

  // const renderSearchInput = () => {
  //   return (
  //     <FdbView
  //       mb={5}
  //       style={{
  //         shadowColor: "#000",
  //         shadowOffset: { width: 0, height: 2 },
  //         shadowOpacity: 0.1,
  //         shadowRadius: 3,
  //       }}
  //     >
  //       <InputForm
  //         inputContainerStyle={{
  //           borderColor: "#F2F2F2",
  //           borderWidth: 2,
  //           backgroundColor: "#F2F2F2",
  //           shadowColor: "#F2F2F2",
  //           shadowOffset: {
  //             width: 5,
  //             height: 5,
  //           },
  //           shadowOpacity: 0.1,
  //           shadowRadius: 5,
  //           elevation: 5,
  //         }}
  //         rightIcon={{
  //           name: "search1",
  //           type: "antdesign",
  //           color: "rgba(0, 0, 0, 0.22)",
  //         }}
  //         placeholder="Rechercher ici"
  //         input
  //         value={query.q}
  //         onChange={(val) => setQuery((old) => ({ ...old, q: val }))}
  //       />
  //     </FdbView>
  //   );
  // };

  //         <FdbView row ai="center">
  //           <FdbView style={{ width: 100 }}>
  //             <InputForm
  //               date
  //               value={selectedDate.min}
  //               maximumDate={
  //                 selectedDate.max
  //                   ? moment(selectedDate.max).toDate()
  //                   : moment().toDate()
  //               }
  //               onChange={(newDate) => {
  //                 console.log("Date sélectionnée:", newDate);
  //                 setSelectedDate({
  //                   min: newDate,
  //                   max: newDate,
  //                 });
  //                 setQuery((old) => ({
  //                   ...old,
  //                   date_debut: newDate
  //                     ? moment(newDate).format("YYYY-MM-DD HH:mm:ss")
  //                     : undefined,
  //                   date_fin: newDate
  //                     ? moment(newDate).format("YYYY-MM-DD HH:mm:ss")
  //                     : undefined,
  //                 }));
  //               }}
  //               placeholder="Date"
  //               inputContainerStyle={{
  //                 borderColor: "#FFFFFF",
  //                 backgroundColor: "#FFFFFF",
  //                 shadowColor: "#F2F2F2",
  //                 shadowRadius: 1,
  //               }}
  //               inputStyle={{ fontSize: 12 }}
  //               rightIcon={
  //                 <Image
  //                   source={require("../../../assets/icons/calendrier.png")}
  //                   style={{ width: 10, height: 20 }}
  //                 />
  //               }
  //             />
  //           </FdbView>
  //           {selectedDate.min && (
  //             <MyIcon
  //               name="closecircle"
  //               type="antdesign"
  //               onPress={() => {
  //                 setSelectedDate({ min: "", max: "" });
  //                 setQuery((old) => ({
  //                   ...old,
  //                   date_debut: undefined,
  //                   date_fin: undefined,
  //                 }));
  //               }}
  //               containerStyle={{ padding: 1, marginLeft: 2 }}
  //               size={28}
  //               color={colors.error}
  //             />
  //           )}
  //         </FdbView>
  //       </FdbView>
  //     </FdbView>
  //   );
  // };
  // return (
  //   <FdbView
  //     bg="#F5F5F5"
  //     style={{
  //       width: DIMENSIONS.width,
  //       flex: Platform.OS === "web" ? 1 : undefined,
  //     }}
  //   >
  //     {isTablet() ? (
  //       <>
  //         <FlatList
  //           data={finalData}
  //           disableScrollViewPanResponder={disableScroll}
  //           scrollEnabled={!disableScroll}
  //           ListHeaderComponent={renderSearchInput()}
  //           ListEmptyComponent={
  //             load ? null : (
  //               <Empty
  //                 emptyMessage={"Aucune commande enregistrée pour le moment"}
  //               />
  //             )
  //           }
  //           keyExtractor={(i) => String(i.title)}
  //           contentContainerStyle={{
  //             padding: 15,
  //             paddingBottom: 120,
  //           }}
  //           renderItem={({ item }) => {
  //             return (
  //               <View>
  //                 <FdbView
  //                   mt={15}
  //                   mb={15}
  //                   px={10}
  //                   py={5}
  //                   style={{
  //                     alignSelf: "center",
  //                     backgroundColor: "#FFF",
  //                     borderRadius: 10,
  //                   }}
  //                 >
  //                   <BoldText light semibold>
  //                     {item.title}
  //                   </BoldText>
  //                 </FdbView>
  //                 <View
  //                   style={{
  //                     flexDirection: "row",
  //                     alignItems: "center",
  //                     justifyContent: "space-between",
  //                     flexWrap: "wrap",
  //                   }}
  //                 >
  //                   {item.data.map((it) => (
  //                     <OrderItem key={it.id} item={it} isOwner={proprietaire} />
  //                   ))}
  //                 </View>
  //               </View>
  //             );
  //           }}
  //           {...getCommonFdbCommonProps(props)}
  //         />
  //       </>
  //     ) : (
  //       <>
  //         <SectionList
  //           sections={finalData}
  //           stickySectionHeadersEnabled={false}
  //           disableScrollViewPanResponder={disableScroll}
  //           ListHeaderComponent={renderSearchInput()}
  //           scrollEnabled={!disableScroll}
  //           ListEmptyComponent={
  //             load ? null : (
  //               <Empty
  //                 emptyMessage={"Aucune commande enregistrée pour le moment"}
  //               />
  //             )
  //           }
  //           renderSectionHeader={({ section }) => (
  //             <FdbView
  //               mt={15}
  //               mb={15}
  //               px={10}
  //               py={5}
  //               style={{
  //                 alignSelf: "center",
  //                 backgroundColor: "#FFF",
  //                 borderRadius: 10,
  //               }}
  //             >
  //               <BoldText light semibold>
  //                 {section.title}
  //               </BoldText>
  //             </FdbView>
  //           )}
  //           keyExtractor={(i) => String(i.id)}
  //           contentContainerStyle={{
  //             padding: 10,
  //             paddingBottom: 120,
  //           }}
  //           renderItem={({ item }) => (
  //             <OrderItem item={item} isOwner={proprietaire} />
  //           )}
  //           {...getCommonFdbCommonProps(props)}
  //         />
  //       </>
  //     )}
  //   </FdbView>
  // );

  // Fonction de recherche combinée - SearchBar + Filtre statut
  const renderSearchInput = () => {
    return (
      <FdbView>
        <FdbView mb={5} style={{ shadowColor: "#FFF", shadowOpacity: 0.1 }}>
          <FdbView row ai="center" jc="space-between" mb={5} style={{ gap: 10 }}>
            <FdbView flex={1}>
              <SearchBar
                platform="default"
                 placeholder="Rechercher commandes..."
                onChangeText={setSearchText}
                value={searchText}
                clearIcon={false}
                searchIcon={{
                  color: "#F78F06",
                }}
                containerStyle={{
                  paddingHorizontal: 0,
                  backgroundColor: "transparent",
                  borderBottomWidth: 0,
                  borderTopWidth: 0,
                  padding: 0,
                  marginHorizontal: 0,
                }}
                inputContainerStyle={{
                  backgroundColor: "white",
                  borderRadius: 8,
                  height: 40,
                  elevation: 3,
                  flexDirection: "row-reverse",
                  alignItems: "center",
                }}
                inputStyle={{
                  fontSize: 14,
                  fontFamily: "Montserrat",
                }}
                showLoading={isSearchingServer}
              />
              
              {/* Indicateur de résultats de recherche */}
              {searchText.trim().length > 0 && (
                <BoldText style={{ fontSize: 12, color: "#666", marginTop: 0 }}>
                  {isSearchingServer 
                    ? "Recherche en cours..." 
                    : `${hybridFilteredOrders.length} commande${hybridFilteredOrders.length > 1 ? 's' : ''} trouvée${hybridFilteredOrders.length > 1 ? 's' : ''}`
                  }
                </BoldText>
              )}
            </FdbView>
            
            <FdbView style={{ width: 160 }} flex={1}>
              <FdbView row ai="center">
                <FdbView flex={1}>
                  <InputForm
                    value={selectedStatus}
                    onChange={handleStatusChange}
                    placeholder="Filtrer par statut"
                    inputContainerStyle={{
                      marginTop: 4,
                      paddingHorizontal: 5,
                      borderColor: "#FFFFFF",
                      backgroundColor: "#FFFFFF",
                      shadowColor: "#F2F2F2",
                      elevation: 3,
                      shadowRadius: 1,
                    }}
                    minHeight={40}
                    placeholderTextColor={"#000"}
                    maxHeight={40}
                    inputStyle={{
                      fontSize: 14,
                      fontFamily: "Montserrat",
                    }}
                    all
                    allLabel="Tous les statuts"
                    items={[
                      { value: "NOUVELLE_COMMANDE", label: "Nouvelle commande" },
                      {
                        value: "EN_COURS_DE_TRAITEMENT",
                        label: "En cours de traitement",
                      },
                      {
                        value: "EN_COURS_DE_LIVRAISON",
                        label: "En cours de livraison",
                      },
                      { value: "LIVRE", label: "Livrée" },
                      { value: "ANNULE", label: "Annulée" },
                    ]}
                  />
                </FdbView>
                
                {/* Icône de croix rouge pour réinitialiser le filtre par statut */}
                {!!selectedStatus && (
                  <TouchableOpacity
                    onPress={() => {
                      handleStatusChange("");
                    }}
                    style={{ 
                      padding: 2,
                      marginLeft: 2,
                      marginTop: 2,
                    }}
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
          </FdbView>
        </FdbView>

        {/* Cartes de statistiques de paiement */}
        <PaymentStatsCards 
          slug={slug}
          proprietaire={proprietaire}
          paid_statut={paid_statut}
          date_debut={date_debut}
          date_fin={date_fin}
        />
      </FdbView>
    );
  };

  return (
    <FdbView
      bg="#F5F5F5"
      style={{
        width: DIMENSIONS.width,
        flex: Platform.OS === "web" ? 1 : undefined,
      }}
    >
      {isTablet() ? (
        <>
          <FlatList
            data={finalData}
            disableScrollViewPanResponder={disableScroll}
            scrollEnabled={!disableScroll}
            ListHeaderComponent={renderSearchInput()}
            ListEmptyComponent={
              load || isSearchingServer ? (
                <OrderSkeleton />
              ) : (
                <Empty
                  emptyMessage={
                    searchText.trim().length > 0
                      ? "Aucune commande trouvée pour cette recherche"
                      : "Aucune commande enregistrée pour le moment"
                  }
                />
              )
            }
             keyExtractor={(i) => `section-${i.title}`}
             // getItemLayout supprimé pour éviter les problèmes de hauteur fixe
             // Les items ont des tailles variables selon le contenu
            contentContainerStyle={{
              padding: 15,
              paddingBottom: 120,
            }}
            renderItem={({ item }) => {
              return (
                <View>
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
                      {item.title}
                    </BoldText>
                  </FdbView>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                    }}
                  >
                    {item.data.map((it, index) => {
                      const isFirst = index === 0;
                      const isLast = index === item.data.length - 1;
                      const isEven = index % 2 === 0;

                      let borderRadiusStyle = {};
                      if (isTablet()) {
                        // Sur tablette, 2 cartes par ligne
                        if (isEven && !isLast) {
                          // Première carte de la ligne (pas la dernière)
                          borderRadiusStyle = {
                            borderTopRightRadius: 0,
                            borderBottomRightRadius: 0,
                          };
                        } else if (!isEven) {
                          // Deuxième carte de la ligne
                          borderRadiusStyle = {
                            borderTopLeftRadius: 0,
                            borderBottomLeftRadius: 0,
                          };
                        }
                        // Si c'est la dernière carte et qu'elle est impaire (seule sur sa ligne)
                        if (isLast && !isEven) {
                          borderRadiusStyle = {
                            borderTopRightRadius: 10,
                            borderBottomRightRadius: 10,
                          };
                        }
                      } else {
                        // Sur mobile, toutes les cartes gardent leur borderRadius complet
                        borderRadiusStyle = {};
                      }

                      const selected = isSelected(it.slug);
                      return (
                        <OrderItem
                          key={it.id}
                          item={it}
                          isOwner={isOwner}
                          selected={selected}
                          onSelect={() => onSelect(it.slug)}
                          selectionEnabled={selectionEnabled}
                          showManager={true}
                        />
                      );
                    })}
                  </View>
                </View>
              );
            }}
             onEndReached={() => {
               if (!props.fetching && props.data && props.data.length > 0 && hasNext) {
                 console.log("📄 Chargement page suivante...");
                 props.fetchMore();
               } else {
                 console.log("📄 Pagination ignorée - déjà en cours ou pas de données", { hasNext });
               }
             }}
             onEndReachedThreshold={0.3}
             ListFooterComponent={
               props.fetching ? (
                 // Indicateur de chargement
                 <FdbView
                   style={{
                     alignContent: "center",
                     justifyContent: "center",
                     height: 50,
                     marginTop: 10,
                   }}
                   px={15}
                 >
                   <ActivityIndicator size={"small"} color={AppColors.primary} />
                   <BoldText 
                     style={{ 
                       textAlign: "center", 
                       color: "#666", 
                       fontSize: 12, 
                       marginTop: 5 
                     }}
                   >
                   {date_debut && date_fin ? "Recherche des commandes de la période..." : "Chargement des commandes..."}
                   </BoldText>
                 </FdbView>
               ) : finalData.length > 0 && !hasNext ? (
                 // Indicateur de fin de liste quand on a des données ET plus rien à charger
                 <FdbView
                   style={{
                     alignContent: "center",
                     justifyContent: "center",
                     height: 60,
                     marginTop: 15,
                     marginBottom: 10,
                   }}
                   px={20}
                 >
                   <FdbView
                     style={{
                       borderTopWidth: 1,
                       borderTopColor: "#E0E0E0",
                       paddingTop: 15,
                       alignItems: "center",
                     }}
                   >
                     <BoldText 
                       style={{ 
                         textAlign: "center", 
                         color: "#888", 
                         fontSize: 13,
                         marginBottom: 5,
                       }}
                     >
                      Fin de la liste
                     </BoldText>
                     <BoldText 
                       style={{ 
                         textAlign: "center", 
                         color: "#AAA", 
                         fontSize: 11,
                       }}
                     >
                       {(() => {
                         const totalCommandes = finalData.reduce((total, section) => total + section.data.length, 0);
                         const isFiltered = searchText.trim().length > 0 || selectedStatus || date_debut || date_fin;
                         
                         if (isFiltered) {
                           return `${totalCommandes} commande${totalCommandes > 1 ? 's' : ''} ${searchText.trim() ? 'trouvée' : 'filtrée'}${totalCommandes > 1 ? 's' : ''}`;
                         } else {
                           return `${totalCommandes} commande${totalCommandes > 1 ? 's' : ''} au total`;
                         }
                       })()}
                     </BoldText>
                   </FdbView>
                 </FdbView>
               ) : null
             }
             //  Optimisations de performance RÉDUITES pour éviter le clignotement
             removeClippedSubviews={false}
             maxToRenderPerBatch={10}
             updateCellsBatchingPeriod={50}
             initialNumToRender={10}
             windowSize={10}
             //  Pull-to-refresh pour recharger les commandes
             refreshing={isRefreshing}
             onRefresh={handleRefresh}
          />
        </>
      ) : (
        <>
          <SectionList
            sections={finalData}
            stickySectionHeadersEnabled={false}
            disableScrollViewPanResponder={disableScroll}
            ListHeaderComponent={renderSearchInput()}
            scrollEnabled={!disableScroll}
            ListEmptyComponent={
              load || isSearchingServer ? (
                <OrderSkeleton />
              ) : (
                <Empty
                  emptyMessage={
                    searchText.trim().length > 0
                      ? "Aucune commande trouvée pour cette recherche"
                      : "Aucune commande enregistrée pour le moment"
                  }
                />
              )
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
             keyExtractor={(i) => `order-${i.id}`}
             // getItemLayout supprimé pour éviter les problèmes de hauteur fixe
             // Les items ont des tailles variables selon le contenu
            contentContainerStyle={{
              padding: 10,
              paddingBottom: 120,
            }}
            renderItem={({ item, index, section }) => {
              const isFirst = index === 0;
              const isLast = index === section.data.length - 1;
              const isEven = index % 2 === 0;

              let borderRadiusStyle = {};
              if (isTablet()) {
                // Sur tablette, 2 cartes par ligne
                if (isEven && !isLast) {
                  // Première carte de la ligne (pas la dernière)
                  borderRadiusStyle = {
                    borderTopRightRadius: 0,
                    borderBottomRightRadius: 0,
                  };
                } else if (!isEven) {
                  // Deuxième carte de la ligne
                  borderRadiusStyle = {
                    borderTopLeftRadius: 0,
                    borderBottomLeftRadius: 0,
                  };
                }
                // Si c'est la dernière carte et qu'elle est impaire (seule sur sa ligne)
                if (isLast && !isEven) {
                  borderRadiusStyle = {
                    borderTopRightRadius: 10,
                    borderBottomRightRadius: 10,
                  };
                }
              } else {
                // Sur mobile, toutes les cartes gardent leur borderRadius complet
                borderRadiusStyle = {};
              }

              const selected = isSelected(item.slug);
              return (
                <OrderItem 
                  item={item} 
                  isOwner={isOwner}
                  selected={selected}
                  onSelect={() => onSelect(item.slug)}
                  selectionEnabled={selectionEnabled}
                  showManager={true}
                />
              );
            }}
             onEndReached={() => {
               if (!props.fetching && props.data && props.data.length > 0) {
                 console.log("📄 Chargement page suivante...");
                 props.fetchMore();
               } else {
                 console.log("📄 Pagination ignorée - déjà en cours ou pas de données");
               }
             }}
             onEndReachedThreshold={0.3}
             ListFooterComponent={
               props.fetching ? (
                 // Indicateur de chargement
                 <FdbView
                   style={{
                     alignContent: "center",
                     justifyContent: "center",
                     height: 50,
                     marginTop: 10,
                   }}
                   px={15}
                 >
                   <ActivityIndicator size={"small"} color={AppColors.primary} />
                   <BoldText 
                     style={{ 
                       textAlign: "center", 
                       color: "#666", 
                       fontSize: 12, 
                       marginTop: 5 
                     }}
                   >
                     Chargement des commandes...
                   </BoldText>
                 </FdbView>
               ) : finalData.length > 0 ? (
                 // Indicateur de fin de liste quand on a des données
                 <FdbView
                   style={{
                     alignContent: "center",
                     justifyContent: "center",
                     height: 60,
                     marginTop: 15,
                     marginBottom: 10,
                   }}
                   px={20}
                 >
                   <FdbView
                     style={{
                       borderTopWidth: 1,
                       borderTopColor: "#E0E0E0",
                       paddingTop: 15,
                       alignItems: "center",
                     }}
                   >
                     <BoldText 
                       style={{ 
                         textAlign: "center", 
                         color: "#888", 
                         fontSize: 13,
                         marginBottom: 5,
                       }}
                     >
                      Fin de la liste
                     </BoldText>
                     <BoldText 
                       style={{ 
                         textAlign: "center", 
                         color: "#AAA", 
                         fontSize: 11,
                       }}
                     >
                       {(() => {
                         const totalCommandes = finalData.reduce((total, section) => total + section.data.length, 0);
                         const isFiltered = searchText.trim().length > 0 || selectedStatus || date_debut || date_fin;
                         
                         if (isFiltered) {
                           return `${totalCommandes} commande${totalCommandes > 1 ? 's' : ''} ${searchText.trim() ? 'trouvée' : 'filtrée'}${totalCommandes > 1 ? 's' : ''}`;
                         } else {
                           return `${totalCommandes} commande${totalCommandes > 1 ? 's' : ''} au total`;
                         }
                       })()}
                     </BoldText>
                   </FdbView>
                 </FdbView>
               ) : null
             }
             //  Optimisations de performance RÉDUITES pour éviter le clignotement
             removeClippedSubviews={false}
             maxToRenderPerBatch={10}
             updateCellsBatchingPeriod={50}
             initialNumToRender={10}
             windowSize={10}
             //  Pull-to-refresh pour recharger les commandes
             refreshing={isRefreshing}
             onRefresh={handleRefresh}
          />
        </>
      )}
      
      {/* Menu contextuel pour la suppression multiple */}
      {selectionEnabled && (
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
            confirmButtonText={selections?.length === 1 ? "Supprimer" : "Supprimer"}
            onPressCancel={disableSelection}
            onPressConfirm={handleDeleteMultiple}
            showBackButton={false}
            confirmButtonProps={{ disabled: !selections?.length }}
            leftTitle={`${selections?.length || 0} commande${(selections?.length || 0) > 1 ? 's' : ''} sélectionnée${(selections?.length || 0) > 1 ? 's' : ''}`}
          />
        </View>
      )}
      
      {/* Modal de feedback */}
      {renderModal()}
    </FdbView>
  );
}
