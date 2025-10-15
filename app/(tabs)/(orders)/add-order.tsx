import { router, useLocalSearchParams } from "expo-router";
import moment from "moment";
import * as React from "react";
import { FlatList, Platform, Modal as RNModal, TextInput } from "react-native";
import AddProduct from "../(products)/add-product";
import { HeaderButtons } from "../(products)/detail-product";
import { useKeyboard } from "../../../components/Form";
import Image from "../../../components/Image";
import StackScreen from "../../../components/StackScreen";
import { FdbView } from "../../../components/Utils";
import { DIMENSIONS } from "../../../constants/constants";
import { useAppDispatch, useAppSelector, useUser } from "../../../redux/root";
import {
  onClearOrderForm,
  onDeleteProduct,
  onUpdateCLient,
  onUpdateProduct,
  onUpdateRemise,
} from "../../../redux/slices/order-form.slice";
import AnimatableOpacity from "../../../shared/AnimatableOpacity";
import Avoiding from "../../../shared/Avoiding";
import { FdbFlatList } from "../../../shared/FdbFLatlist";
import { InputForm, TouchableComponent } from "../../../shared/Input";
import KeyboardAwareScrollView from "../../../shared/KeyboardAwareScrollView";
import ModalContainer from "../../../shared/ModalContainer";
import { SeuilAlert } from "../../../shared/Modals";
import MyIcon from "../../../shared/MyIcon";
import ResponsiveModal from "../../../shared/ResponsiveModal";
import Separator from "../../../shared/Separator";
import { BoldText, NormalText } from "../../../shared/Texts";
import { useTc } from "../../../theme/theme";
import { Product, Variation } from "../../../types";
import {
  getProductImage,
  usePaginatedQuery,
  useQuery,
} from "../../../utils/api/common.api";
import { ProductApi, ProductQuery } from "../../../utils/api/product.api";
import { ApiUrl } from "../../../utils/api/URL";
import { formatDecial, useFormatAmount } from "../../../utils/formatter";
import {
  getCommonFdbCommonProps,
  getPromoPrice,
  getPromotionFormProduct,
  isTablet,
  isVarSize,
  useAllCategories,
  useHasAccess,
} from "../../../utils/hooks";
import { useToast } from "../../../utils/time";
import { useCreateOrder } from "./choice-payment-method";

const AddOrder = () => {
  const colors = useTc();

  const { sellerSlug } = useHasAccess();
  const scrollRef = React.useRef<FlatList>(null);
  const toast = useToast();
  const { flash } = useLocalSearchParams<{ flash?: string }>();
  const [isFlashMode] = React.useState(!!flash);
  const { items, total, remise } = useAppSelector((s) => s.orderForm);
  const [all, setAll] = React.useState<Product[]>([]);
  const dispatch = useAppDispatch();
  const { data: categories } = useAllCategories();
  const { isLoading, onSubmit, renderModal } = useCreateOrder();
  const user = useUser();
  const isSubSeller = !!user?.proprietaire;

  const { query, setQuery } = useQuery<ProductQuery>({
    q: "",
    slug: sellerSlug || "",
    stock: "1",
    categorie: "",
  });

  //  Debouncing pour la recherche
  const [searchText, setSearchText] = React.useState(query.q);
  const [debouncedSearchText, setDebouncedSearchText] = React.useState(query.q);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchText(searchText);
    }, 300); // Délai de 300ms

    return () => clearTimeout(timer);
  }, [searchText]);

  React.useEffect(() => {
    if (debouncedSearchText !== query.q) {
      setQuery((old) => ({ ...old, q: debouncedSearchText }));
    }
  }, [debouncedSearchText, query.q, setQuery]);

  React.useEffect(() => {
    if (sellerSlug && query.slug !== sellerSlug) {
      console.log("✅ sellerSlug disponible, mise à jour de la requête produits:", sellerSlug);
      setQuery((old) => ({ ...old, slug: sellerSlug }));
    }
  }, [sellerSlug, query.slug, setQuery]);

  const props = usePaginatedQuery<Product, ProductQuery>(
    ProductApi.useProductsQuery,
    query
  );

  React.useEffect(() => {
    if (isFlashMode) {
      let name = items
        .slice(0, 2)
        .map((c) => c.product.nom)
        .join(", ");
      if (items.length > 2) {
        name += "...";
      }
      dispatch(
        onUpdateCLient({
          nom_client: "",
          prenom_client: name,
          date_de_reception: moment().format("YYYY-MM-DDTHH:mm:ss"),
          statut: "LIVRE",
        })
      );
    } else {
      dispatch(
        onUpdateCLient({
          nom_client: "",
          prenom_client: "",
          date_de_reception: moment().format("YYYY-MM-DDTHH:mm:ss"),
          statut: "NOUVELLE_COMMANDE",
        })
      );
    }
  }, [isFlashMode, items]);

  React.useEffect(() => {
    const products = items.map((c) => c.product).reverse();
    const ids = products.map((c) => c.id);
    setAll([
      ...products,
      ...props.data.filter((f) => !f.is_archived && !ids.includes(f.id)),
    ]);
  }, [props.data, items]);

  const shouldShowEmptyMessage = React.useMemo(() => {
    const isLoading = props.loading || props.fetching;
    return !isLoading && props.data.length === 0 && all.length === 0;
  }, [props.loading, props.fetching, props.data.length, all.length]);

  //  Validation optimisée des produits
  const validateProducts = () => {
    console.log(" Validation des produits en cours...");
    
    const errors: string[] = [];
    
    // Validation en parallèle de tous les produits
    items.forEach((item, index) => {
      if (isVarSize(item.product.type)) {
        const filtered = item.sizes.filter((size) => size.qte > 0);
        if (filtered.length === 0) {
          errors.push(`Veuillez choisir une variation pour le produit: ${item.product.nom}`);
        }
      }
      
      // Validation des quantités
      if (item.qte <= 0) {
        errors.push(`Quantité invalide pour le produit: ${item.product.nom}`);
      }
    });
    
    if (errors.length > 0) {
      console.log("❌ Erreurs de validation:", errors);
      toast(errors[0], true); // Afficher la première erreur
      return false;
    }
    
    console.log("✅ Validation des produits réussie");
    return true;
  };

  const onNext = () => {
    //  Validation optimisée
    if (!validateProducts()) {
      return;
    }
    
    if (isFlashMode) {
      onSubmit("CASH", { montant: String(total - remise) });
    } else {
      if (Platform.OS === "web") {
        router.navigate({
          pathname: "/(tabs)/(orders)/add-infos-client",
          params: {
            ignored: 1,
          },
        });
      } else {
        router.navigate("/(tabs)/(orders)/choice-contact");
      }
    }
  };
  const loading = props.loading || props.fetching;
  return (
    <>
      <StackScreen />
      {renderModal()}
      <HeaderButtons
        key={`header-${items.length}`}
        cancelButtonText="Retour"
        confirmButtonText={isFlashMode ? "Enregistrer" : "Suivant"}
        onPressCancel={() => {
          dispatch(onClearOrderForm());
          router.back();
        }}
        onPressConfirm={() => {
          onNext();
        }}
        confirmButtonProps={{
          disabled: items.length === 0 || items.some(item => item.qte === 0),
          loading: isLoading,
        }}
        confirmButtonBackground={colors.success}
        leftTitle={isFlashMode ? "Ajout commande" : "Ajout commande 1/4"}
        // Intervertir les positions : Enregistrer à droite, Retour à gauche
        buttonOrder="reverse"
      />
      <Avoiding behavior="height">
        <FdbView flex>
          <FdbFlatList
            data={all}
            ref={scrollRef}
            numColumns={isTablet() ? 2 : 1}
            removeClippedSubviews={false}
            keyboardShouldPersistTaps="handled"
            maxToRenderPerBatch={10}
            updateCellsBatchingPeriod={50}
            initialNumToRender={8}
            windowSize={10}
            {...(isTablet()
              ? {
                  columnWrapperStyle: {
                    justifyContent: "space-between",
                    alignItems: "stretch",
                  },
                }
              : {})}
            ListHeaderComponent={(() => {
              const [showAddProduct, setShowAddProduct] = React.useState(false);
              return (
                <>
                  <FdbView>
                    <BoldText fz={16} my={10}>
                      {isFlashMode ? "CHOISIR LES PRODUITS" : "1. CHOISIR LES PRODUITS"}
                    </BoldText>
                    <FdbView px={10} py={2.5} row ai="center">
                      <FdbView flex>
                        <InputForm
                          value={searchText}
                          onChange={(val) => setSearchText(val)}
                          inputContainerStyle={{
                            paddingHorizontal: 7.5,
                            height: undefined,
                            borderColor: "#FFF",
                            borderWidth: 0,
                          }}
                          inputStyle={{ fontSize: 12 }}
                          minHeight={45}
                          marginVertical={0}
                          maxHeight={45}
                          input
                          placeholder="Rechercher ici"
                        />
                      </FdbView>
                      <FdbView mx={2.5} />
                      <FdbView flex>
                        <InputForm
                          value={query.categorie}
                          onChange={(val) => setQuery((old) => ({ ...old, categorie: val }))}
                          placeholder="Catégorie"
                          inputContainerStyle={{
                            paddingHorizontal: 7.5,
                            height: undefined,
                            borderColor: "#FFF",
                          }}
                          inputStyle={{ fontSize: 12 }}
                          minHeight={45}
                          marginVertical={0}
                          maxHeight={45}
                          all
                          allLabel="Toutes"
                          items={categories.filter((c) => !c.is_archived).map((c) => ({ label: c.nom, value: c.slug }))}
                        />
                      </FdbView>
                      <FdbView mx={5} />
                      {!isSubSeller && (
                        <TouchableComponent onPress={() => setShowAddProduct(true)}>
                          <FdbView ai="center" jc="center" style={{ padding: 6 }}>
                            <MyIcon name="plus-square" type="antdesign" color={colors.primary} size={24} />
                          </FdbView>
                        </TouchableComponent>
                      )}
                    </FdbView>
                  </FdbView>
                  <ResponsiveModal
                    visible={showAddProduct}
                    onRequestClose={() => setShowAddProduct(false)}
                    size="large"
                  >
                    <AddProduct onClose={() => setShowAddProduct(false)} onSuccess={() => {
                      setShowAddProduct(false);
                      props.refetch?.();
                    }} />
                  </ResponsiveModal>
                </>
              );
            })()}
            emptyMessage={shouldShowEmptyMessage ? "Aucun produit trouvé" : ""}
            contentContainerStyle={{ padding: 10 }}
            keyField="id"
            renderItem={({ item }) => {
              if (!item) return null;
              return (
                <OrderProductItem
                  scrollTopTop={() => {
                    if (scrollRef.current) {
                      scrollRef.current.scrollToIndex({
                        index: 0,
                      animated: true,
                    });
                  }
                }}
                item={item}
              />
              );
            }}
            {...getCommonFdbCommonProps(props)}
          />
        </FdbView>
        <FdbView px={10} py={10}>
          <OrderBottomInfos
            remise={remise}
            total={total}
            onChange={(value) => {
              dispatch(onUpdateRemise(value));
            }}
          />
        </FdbView>
      </Avoiding>
    </>
  );
};

export default AddOrder;

type OrderBottomInfosProps = {
  total: number;
  remise: number;
  onChange: (val: number) => void;
};
export function OrderBottomInfos({
  onChange,
  remise,
  total,
}: OrderBottomInfosProps) {
  const [show] = useKeyboard();
  const [val, setVal] = React.useState(remise ? String(remise) : "");
  const [percentageVal, setPercentageVal] = React.useState("");

  const formatAmount = useFormatAmount();
  
  // Calculer le pourcentage de remise basé sur la remise en montant
  React.useEffect(() => {
    if (total > 0 && remise > 0) {
      const percentage = (remise / total) * 100;
      setPercentageVal(percentage.toFixed(1));
    } else if (remise === 0) {
      setPercentageVal("");
    }
  }, [remise, total]);

  React.useEffect(() => {
    setVal(remise !== 0 ? String(remise) : "");
  }, [remise]);

  return (
    <FdbView
      px={10}
      py={10}
      bg="#FFF"
      style={{
        borderTopWidth: 1,
        borderTopColor: "#EEE",
        borderRadius: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 3,
      }}
      pb={show && Platform.OS === "ios" ? 150 : 5}
    >
      <FdbView row ai="center" jc="space-between" mb={5}>
        <BoldText semibold>Total panier</BoldText>
        <BoldText>{formatAmount(total)}</BoldText>
      </FdbView>
      <FdbView row ai="center" jc="space-between" mb={1}>
        <BoldText semibold>Remise</BoldText>
        <InputForm
          keyboardType="numeric"
          placeholder="0 XOF"
          value={val}
          input
          onChange={(e) => {
            const remiseStr = e.target?.value || e;
            setVal(remiseStr);
            
            // Calcul en temps réel du pourcentage
            const value = parseFloat(remiseStr.replace(",", "."));
            if (!isNaN(value) && value >= 0 && total > 0) {
              const percentage = (value / total) * 100;
              setPercentageVal(percentage.toFixed(1));
            } else if (remiseStr === "" || isNaN(value)) {
              setPercentageVal("");
            }
          }}
          onBlur={() => {
            const value = parseFloat(val.replace(",", "."));
            const remiseAmount = isNaN(value) ? 0 : value;
            onChange(remiseAmount);
          }}
          inputContainerStyle={{
            borderRadius: 7,
            borderWidth: 1,
            borderColor: "rgba(0, 0, 0, 0.22)",
            paddingHorizontal: 5,
            maxHeight: 37,
            minHeight: 30,
            maxWidth: 90,
            minWidth: DIMENSIONS.width * 0.25,
          }}
        />
      </FdbView>
      <FdbView row ai="center" jc="space-between" mb={1}>
        <BoldText semibold>Remise (%)</BoldText>
        <InputForm
          keyboardType="numeric"
          placeholder="0%"
          value={percentageVal}
          input
          onChange={(e) => {
            const percentageStr = e.target?.value || e;
            setPercentageVal(percentageStr);
            
            // Calcul en temps réel du montant
            const percentage = parseFloat(percentageStr.replace(",", "."));
            if (!isNaN(percentage) && percentage >= 0 && percentage <= 100 && total > 0) {
              const calculatedRemise = (total * percentage) / 100;
              setVal(calculatedRemise.toString());
            } else if (percentageStr === "" || isNaN(percentage)) {
              setVal("");
            }
          }}
          onBlur={() => {
            const percentage = parseFloat(percentageVal.replace(",", "."));
            if (!isNaN(percentage) && percentage >= 0 && percentage <= 100 && total > 0) {
              const calculatedRemise = (total * percentage) / 100;
              onChange(calculatedRemise);
            } else if (percentageVal === "" || isNaN(percentage)) {
              onChange(0);
            }
          }}
          inputContainerStyle={{
            borderRadius: 7,
            borderWidth: 1,
            borderColor: "rgba(0, 0, 0, 0.22)",
            paddingHorizontal: 5,
            maxHeight: 37,
            minHeight: 30,
            maxWidth: 90,
            minWidth: DIMENSIONS.width * 0.25,
          }}
        />
      </FdbView>
      <FdbView row ai="center" jc="space-between" mb={5}>
        <BoldText semibold>Reste après remise</BoldText>
        <BoldText> {formatAmount(total - remise)}</BoldText>
      </FdbView>
    </FdbView>
  );
}

const PlatformContainer = (props: React.PropsWithChildren) => {
  const width = DIMENSIONS.width - 20;
  return (
    <FdbView style={{ width: isTablet() ? (width - 10) / 2 : width }}>
      {props.children}
    </FdbView>
  );
};
const Container = ({
  checked,
  children,
  onCheck,
}: {
  children?: React.ReactNode;
  checked: boolean;
  onCheck: () => void;
}) => {
  if (checked) {
    return <PlatformContainer>{children}</PlatformContainer>;
  }
  return (
    <PlatformContainer>
      <TouchableComponent
        onPress={() => {
          onCheck();
        }}
      >
        {children}
      </TouchableComponent>
    </PlatformContainer>
  );
};

export const OrderProductItem = React.memo(function OrderProductItem({
  item,
  scrollTopTop,
}: {
  item: Product;
  scrollTopTop?: () => void;
}) {
  if (!item) return null;
  
  const { stock_management } = useHasAccess();
  const form = useAppSelector((s) => s.orderForm);
  const formatAmount = useFormatAmount();
  
  //  Optimisation des calculs avec useMemo
  const promo = React.useMemo(() => getPromotionFormProduct(item), [item]);
  const price = React.useMemo(() => getPromoPrice(item.prix, promo?.taux ?? 0), [item.prix, promo?.taux]);
  const finded = React.useMemo(() => form.items.find((p) => p.product.id === item.id), [form.items, item.id]);
  const checked = React.useMemo(() => !!finded, [finded]);
  const isVar = React.useMemo(() => isVarSize(item.type), [item.type]);
  const IMG_WIDTH = React.useMemo(() => DIMENSIONS.width * (isTablet() ? 0.15 : 0.25), []);
  
  const dispatch = useAppDispatch();
  const colors = useTc();
  const toast = useToast();
  //  Optimisation des fonctions avec useCallback
  const update = React.useCallback((qte: number, first = false) => {
    if (qte < 0) qte = 0;
    if (isVar) {
      if (item.variations.length === 0) {
        toast("Ce produit n'as pas de variation", true);
        return false;
      }
      // ✅ CORRECTION : Pour les produits à taille variable, ne pas ajouter de quantité par défaut
      // L'utilisateur devra choisir manuellement la quantité pour chaque variation
      if (qte === 0) {
        // Ajouter le produit sans quantité (juste pour l'afficher dans la sélection)
        dispatch(
          onUpdateProduct({
            product: item,
            price: 0,
            qte: 0,
            sizes: [],
          })
        );
        if (scrollTopTop && first) {
          scrollTopTop();
        }
        return true;
      }
      const i = item.variations.find((i) => parseFloat(i.quantite) > 0);
      const ok = updateVarSize(qte, i ?? item.variations[0]);
      if (ok && scrollTopTop && first) {
        scrollTopTop();
      }
      return ok;
    } else {
      if (parseFloat(item.stock) < qte && stock_management) {
        toast("Stock insuffisant", true);
        return false;
      }
      dispatch(
        onUpdateProduct({
          product: item,
          price: qte * price,
          qte: qte,
          sizes: [],
        })
      );
      if (scrollTopTop && first) {
        scrollTopTop();
      }
    }
    return true;
  }, [isVar, item, stock_management, price, dispatch, toast, scrollTopTop]);

  const updateVarSize = React.useCallback((qte: number, variation: Variation) => {
    let newSizes = [...(finded?.sizes ?? [])];

    const index = newSizes.findIndex((s) => s.id === variation.id);
    if (index === -1) {
      newSizes.push({ id: variation.id, qte });
    } else {
      if (qte <= 0) {
        newSizes = newSizes.filter((s) => s.id !== variation.id);
      } else {
        // @ts-ignore
        newSizes[index] = { id: variation.id, qte };
      }
    }
    if (parseFloat(variation.quantite) < qte && stock_management) {
      toast("Stock insuffisant", true);
      return false;
    }
    const sumQte = newSizes.reduce((acc, cur) => acc + cur.qte, 0);
    dispatch(
      onUpdateProduct({
        product: item,
        price: sumQte * price,
        qte: sumQte,
        sizes: newSizes,
      })
    );
    return true;
  }, [finded?.sizes, stock_management, price, dispatch, toast, item]);

  return (
    <Container
      checked={checked}
      onCheck={() => {
        // ✅ CORRECTION : Pour les produits à taille variable/couleur variable, 
        // ne pas ajouter de quantité par défaut (0 au lieu de 1)
        // Pour les produits à taille unique, garder le comportement actuel (1)
        const defaultQte = isVar ? 0 : 1;
        update(defaultQte, true);
      }}
    >
      <FdbView
        style={{
          borderRadius: 10,
          overflow: "hidden",
        }}
        mb={7}
        bg="#FFF"
      >
        <FdbView style={{ padding: 10 }} row jc="space-between" ai="stretch">
          <Image
            source={getProductImage(item)}
            resizeMode="cover"
            style={{ width: IMG_WIDTH, height: IMG_WIDTH }}
          />
          <FdbView ml={10} flex>
            <FdbView row ai="center" jc="space-between">
              <BoldText flex semibold={false} fz={13}>
                {item.nom}
              </BoldText>

              <AnimatableOpacity visible={checked} hiddenOpacity={0.2}>
                <MyIcon
                  name={checked ? "check-circle" : "minus-circle"}
                  color={colors.primary}
                  onPress={() => {
                    if (checked) {
                      dispatch(onDeleteProduct(item.id));
                    } else {
                      // ✅ CORRECTION : Pour les produits à taille variable/couleur variable, 
                      // ne pas ajouter de quantité par défaut (0 au lieu de 1)
                      // Pour les produits à taille unique, garder le comportement actuel (1)
                      const defaultQte = isVar ? 0 : 1;
                      update(defaultQte, true);
                    }
                  }}
                  type="antdesign"
                />
              </AnimatableOpacity>
            </FdbView>
            <FdbView row ai="center">
              <NormalText light mt={5} fz={12}>
                {formatAmount(price)}
              </NormalText>
              {!!promo && (
                <NormalText
                  style={{ textDecorationLine: "line-through" }}
                  ml={15}
                  light
                  mt={5}
                  fz={12}
                >
                  {formatAmount(item.prix)}
                </NormalText>
              )}
            </FdbView>
            {stock_management && (
              <FdbView my={5} row ai="center">
                <SeuilAlert item={item} small />
                <NormalText light fz={12}>
                  Stock: {formatDecial(item.stock)}
                </NormalText>
              </FdbView>
            )}
            <NormalText light my={5} fz={12}>
              {item.categorie.nom}
            </NormalText>
          </FdbView>
        </FdbView>
        <FdbView px={10} py={5}>
          {!!finded && (
            <>
              {isVar && (
                <FdbView>
                  {item.variations.map((size) => {
                    if (parseInt(size.quantite) <= 0) return null;
                    const s = finded?.sizes?.find((s) => s.id === size.id);
                    return (
                      <FdbView key={size.id}>
                        <FdbView my={10} row ai="center" jc="space-between">
                          <FdbView flex row ai="center">
                            {!!size?.images && size.images.length > 0 && (
                              <Image
                                source={{ uri: ApiUrl + size.images[0].image }}
                                resizeMode="cover"
                                style={{
                                  width: 40,
                                  height: 40,
                                }}
                              />
                            )}
                            {!!size.couleur && (
                              <FdbView
                                style={{
                                  width: 20,
                                  height: 40,
                                  borderWidth: 1,
                                  borderColor: "#EEE",
                                }}
                                bg={size.couleur}
                                mr={5}
                              />
                            )}
                            <FdbView>
                              <BoldText fz={16}>{size.taille}</BoldText>
                              {stock_management && (
                                <NormalText light fz={12}>
                                  Stock: {formatDecial(size.quantite)}
                                </NormalText>
                              )}
                            </FdbView>
                          </FdbView>
                          <Counter
                            value={s?.qte ?? 0}
                            onChange={(qte) => updateVarSize(qte, size)}
                          />
                        </FdbView>
                        <Separator />
                      </FdbView>
                    );
                  })}
                  <BoldText mt={20} ta="right" semibold fz={15}>
                    {formatAmount(finded ? finded.price : price)}
                  </BoldText>
                </FdbView>
              )}
              {!isVar && (
                <FdbView row ai="center" jc="space-between">
                  <Counter value={finded.qte} onChange={update} />
                  <BoldText semibold fz={15}>
                    {formatAmount(finded ? finded.price : price)}
                  </BoldText>
                </FdbView>
              )}
            </>
          )}
        </FdbView>
      </FdbView>
    </Container>
  );
}, (prevProps, nextProps) => {
  //  Fonction de comparaison personnalisée pour React.memo
  return (
    prevProps.item.id === nextProps.item.id &&
    prevProps.item.nom === nextProps.item.nom &&
    prevProps.item.prix === nextProps.item.prix &&
    prevProps.item.stock === nextProps.item.stock &&
    prevProps.item.type === nextProps.item.type &&
    prevProps.item.variations?.length === nextProps.item.variations?.length &&
    prevProps.scrollTopTop === nextProps.scrollTopTop
  );
});

type CounterProps = {
  value: number;
  onChange: (value: number) => boolean;
};
const Counter = React.memo(function Counter({ value, onChange }: CounterProps) {
  const [val, setVal] = React.useState(value ? String(value) : "");
  React.useEffect(() => {
    setVal(value !== 0 ? String(value) : "");
  }, [value]);

  return (
    <FdbView row ai="center">
      <CounterButton 
        onPress={() => {
          // Empêcher les quantités négatives
          if (value > 0) {
            onChange(value - 1);
          }
        }} 
        sign="-" 
      />
      <FdbView>
        <TextInput
          style={{
            borderRadius: 3,
            borderWidth: 1,
            borderColor: "rgba(0, 0, 0, 0.22)",
            width: 40,
            height: 40,
            textAlign: "center",
          }}
          keyboardType="numeric"
          returnKeyType="done"
          value={val}
          onBlur={() => {
            setVal((old) => {
              const value = parseFloat(old.replace(",", "."));
              // Empêcher les valeurs négatives dans l'input
              const validValue = isNaN(value) || value < 0 ? 0 : value;
              onChange(validValue);
              return old;
            });
          }}
          onChangeText={(v) => {
            setVal(v);
          }}
        />
      </FdbView>
      <CounterButton onPress={() => onChange(value + 1)} sign="+" />
    </FdbView>
  );
});

const CounterButton = React.memo(function CounterButton({
  sign,
  onPress,
}: {
  sign: string;
  onPress: () => void;
}) {
  return (
    <TouchableComponent onPress={onPress}>
      <FdbView
        bg="#FFF"
        px={15}
        py={7.5}
        style={{
          borderRadius: 3,
          borderWidth: 1,
          borderColor: "rgba(0, 0, 0, 0.22)",
        }}
      >
        <BoldText semibold fz={16}>
          {sign}
        </BoldText>
      </FdbView>
    </TouchableComponent>
  );
});
