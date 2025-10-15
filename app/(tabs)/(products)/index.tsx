import { Button, Image, SearchBar } from "@rneui/themed";
import { router, useNavigation } from "expo-router";
import * as React from "react";
import { useState } from "react";

import { BottomSheetBackdrop, BottomSheetModal } from "@gorhom/bottom-sheet";
import { ActivityIndicator, Modal, Platform, TouchableOpacity, View } from "react-native";
import {
  FloatingButtonAction,
  FloatingButtonActionItem,
} from "../../../components/common";
import {
  InputItemProps,
  renderInputs,
  useFormData,
  useKeyboard,
} from "../../../components/Form";
import StackScreen from "../../../components/StackScreen";
import { FdbView, OutlineButton } from "../../../components/Utils";
import { DIMENSIONS } from "../../../constants/constants";
import { useAppDispatch, useUser } from "../../../redux/root";
import { CustomModal } from "../../../shared/CustomModal";
import { FdbFlatList } from "../../../shared/FdbFLatlist";
import {
  InputForm,
  MyCheckbox,
  TouchableComponent,
} from "../../../shared/Input";
import Loader from "../../../shared/Loader";
import {
  SeuilAlert,
  SheetContainer,
  SuccessModal,
} from "../../../shared/Modals";
import { default as MyIcon, default as MyIconProps } from "../../../shared/MyIcon";
import { BoldText, NormalText } from "../../../shared/Texts";
import { AppColors, useTc } from "../../../theme/theme";
import { Product, ProductFormData } from "../../../types";
import {
  getProductImage,
  usePaginatedQuery,
  useQuery,
} from "../../../utils/api/common.api";
import { ProductApi, ProductQuery } from "../../../utils/api/product.api";
import { useDownloadProducts } from "../../../utils/download";
import { formatDecial, useFormatAmount } from "../../../utils/formatter";
import {
  getCommonFdbCommonProps,
  getPromoPrice,
  getPromotionFormProduct,
  isTablet,
  useAllCategories,
  useHasAccess,
  useLazySubCategoriesByCategory,
} from "../../../utils/hooks";
import { useFilterProducts } from "../../../utils/hooks/use-filter-products";
import { HomeHeader } from "../home";
import { useImportProductsModal } from "./add-product";
import { HeaderButtons } from "./detail-product";

//  Skeleton loader pour les produits
const ProductSkeleton = React.memo(() => {
  const renderSkeletonItem = () => (
    <FdbView
      style={{
        backgroundColor: "#F0F0F0",
        borderRadius: 8,
        margin: 5,
        padding: 10,
        height: isTablet() ? 200 : 150,
      }}
    >
      <FdbView
        style={{
          height: isTablet() ? 120 : 80,
          backgroundColor: "#E0E0E0",
          borderRadius: 4,
          marginBottom: 8,
        }}
      />
      <FdbView
        style={{
          height: 16,
          backgroundColor: "#E0E0E0",
          borderRadius: 4,
          width: "80%",
          marginBottom: 4,
        }}
      />
      <FdbView
        style={{
          height: 14,
          backgroundColor: "#E0E0E0",
          borderRadius: 4,
          width: "60%",
          marginBottom: 4,
        }}
      />
      <FdbView
        style={{
          height: 14,
          backgroundColor: "#E0E0E0",
          borderRadius: 4,
          width: "40%",
        }}
      />
    </FdbView>
  );

  return (
    <FdbView style={{ padding: 10 }}>
      {isTablet() ? (
        <FdbView row>
          {renderSkeletonItem()}
          {renderSkeletonItem()}
          {renderSkeletonItem()}
        </FdbView>
      ) : (
        <>
          {renderSkeletonItem()}
          {renderSkeletonItem()}
          {renderSkeletonItem()}
        </>
      )}
    </FdbView>
  );
});

const Products = () => {
  const navigation = useNavigation();
  const {
    isSelected,
    onSelect,
    selectionEnabled,
    selections,
    disableSelection,
  } = useSelectProducts();
  const user = useUser();
  const { sellerSlug } = useHasAccess();
  const { data: categories } = useAllCategories();

  const { handleShow, renderModal } = useAddCatModal(() => {
    disableSelection();
  }, selections);

  // 👉 DUPLIQUER un produit (préremplir l'écran d'ajout)
  const handleDupliquer = (productSlug: string) => {
    const productToDuplicate =
      props.data?.find((p) => p.slug === productSlug) || undefined;
    if (!productToDuplicate) return;

    const duplicateData = {
      nom: `${productToDuplicate.nom} (Copie)`,
      description: productToDuplicate.description,
      prix: productToDuplicate.prix,
      cout_de_revient: productToDuplicate.cout_de_revient,
      categorie:
        typeof productToDuplicate.categorie === "object"
          ? productToDuplicate.categorie?.id
          : productToDuplicate.categorie,
      sous_categorie:
        typeof productToDuplicate.sous_categorie === "object"
          ? productToDuplicate.sous_categorie?.id
          : productToDuplicate.sous_categorie,
      type: productToDuplicate.type,
      stock: productToDuplicate.stock,
      seuil: productToDuplicate.seuil,
      est_en_avant: false,
      variations:
        productToDuplicate.variations?.map((v) => ({
          taille: v.taille,
          couleur: v.couleur,
          quantite: v.quantite,
          seuil: v.seuil,
          active: v.active,
          produit: 0,
          images: v.images,
        })) || [],
    };

    disableSelection();

    router.navigate({
      pathname: "/(tabs)/(products)/add-product",
      params: {
        duplicate: "true",
        productData: JSON.stringify(duplicateData),
      },
    });
  };

  const [search, setSearch] = useState("");
  const { query, setQuery } = useQuery<ProductQuery>({
    categorie: "",
    q: "",
    slug: sellerSlug || "",
    // @ts-ignore
    stock: "",
  });

  React.useEffect(() => {
    if (sellerSlug && query.slug !== sellerSlug) {
      console.log("✅ sellerSlug disponible, mise à jour de la requête produits (liste):", sellerSlug);
      setQuery((old) => ({ ...old, slug: sellerSlug }));
    }
  }, [sellerSlug, query.slug, setQuery]);

  //  Charger tous les produits avec cache agressif
  const props = usePaginatedQuery<Product, ProductQuery>(
    ProductApi.useProductsQuery,
    query
  );

  // Filtre hybride (local + serveur) par "search"
  const { products: filteredProducts, isSearchingServer } = useFilterProducts(
    props.data, 
    search, 
    sellerSlug 
  );

  const isEmpty =
    !search && !query.categorie && !props.loading && props.count <= 0;


  const isReallyLoading = React.useMemo(() => {
    return props.loading || props.fetching || (props.data.length > 0 && filteredProducts.length === 0 && !search);
  }, [props.loading, props.fetching, props.data.length, filteredProducts.length, search]);

  //  État de refresh pour pull-to-refresh
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  //  Fonction de refresh optimisée
  const handleRefresh = React.useCallback(async () => {
    console.log("🔄 Refresh manuel des produits...");
    setIsRefreshing(true);
    try {
      await props.refetch();
      console.log("✅ Refresh des produits terminé");
    } catch (error) {
      console.error("❌ Erreur lors du refresh des produits:", error);
    } finally {
      setIsRefreshing(false);
    }
  }, [props.refetch]);

  //  Optimisation du refetch lors du focus de l'écran
  React.useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      // Refetch seulement si les données sont anciennes (plus de 5 minutes)
      console.log("🔄 Focus sur l'écran des produits - Refetch automatique");
      props.refetch();
    });

    return unsubscribe;
  }, [navigation, props.refetch]);

  return (
    <>
      <HomeHeader title="Produits" />
      {renderModal()}
      <StackScreen />
      <FdbView px={10} py={0} my={10}>
        <FdbView row ai="center">
          <FdbView flex={2}>
            <SearchBar
              platform="default"
              placeholderTextColor={"#A9A9A9"}
              placeholder="Rechercher produit"
              onChangeText={setSearch}
              value={search}
              clearIcon={search.length > 0}
              searchIcon={{
                color: "#F78F06",
              }}
              containerStyle={{
                backgroundColor: "transparent",
                borderBottomWidth: 0,
                borderTopWidth: 0,
                padding: 0,
                marginHorizontal: 1,
              }}
              inputContainerStyle={{
                backgroundColor: "white",
                borderRadius: 8,
                height: 40,
                elevation: 3,
                flexDirection: "row-reverse",
                alignItems: "center",
                borderWidth: isSearchingServer ? 1 : 0,
                borderColor: isSearchingServer ? "#F78F06" : "transparent",
              }}
              inputStyle={{
                fontSize: 14,
                fontFamily: "Montserrat",
              }}
              showLoading={isSearchingServer}
            />
          </FdbView>
          <FdbView flex={1.5}>
            <InputForm
              value={query.categorie}
              onChange={(val) =>
                setQuery((old) => ({ ...old, categorie: val }))
              }
              placeholder="Catégorie"
              placeholderTextColor="#000"
              maxHeight={50}
              inputStyle={{ fontSize: 14, fontFamily: "Montserrat" }}
              inputContainerStyle={{
                backgroundColor: "white",
                borderRadius: 8,
                height: 40,
                elevation: 3,
                flexDirection: "row-reverse",
                alignItems: "center",
                justifyContent: "center",
                marginVertical: 0,
                borderColor: "#fff",
                marginHorizontal: 0,
                marginTop: 5,
                paddingHorizontal: 0,
              }}
              minHeight={40}
              all
              allLabel="Toutes"
              items={categories
                .filter((c) => !c.is_archived)
                .map((c) => ({ label: c.nom, value: c.slug }))}
            />
          </FdbView>
          <FdbView flex={1}>
            <InputForm
              value={query.stock}
              onChange={(val) => setQuery((old) => ({ ...old, stock: val }))}
              placeholder="Stock"
              placeholderTextColor="#000"
              maxHeight={50}
              inputStyle={{ fontSize: 14, fontFamily: "Montserrat" }}
              inputContainerStyle={{
                backgroundColor: "white",
                borderRadius: 8,
                height: 40,
                elevation: 3,
                flexDirection: "row-reverse",
                alignItems: "center",
                justifyContent: "center",
                marginVertical: 0,
                borderColor: "#fff",
                marginHorizontal: 1,
                marginTop: 5,
                paddingHorizontal: 0,
              }}
              minHeight={40}
              all
              allLabel="Tous"
              items={[
                { value: "1", label: "En Stock" },
                { value: "0", label: "Rupture de stock" },
              ]}
            />
          </FdbView>
        </FdbView>
      </FdbView>

      {isEmpty && (
        <>
          <EmptyScreen
            image={require("../../../assets/icons/cart.png")}
            title="Avant d’effectuer des opérations de ventes, il vous faut des produits"
            onPress={() => router.navigate("/(tabs)/(products)/add-product")}
          />
          <FloatingButton />
        </>
      )}

      {!isEmpty && (
        <>
          <FdbFlatList
            emptyMessage={
              props.loading
                ? ""
                : query.stock === "0"
                ? "Aucun produit en rupture de stock"
                : "Aucun produit trouvé"
            }
            contentContainerStyle={{ padding: 10, paddingBottom: 60 }}
            keyField="id"
            renderItem={({ item }) => {
              if (!item) return null;
              const selected = isSelected(item.slug);
              return (
                <ProductItem
                  selected={selected}
                  selectionEnabled={selectionEnabled}
                  onSelect={() => onSelect(item.slug)}
                  item={item}
                />
              );
            }}
            data={filteredProducts}
            numColumns={isTablet() ? 3 : 1}
            //  Pull-to-refresh pour les produits
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            ListEmptyComponent={
              isReallyLoading || isSearchingServer ? (
                <ProductSkeleton />
              ) : (
                <FdbView py={50} ai="center">
                  <BoldText>
                    {search.trim().length > 0
                      ? "Aucun produit trouvé pour cette recherche"
                      : query.stock === "0"
                      ? "Aucun produit en rupture de stock"
                      : "Aucun produit trouvé"}
                  </BoldText>
                  {search.trim().length > 0 && (
                    <NormalText style={{ textAlign: "center", marginTop: 10, color: "#666" }}>
                      Recherche effectuée localement et sur le serveur
                    </NormalText>
                  )}
                </FdbView>
              )
            }
            {...(isTablet()
              ? {
                  columnWrapperStyle: {
                    justifyContent: "space-between",
                    alignItems: "stretch",
                  },
                }
              : {})}
            {...getCommonFdbCommonProps(props)}
          />

          {!selectionEnabled && <FloatingButton />}

          {selectionEnabled && (
            <View>
              <HeaderButtons
                cancelButtonText="Annuler"
                confirmButtonText="Changer de catégorie"
                onPressCancel={() => {
                  disableSelection();
                }}
                onPressConfirm={() => {
                  handleShow();
                }}
                showBackButton={false}
                confirmButtonProps={{ disabled: !!!selections?.length }}
                leftTitle=""
                showDupliquerButton={selections?.length === 1}
                onPressDupliquer={() => {
                  if (selections && selections.length === 1) {
                    handleDupliquer(selections[0]);
                  }
                }}
              />
            </View>
          )}
        </>
      )}
    </>
  );
};

export default () => {
  return <Products />;
};

export function FloatingButton() {
  const user = useUser();
  const { onShow, renderModal } = useImportProductsModal();
  const { loading: downloading, onDonwload } = useDownloadProducts();

  const actions: FloatingButtonActionItem[] = [
    {
      image: { name: "file-import", type: "font-awesome-5", color: "white" },
      onPress: () => {
        if (typeof onShow === "function") onShow();
      },
      title: "Importer des produits",
    },
    {
      image: { name: "download", type: "antdesign", color: "white" },
      onPress: () => {
        onDonwload(user?.slug || "");
      },
      title: "Exporter",
    },
    {
      // @ts-ignore
      image: { name: "add", color: "white" },
      title: "Ajouter un produit",
      onPress: () => router.navigate("/(tabs)/(products)/add-product"),
    },
  ];

  return (
    <>
      {renderModal()}
      <Loader visible={downloading} title="Téléchargement..." />
      <FloatingButtonAction actions={actions} />
    </>
  );
}

const width =
  (DIMENSIONS.width - (isTablet() ? 30 : 20)) / (isTablet() ? 3 : 1);

export const useSelectProducts = () => {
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

export function ProductItem({
  item,
  fromCat,
  onSelect,
  selected,
  selectionEnabled,
}: {
  item: Product;
  selected?: boolean;
  onSelect?: () => void;
  selectionEnabled?: boolean;
  fromCat?: boolean;
}) {
  if (!item) return null;
  
  const colors = useTc();
  const formatAmount = useFormatAmount();
  const IMG_WIDTH = width * 0.32;
  const promo = getPromotionFormProduct(item);
  const price = getPromoPrice(item.prix, promo?.taux ?? 0);
  const { stock_management } = useHasAccess();
  return (
    <FdbView
      style={{
        borderRadius: 10,
        overflow: "hidden",
        width,
      }}
      bg="#FFF"
      mb={7}
      flex
      row
      ai="center"
      mx={isTablet() ? 2.5 : 0}
    >
      {selectionEnabled && (
        <View>
          <MyCheckbox
            label={<View />}
            checked={!!selected}
            onChange={onSelect}
            value={!!selected}
          />
        </View>
      )}
      <FdbView flex>
        <TouchableComponent
          onLongPress={() => {
            if (onSelect) onSelect();
          }}
          onPress={() => {
            if (selectionEnabled) {
              onSelect?.();
            } else {
              if (fromCat) {
                router.navigate(
                  `/(tabs)/(categories)/detail-product-category?slug=${item.slug}`
                );
              } else {
                router.navigate(
                  `/(tabs)/(products)/detail-product?slug=${item.slug}`
                );
              }
            }
          }}
        >
          <FdbView row jc="space-between" ai="stretch">
            <Image
              source={getProductImage(item)}
              resizeMode="cover"
              style={{ width: IMG_WIDTH - 15, height: IMG_WIDTH }}
            />
            <FdbView flex style={{ padding: 10 }}>
              <FdbView row ai="flex-start" jc="space-between">
                <BoldText semibold={false} fz={14} flex>
                  {item.nom}
                </BoldText>
                <FdbView ai="flex-end">
                  <BoldText semibold fz={13}>
                    {formatAmount(price)}
                  </BoldText>
                  {!!promo && (
                    <BoldText
                      style={{ textDecorationLine: "line-through" }}
                      semibold
                      fz={10}
                    >
                      {formatAmount(item.prix)}
                    </BoldText>
                  )}
                  <SeuilAlert small item={item} />
                </FdbView>
              </FdbView>
              <FdbView mt={5} row ai="center">
                {stock_management && (
                  <FdbView row ai="center">
                    <Image
                      source={require("../../../assets/icons/stock.png")}
                      style={{ width: 15, height: 15 }}
                    />
                    <BoldText light my={5} fz={13} ml={3}>
                      {formatDecial(item.stock)}
                    </BoldText>
                  </FdbView>
                )}
                <FdbView row ai="center" ml={10}>
                  <Image
                    source={require("../../../assets/icons/nbvente.png")}
                    style={{ width: 15, height: 15 }}
                  />
                  <BoldText light my={5} fz={13} ml={3}>
                    {item.nbfoisvendu}
                  </BoldText>
                </FdbView>
              </FdbView>
              <FdbView mt="auto" row ai="center" jc="space-between">
                <NormalText flex light my={5} fz={16}>
                  {item.categorie.nom}
                </NormalText>
                {item.is_archived && (
                  <BoldText
                    style={{ color: colors.error }}
                    semibold={false}
                    fz={16}
                  >
                    Archivé
                  </BoldText>
                )}
              </FdbView>
            </FdbView>
          </FdbView>
        </TouchableComponent>
      </FdbView>
    </FdbView>
  );
}

type EmptyScreenProps = { image: number; title: string; onPress: () => any };

export function EmptyScreen(props: EmptyScreenProps) {
  const CIRCLE_WIDTH = DIMENSIONS.height * 0.25;
  return (
    <FdbView ai="center" jc="center" flex>
      <FdbView
        ai="center"
        jc="center"
        style={{
          width: CIRCLE_WIDTH,
          height: CIRCLE_WIDTH,
          borderRadius: CIRCLE_WIDTH,
          backgroundColor: "#FFEAD2",
        }}
      >
        <Image
          resizeMode="contain"
          source={props.image}
          style={{ width: CIRCLE_WIDTH * 0.5, height: CIRCLE_WIDTH * 0.5 }}
        />
      </FdbView>
      <NormalText px={40} ta="center" my={40}>
        {props.title}
      </NormalText>
      <FdbView>
        <Button
          color="secondary"
          buttonStyle={{ paddingHorizontal: 40 }}
          title={"Ajouter"}
          titleStyle={{ color: "#FFF" }}
          onPress={props.onPress}
        />
      </FdbView>
    </FdbView>
  );
}

/** ---------- Modal Changer de catégorie ---------- */

function useAddCat(cb: () => void, selections?: string[]) {
  const { data: categories } = useAllCategories();
  const [catSlug, setCatSlug] = React.useState("");
  const { data: subCats, loading: loadingSubCats } =
    useLazySubCategoriesByCategory(catSlug);

  const [exec, { isLoading }] = ProductApi.useUpdateCatMutation();
  const [success, setSuccess] = React.useState(false);

  const { data, onChange, errors, onSubmitForm, setErrors } =
    useFormData<ProductFormData>(
      {
        categorie: "",
        sous_categorie: "",
      },
      (Yup) => ({
        categorie: Yup.string().required().label("Catégorie"),
      })
    );

  const onSubmit = React.useCallback(
    async ({ categorie, sous_categorie }: ProductFormData) => {
      let dta: ProductFormData = { categorie: categorie };
      if (sous_categorie) dta.sous_categorie = sous_categorie;
      // @ts-ignore
      else dta.sous_categorie = null;

      if (selections) {
        for (let i of selections) {
          await exec({ slug: i, data: dta });
        }
      }
      onChange({ categorie: "", sous_categorie: "" });
      cb();
    },
    [selections]
  );

  React.useEffect(() => {
    if (data.categorie) {
      const finded = categories.find((d) => d.id == data.categorie);
      setCatSlug(finded ? finded.slug : "");
    } else setCatSlug("");
  }, [categories, data.categorie]);

  const inputs: InputItemProps<ProductFormData>[] = [
    {
      name: "categorie",
      placeholder: "Catégorie",
      label: "Catégorie",
      all: false,
      items: categories
        .filter((c) => !c.is_archived)
        .map((c) => ({ label: c.nom, value: c.id })),
    },
    {
      name: "sous_categorie",
      placeholder: "Sous catégorie",
      label: "Sous catégorie",
      all: false,
      rightIconInside: loadingSubCats,
      items: subCats
        .filter((c) => !c.is_archived)
        .map((c) => ({ label: c.nom, value: c.id })),
      ...(loadingSubCats
        ? {
            rightIcon: <ActivityIndicator color={AppColors.primary} />,
            editable: false,
          }
        : undefined),
    },
  ];

  return {
    inputs,
    onSubmit,
    isLoading,
    onChange,
    errors,
    setErrors,
    onSubmitForm,
    success,
    setSuccess,
    data,
  };
}

const snapPoint = DIMENSIONS.height * (Platform.OS === "web" ? 0.45 : 0.45);

function useAddCatModal(onAdd: () => void, selections?: string[]) {
  const dispatch = useAppDispatch();
  // NOUVELLE VERSION - Modal centré au lieu de BottomSheetModal
  const [isVisible, setIsVisible] = React.useState(false);
  const [keyboardShow] = useKeyboard();

  const handleClose = React.useCallback(() => {
    // NOUVELLE VERSION - Modal centré
    setIsVisible(false);
  }, []);
  const handleShow = React.useCallback(() => {
    // NOUVELLE VERSION - Modal centré
    setIsVisible(true);
  }, []);

  const {
    errors,
    inputs,
    isLoading,
    onChange,
    onSubmit,
    setErrors,
    onSubmitForm,
    setSuccess,
    success,
    data,
  } = useAddCat(() => {
    handleClose();
    setSuccess(true);
    dispatch(ProductApi.util.invalidateTags(["products"]));
  }, selections);

  const renderModal = () => {
    const shown = keyboardShow && Platform.OS === "ios";
    return (
      <>
        <CustomModal
          visible={success}
          onHide={() => {
            setSuccess(false);
            onAdd();
          }}
          type="Félicitation🎉"
          title="Félicitation🎉"
          message="Catégorie mise à jour avec succès"
          autoHide={true}
          autoHideDelay={1000}
        />
        {/* NOUVELLE VERSION - Modal centré au lieu de BottomSheetModal */}
        <Modal
          visible={isVisible}
          transparent
          animationType="fade"
          onRequestClose={handleClose}
          statusBarTranslucent={false}
        >
          <View style={{
            flex: 1,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            justifyContent: "center",
            alignItems: "center",
            padding: 20,
          }}>
            <View style={{
              backgroundColor: "white",
              borderRadius: 20,
              padding: 20,
              width: "100%",
              maxWidth: "100%",
              maxHeight: "80%",
              elevation: 10,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
            }}>
              {/* Bouton fermer */}
              <TouchableOpacity
                onPress={handleClose}
                style={{
                  position: "absolute",
                  top: 15,
                  right: 15,
                  padding: 5,
                  borderRadius: 15,
                  backgroundColor: "#f5f5f5",
                  zIndex: 1,
                }}
              >
                <MyIcon name="close" type="material" size={20} color="#666" />
              </TouchableOpacity>

              <BoldText mb={15} ta="center" fz={28}>
                Changer de catégorie
              </BoldText>
              <FdbView>
                {renderInputs(
                  inputs.map((i) => ({
                    onChange: (v: any) => onChange(i.name, v),
                    value: data[i.name] as string,
                    error: errors[i.name] as string,
                    ...i,
                  }))
                )}

                <Button
                  loading={isLoading}
                  disabled={isLoading}
                  buttonStyle={{ marginTop: 10 }}
                  onPress={() => onSubmitForm(onSubmit)}
                  title="Enregistrer"
                />
                <Button
                  buttonStyle={{ 
                    marginTop: 10, 
                    backgroundColor: "transparent",
                    borderWidth: 1,
                    borderColor: "#ccc",
                  }}
                  titleStyle={{ color: "#666" }}
                  onPress={handleClose}
                  title="Annuler"
                />
              </FdbView>
            </View>
          </View>
        </Modal>
      </>
    );
  };

  return { renderModal, handleShow };
}
