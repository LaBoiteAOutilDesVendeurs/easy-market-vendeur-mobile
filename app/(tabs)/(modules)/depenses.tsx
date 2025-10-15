import { MaterialIcons } from '@expo/vector-icons';
import { FAB, Image, SearchBar } from "@rneui/themed";
import { router } from "expo-router";
import moment from "moment";
import * as React from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Platform, TouchableOpacity, View } from "react-native";
import StackScreen from "../../../components/StackScreen";
import { FdbView } from "../../../components/Utils";
import { DIMENSIONS } from "../../../constants/constants";
import { useUser } from "../../../redux/root";
import { CustomModal } from "../../../shared/CustomModal";
import { FdbFlatList } from "../../../shared/FdbFLatlist";
import { InputForm } from "../../../shared/Input";
import { ConfirmationModal, SuccessModal } from "../../../shared/Modals";
import MyIcon from "../../../shared/MyIcon";
import { ListSkeleton } from "../../../shared/Skeletons";
import { BoldText, NormalText } from "../../../shared/Texts";
import { Expense, useExpenseMutations, useExpenseStore } from "../../../stores/expenseStore";
import { AppColors, useTc } from "../../../theme/theme";
import { getSafeMaximumDate, getSafeMinimumDate, isValidDate } from "../../../utils/date-validation";
import { waitAndExec } from "../../../utils/hooks";
import { normalizeString } from "../../../utils/string-utils";

// Types pour le filtre par date
type DashboardDateFilterType = "today" | "week" | "month" | "year";

const Depenses = () => {
  const [confirm, setConfirm] = React.useState(false);
  const [search, setSearch] = useState("");
  const expenses = useExpenseStore((state) => state.expenses);
  const { fetchExpenses } = useExpenseMutations();
  const [filteredData, setFilteredData] = useState(expenses);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // États pour le filtre par date
  const colors = useTc();
  const [active, setActive] = useState<DashboardDateFilterType | undefined>(undefined);
  const [dateFilter, setDateFilter] = useState<{ min?: string; max?: string }>({
    min: "",
    max: "",
  });

  useEffect(() => {
    const loadExpenses = async () => {
      try {
        setLoading(true);
        setError(null);
        await fetchExpenses();
      } catch (error) {
        console.error("Erreur dans le composant:", error);
        setError("Impossible de charger les Dépenses");
      } finally {
        setLoading(false);
      }
    };
    loadExpenses();
  }, [fetchExpenses]);

  useEffect(() => {
    // Filtrer les expenses valides (non undefined et avec au moins une date)
    const validExpenses = Array.isArray(expenses) 
      ? expenses.filter(expense => expense && (expense.date || expense.date_ajout_personnalise))
      : [];
    setFilteredData(validExpenses);
  }, [expenses]);

  // Fonction pour filtrer par recherche et par date - Optimisée avec useCallback
  const filterData = useCallback((searchText: string = search) => {
    const searchLower = normalizeString(searchText.toLowerCase().trim());
    // Filtrer d'abord les éléments non définis
    let filtered = (expenses || []).filter(
      (item) => item && // Vérifier que l'item existe
        (normalizeString((item.title || "").toLowerCase()).includes(
          searchLower
        ) ||
        normalizeString((item.type || "").toLowerCase()).includes(
          searchLower
        ) ||
        (item.amount || "").toString().includes(searchLower))
    );

    // Appliquer le filtre par date
    filtered = applyDateFilter(filtered);
    setFilteredData(filtered);
  }, [expenses, search, active, dateFilter]);

  // Fonction pour filtrer par date - Optimisée avec useCallback
  const applyDateFilter = useCallback((expensesToFilter: Expense[]) => {
    return expensesToFilter.filter((expense) => {
      // Vérifier que l'expense existe et a une date valide
      if (!expense || (!expense.date_ajout_personnalise && !expense.date)) {
        console.warn("📅 Expense sans date détecté et exclu du filtre:", expense);
        return false;
      }
      
      const expenseDate = moment(expense.date_ajout_personnalise || expense.date);

      // Si une période est sélectionnée (today, week, month, year)
      if (active) {
        switch (active) {
          case "today":
            return expenseDate.isSame(moment(), "day");
          case "week":
            return expenseDate.isSame(moment(), "week");
          case "month":
            return expenseDate.isSame(moment(), "month");
          case "year":
            return expenseDate.isSame(moment(), "year");
          default:
            return true;
        }
      }

      // Si des dates personnalisées sont sélectionnées
      if (dateFilter.min && dateFilter.max) {
        // Si on a une plage de dates
        const startDate = moment(dateFilter.min);
        const endDate = moment(dateFilter.max);
        return expenseDate.isBetween(startDate, endDate, "day", "[]");
      } else if (dateFilter.min) {
        // Si on a seulement une date de début
        const startDate = moment(dateFilter.min);
        return expenseDate.isSame(startDate, "day");
      } else if (dateFilter.max) {
        // Si on a seulement une date de fin
        const endDate = moment(dateFilter.max);
        return expenseDate.isSame(endDate, "day");
      }

      return true;
    });
  }, [active, dateFilter]);

  // Mise à jour du filtrage quand les filtres changent
  useEffect(() => {
    filterData();
  }, [expenses, active, dateFilter]);

  const handleSearch = useCallback((text: string) => {
    setSearch(text);
    filterData(text);
  }, [filterData]);

  const groupExpensesByDate = useCallback((expenses: Expense[]) => {
    // Vérification de sécurité : s'assurer que expenses est un tableau valide
    if (!Array.isArray(expenses)) {
      console.warn("📅 groupExpensesByDate: expenses n'est pas un tableau valide:", expenses);
      return [];
    }

    const grouped = expenses.reduce(
      (groups: { [key: string]: Expense[] }, expense) => {
        // Vérifier que l'expense existe et a une date valide
        if (!expense || (!expense.date_ajout_personnalise && !expense.date)) {
          console.warn("📅 Expense sans date détecté et ignoré dans groupExpensesByDate:", expense);
          return groups;
        }
        
        const date = moment(
          expense.date_ajout_personnalise || expense.date
        ).format("YYYY-MM-DD");
        if (!groups[date]) {
          groups[date] = [];
        }
        groups[date].push(expense);
        return groups;
      },
      {}
    );

    return Object.entries(grouped)
      .map(([date, expenses]) => ({
        date,
        expenses,
      }))
      .filter(item => item && item.date && Array.isArray(item.expenses)) // Filtrage de sécurité
      .sort((a, b) => moment(b.date).valueOf() - moment(a.date).valueOf());
  }, []);

  const getDateLabel = useCallback((date: string) => {
    const expenseDate = moment(date);
    const today = moment().startOf("day");
    const yesterday = moment().subtract(1, "day").startOf("day");

    if (expenseDate.isSame(today, "day")) {
      return "Aujourd'hui";
    } else if (expenseDate.isSame(yesterday, "day")) {
      return "Hier";
    } else {
      return expenseDate.format("DD/MM/YYYY");
    }
  }, []);

  // Composant pour le filtre par date rapide
  const DashboardDateFilter = ({ onPress, active }: {
    active: DashboardDateFilterType | undefined;
    onPress: (active: DashboardDateFilterType) => void;
  }) => {
    const items = ["Aujourd'hui", "Semaine", "Mois", "Année"];
    const values: DashboardDateFilterType[] = ["today", "week", "month", "year"];
    
    return (
      <FdbView
        row
        ai="stretch"
        py={2}
        px={2}
        // Suppression du bg="#F7F7F7" pour un fond transparent qui s'harmonise avec l'écran
        style={{ 
          borderRadius: 15, 
          overflow: "hidden",
          backgroundColor: "transparent" // Fond transparent pour s'harmoniser
        }}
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
  };

  // Composant pour chaque élément du filtre
  const DashboardDateFilterItem = ({
    title,
    active,
    isLast,
    onPress,
  }: {
    title: string;
    active: boolean;
    isLast: boolean;
    onPress: () => void;
  }) => {
    return (
      <TouchableOpacity
        onPress={onPress}
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: active ? AppColors.primary : "rgba(247, 247, 247, 0.6)", // Fond semi-transparent pour l'harmonie
          paddingVertical: 8,
          borderRadius: 10,
          marginRight: isLast ? 0 : 5,
          borderWidth: active ? 0 : 1,
          borderColor: active ? "transparent" : "rgba(0, 0, 0, 0.1)", // Bordure subtile pour les éléments inactifs
        }}
      >
        <NormalText
          style={{
            color: active ? "white" : "#666",
            fontSize: 12,
            fontWeight: active ? "bold" : "normal",
            fontFamily: "Montserrat",
          }}
        >
          {title}
        </NormalText>
      </TouchableOpacity>
    );
  };

  // Fonction pour gérer le changement de filtre rapide - Optimisée avec useCallback
  const handleDateFilterPress = useCallback((newActive: DashboardDateFilterType) => {
    setActive(newActive);
    if (newActive === "today") {
      const date = moment();
      setDateFilter({
        min: date.format("YYYY-MM-DD"),
        max: date.format("YYYY-MM-DD"),
      });
    } else {
      const start = moment().startOf(newActive);
      const end = moment().endOf(newActive);
      setDateFilter({
        min: start.format("YYYY-MM-DD"),
        max: end.format("YYYY-MM-DD"),
      });
    }
  }, []);

  // Fonction pour réinitialiser les filtres - Optimisée avec useCallback
  const resetDateFilter = useCallback(() => {
    setActive(undefined);
    setDateFilter({ min: "", max: "" });
  }, []);

  const renderDateGroup = useCallback(({
    item,
  }: {
    item: { date: string; expenses: Expense[] };
  }) => {
    // Protection contre les éléments invalides
    if (!item || !item.date || !Array.isArray(item.expenses)) {
      console.warn("📅 renderDateGroup: élément invalide détecté:", item);
      return null;
    }

    return (
    <View>
      <FdbView
        ai="center"
        style={{
          marginBottom: 15,
          marginTop: 5,
        }}
      >
        <FdbView
          style={{
            paddingHorizontal: 10,
            paddingVertical: 6,
            backgroundColor: "white",
            borderRadius: 100,
            // elevation: 2,
            borderWidth: 1,
            borderColor: "#EAEAEA",
          }}
        >
          <BoldText
            style={{
              color: "black",
              fontSize: 13,
              fontWeight: "bold",
              fontFamily: "Montserrat",
            }}
          >
            {getDateLabel(item.date)}
          </BoldText>
        </FdbView>
      </FdbView>
      {Platform.OS === 'web' ? (
        // Version web : 2 dépenses par ligne
        <FdbView
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            paddingHorizontal: 5,
          }}
        >
          {item.expenses.map((expense) => (
            <FdbView 
              key={expense.id} 
              style={{
                width: '48%',
                marginBottom: 10,
              }}
            >
              <DepenseItem item={expense} isInGrid={true} />
            </FdbView>
          ))}
        </FdbView>
      ) : (
        // Version mobile : 1 dépense par ligne
        <>
          {item.expenses.map((expense) => (
            <DepenseItem key={expense.id} item={expense} isInGrid={false} />
          ))}
        </>
      )}
    </View>
    );
  }, [getDateLabel]);

  if (error) {
    return (
      <FdbView
        style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
      >
        <NormalText style={{ color: "red" }}>{error}</NormalText>
      </FdbView>
    );
  }

  return (
    <>
      <StackScreen leftIcon title="Dépenses" />
      <FdbView style={{ flex: 1 }}>
        <FdbView
          style={{ flex: 1, paddingHorizontal: 10, paddingVertical: 10 }}
        >            
            {/* Filtre par date personnalisé */}
            <FdbView row ai="center" jc="center" mt={10} style={{ 
              borderRadius: 10, 
              backgroundColor: "#F5F5F5", // Fond transparent pour s'harmoniser
              borderWidth: 0,
              marginVertical: 20, 
              marginHorizontal: 10,
            }}>
              <FdbView flex style={{
                backgroundColor: "#F5F5F5", // Même fond blanc que l'input de recherche
                height: 50,
                borderWidth: 0, // Suppression de la bordure pour correspondre à l'input de recherche
              }}>
                <InputForm
                  date
                  value={dateFilter.min}
                  minimumDate={getSafeMinimumDate()}
                  maximumDate={getSafeMaximumDate()}
                  onChange={(date) => {
                    // Protection contre le bug iOS du 1er janvier 1970
                    if (!isValidDate(date)) {
                      console.warn("📅 Date début dépenses invalide ignorée");
                      return;
                    }
                    
                    setActive(undefined);
                    setDateFilter((old) => ({ ...old, min: date }));
                  }}
                  placeholderTextColor="black"
                  placeholder="Date début"
                  minHeight={50}
                  maxHeight={50}
                  inputContainerStyle={{
                    borderTopWidth: 0,
                    backgroundColor: "#F5F5F5",
                    borderLeftWidth: 0,
                    borderRightWidth: 0,
                    // borderBottomWidth: 0,
                  }}
                  inputStyle={{ fontSize: 12, fontWeight: "700" }}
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
              <FdbView style={{ 
                flex: 1,
                backgroundColor: "#F5F5F5", // Même fond blanc que l'input de recherche
                height: 50,
                elevation: 0, // Même elevation que l'input de recherche
                borderWidth: 0, // Suppression de la bordure pour correspondre à l'input de recherche
              }}>
                <InputForm
                  date
                  minimumDate={dateFilter.min ? moment(dateFilter.min).toDate() : getSafeMinimumDate()}
                  onChange={(date) => {
                    // Protection contre le bug iOS du 1er janvier 1970
                    if (!isValidDate(date)) {
                      console.warn("📅 Date fin dépenses invalide ignorée");
                      return;
                    }
                    
                    setActive(undefined);
                    setDateFilter((old) => ({ ...old, max: date }));
                  }}
                  value={dateFilter.max}
                  minHeight={50}
                  placeholderTextColor="#000"
                  placeholder="Date fin"
                  maxHeight={50}
                  inputContainerStyle={{
                    borderTopWidth: 0,
                    backgroundColor: "#F5F5F5",
                    borderLeftWidth: 0,
                    borderRightWidth: 0,
                    // borderBottomWidth: 0,
                  }}
                  inputStyle={{ fontSize: 12, fontWeight: "bold" }}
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

              {!!(dateFilter.min || dateFilter.max) && (
                <TouchableOpacity
                  onPress={resetDateFilter}
                  style={{ 
                    padding: 5,
                    backgroundColor: "#F5F5F5", // Même fond blanc que les inputs
                    borderRadius: 20,
                    elevation: 0, // Même elevation que les inputs
                    borderWidth: 0, // Suppression de la bordure pour correspondre
                  }}
                >
                  <MaterialIcons
                    name="close"
                    size={18}
                    color={colors.error}
                  />
                </TouchableOpacity>
              )}
            </FdbView>
          <SearchBar
            platform="default"
            placeholder="Rechercher une dépense"
            placeholderTextColor={"#A9A9A9"}
            onChangeText={handleSearch}
            value={search}
            clearIcon={false}
            searchIcon={{
              color: "#F78F06",
            }}
            containerStyle={{
              backgroundColor: "transparent",
              borderBottomWidth: 0,
              borderTopWidth: 0,
              padding: 0,
              marginHorizontal: 10,
              marginBottom: filteredData.length > 0 ? 10 : 0,
            }}
            inputContainerStyle={{
              backgroundColor: "white",
              borderRadius: 8,
              height: 45,
              // elevation: 3,
              flexDirection: "row-reverse",
            }}
            inputStyle={{ fontSize: 14, fontFamily: "Montserrat" }}
          />
          <FdbView
            style={{
              marginBottom: 10,
              marginHorizontal: 10,
            }}
          >
            {/* <DashboardDateFilter
              active={active}
              onPress={handleDateFilterPress}
            /> */}

          </FdbView>
          <FdbFlatList
            data={useMemo(() => 
              Array.isArray(filteredData)
                ? groupExpensesByDate(filteredData)
                : [], [filteredData, groupExpensesByDate]
            )}
            loading={loading}
            skeletonType="expense"
            skeletonCount={5}
            contentContainerStyle={{ paddingBottom: 60 }}
            keyExtractor={useCallback((item: { date: string; expenses: Expense[] }, index: number) => {
              // Protection contre les éléments undefined/null
              if (!item || !item.date) {
                console.warn("📅 keyExtractor: élément invalide détecté:", item);
                return `fallback-${index}`;
              }
              return item.date;
            }, [])}
            renderItem={renderDateGroup}
            ListEmptyComponent={useMemo(() => 
              !loading ? (
                <FdbView flex ai="center" jc="center" mt={170}>
                  <Image
                    source={require("../../../assets/icons/empty-expense-small.png")}
                    style={{
                      width: DIMENSIONS.width * 0.3,
                      height: DIMENSIONS.width * 0.3,
                      marginBottom: 30,
                      borderRadius: 200,
                    }}
                    resizeMode="contain"
                  />
                  <NormalText
                    style={{
                      textAlign: "center",
                      color: "#999",
                      paddingHorizontal: 20,
                      fontFamily: "Montserrat",
                    }}
                  >
                    {search
                      ? "Aucune dépense ne correspond à votre recherche"
                      : 'Aucune dépense enregistrer pour le moment. Cliques sur le "+" pour commencer.'}
                  </NormalText>
                </FdbView>
              ) : null, [loading, search]
            )}
          />
          <FAB
            icon={{ name: "add", color: "white" }}
            onPress={() => router.navigate("/(tabs)/(modules)/add-depense")}
            containerStyle={{ position: "absolute", bottom: 10, right: 10 }}
            color={AppColors.primary}
          />
        </FdbView>
      </FdbView>
    </>
  );
};

const DepenseItem = React.memo(({ item, isInGrid = false }: { item: Expense, isInGrid?: boolean }) => {
  const { deleteExpense, fetchExpenses } = useExpenseMutations();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const user = useUser();
  const isSubSeller = useMemo(() => !!user?.proprietaire, [user?.proprietaire]);

  const handlePress = useCallback(() => {
    router.push({
      pathname: "/(tabs)/(modules)/detail-depense",
      params: { id: item.id },
    });
  }, [item.id]);

  const handleDelete = useCallback(() => {
    setShowDeleteModal(true);
  }, []);

  const confirmDelete = useCallback(async () => {
    try {
      await deleteExpense(item.id);
      await fetchExpenses();
      setShowSuccessModal(true);
      setTimeout(() => {
        setShowSuccessModal(false);
      }, 1500);
    } catch (error) {
      Alert.alert("Erreur", "Une erreur est survenue lors de la suppression");
    }
  }, [deleteExpense, fetchExpenses, item.id]);

  const handleEdit = useCallback(() => {
    router.push({
      pathname: "/(tabs)/(modules)/update-depense",
      params: { id: item.id },
    });
  }, [item.id]);

  const getTimeAgo = useCallback((dateString: string) => {
    if (!dateString) {
      return "Date inconnue";
    }
    
    const date = new Date(dateString);
    // Vérifier si la date est valide
    if (isNaN(date.getTime())) {
      console.warn("📅 Date invalide dans getTimeAgo:", dateString);
      return "Date invalide";
    }
    
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) {
      return "À l'instant";
    }

    const minutes = Math.floor(diffInSeconds / 60);
    if (minutes < 60) {
      return `Il y a ${minutes} min`;
    }

    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
      return `Il y a ${hours} h`;
    }

    const days = Math.floor(hours / 24);
    if (days === 1) {
      return "Hier";
    }

    if (days < 30) {
      return `Il y a ${days} j`;
    }

    const months = Math.floor(days / 30);
    if (months < 12) {
      return `Il y a ${months} mois`;
    }

    return moment(date).format("DD/MM/YYYY");
  }, []);

  return (
    <>
      <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
        <FdbView
          bg="#FFF"
          px={15}
          py={15}
          mb={12}
          mx={isInGrid ? 0 : 10}
          style={{
            borderRadius: 12,
            borderWidth: 1,
            borderColor: "#EAEAEA",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 2,
            // elevation: 3,
          }}
        >
          <FdbView row jc="space-between" ai="flex-start">
            <FdbView flex={1} pr={10}>
              <NormalText
                style={{
                  fontSize: 16,
                  color: "#333",
                  marginBottom: 8,
                  lineHeight: 20,
                  fontWeight: "700", // Plus léger que bold (700)
                  fontFamily: "Montserrat",
                }}
              >
                {item.title}
              </NormalText>

              <FdbView
                style={{
                  backgroundColor: "#F5F5F5",
                  borderRadius: 100,
                  paddingHorizontal: 40,
                  paddingVertical: 4,
                  alignSelf: "flex-start",
                  marginBottom: 4,
                }}
              >
                <NormalText
                  style={{
                    fontSize: 13,
                    color: "#666",
                    lineHeight: 18,
                    fontFamily: "Montserrat",
                  }}
                >
                  {item.type === "autre" && item.custom_type
                    ? item.custom_type
                    : item.type}
                </NormalText>
              </FdbView>

              <NormalText
                style={{
                  fontSize: 12,
                  color: "#999",
                  lineHeight: 16,
                  fontFamily: "Montserrat",
                }}
              >
                {!isSubSeller && (
                  <NormalText
                    style={{
                      color: AppColors.primary,
                      fontSize: 12,
                      marginTop: 3,
                    }}
                  >
                    <NormalText
                      style={{ color: "grey", fontSize: 12, marginTop: 3 }}
                    >
                      Ajouté par{ " "}
                    </NormalText>
                    {item.vendeur_prenom} {item.vendeur_nom}
                  </NormalText>
                )}
                <NormalText>
                  {" "}
                  {getTimeAgo(item.date_ajout_personnalise || item.date || new Date().toISOString())}{" "}
                </NormalText>
              </NormalText>
            </FdbView>

            <FdbView ai="flex-end">
              <NormalText
                style={{
                  fontSize: 17,
                  marginBottom: 8,
                  lineHeight: 20,
                  fontWeight: "700", // Plus léger que bold (700)
                  fontFamily: "Montserrat",
                }}
              >
                {item.amount} XOF
              </NormalText>

              <FdbView row jc="space-between" mt={10}>
                {!isSubSeller && (
                  <TouchableOpacity onPress={handleDelete}>
                    <Image
                      source={require("../../../assets/icons/delete.png")}
                      style={{ width: 20, height: 20, marginRight: 15 }}
                    />
                  </TouchableOpacity>
                )}
                <TouchableOpacity onPress={handleEdit}>
                  <Image
                    source={require("../../../assets/icons/edit.png")}
                    style={{ width: 20, height: 20 }}
                  />
                </TouchableOpacity>
              </FdbView>
            </FdbView>
          </FdbView>
        </FdbView>
      </TouchableOpacity>

      {/* ANCIENNE VERSION - Utilise ConfirmationModal */}
      {/* <ConfirmationModal
        visible={showDeleteModal}
        onHide={() => setShowDeleteModal(false)}
        title="Confirmation de suppression"
        description="Voulez-vous vraiment supprimer cette dépense ?"
        onSubmit={(ok) => {
          if (ok) {
            confirmDelete();
          } else {
            setShowDeleteModal(false);
          }
        }}
        confirmText="Supprimer"
        cancelText="Annuler"
      /> */}

      {/* NOUVELLE VERSION - Utilise CustomModal */}
      <CustomModal
        visible={showDeleteModal}
        onHide={() => setShowDeleteModal(false)}
        type="confirmation"
        title="Confirmation"
        message="Voulez-vous vraiment supprimer cette dépense ?"
        onConfirm={() => {
          setShowDeleteModal(false);
          // Attendre que le modal de confirmation soit fermé avant de lancer la suppression
          setTimeout(() => {
            confirmDelete();
          }, 300); // Délai pour s'assurer que le modal est fermé
        }}
        confirmText="Supprimer"
        cancelText="Annuler"
      />

      {/* <SuccessModal
        visible={showSuccessModal}
        onHide={() => setShowSuccessModal(false)}
        title="Dépense supprimée avec succès"
      /> */}
      <CustomModal
        visible={showSuccessModal}
        onHide={() => setShowSuccessModal(false)}
        type="Félicitation🎉"
        title="Félicitation🎉"
        message="dépense supprimée avec succès"
        autoHide={true}
        autoHideDelay={1000}
      />
    </>
  );
}, (prevProps, nextProps) => {
  // Fonction de comparaison personnalisée pour éviter les re-renders inutiles
  return (
    prevProps.item.id === nextProps.item.id &&
    prevProps.item.title === nextProps.item.title &&
    prevProps.item.amount === nextProps.item.amount &&
    prevProps.item.type === nextProps.item.type &&
    prevProps.item.date === nextProps.item.date &&
    prevProps.isInGrid === nextProps.isInGrid
  );
});

export default Depenses;
