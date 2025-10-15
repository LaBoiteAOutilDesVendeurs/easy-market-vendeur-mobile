import { FAB } from "@rneui/themed";
import { router } from "expo-router";
import * as React from "react";
import { ActivityIndicator } from "react-native";
import { ProductItem } from "../(products)";
import StackScreen from "../../../components/StackScreen";
import { FdbView } from "../../../components/Utils";
import { useUser } from "../../../redux/root";
import { FdbFlatList } from "../../../shared/FdbFLatlist";
import { LeftHeaderIcon } from "../../../shared/header";
import { InputForm } from "../../../shared/Input";
import { ListSkeleton } from "../../../shared/Skeletons";
import { BoldText } from "../../../shared/Texts";
import { AppColors, useTc } from "../../../theme/theme";
import { Category, Product } from "../../../types";
import { useCategory } from "../../../utils/api/category.api";
import { usePaginatedQuery, useQuery } from "../../../utils/api/common.api";
import { ProductApi, ProductQuery } from "../../../utils/api/product.api";
import {
    getCommonFdbCommonProps,
    isTablet,
    useHasAccess,
    useSubCategoriesByCategory,
} from "../../../utils/hooks";

const ProductsCategory = ({ item }: { item: Category }) => {
  if (!item) return null;
  
  const user = useUser();
  const { sellerSlug } = useHasAccess(); // 🔧 FIX: Utiliser sellerSlug pour gérer les gérants
  const colors = useTc();
  const { data: categories = [], loading } = useSubCategoriesByCategory(
    item.slug
  );

  const { query, setQuery } = useQuery<ProductQuery>({
    categorie: item.slug,
    q: "",
    slug: sellerSlug || "", // 🔧 FIX: Utiliser sellerSlug au lieu de user?.slug
    sous_categorie: "",
  });

  // 🔧 FIX: Mettre à jour query.slug quand sellerSlug devient disponible
  React.useEffect(() => {
    if (sellerSlug && query.slug !== sellerSlug) {
      console.log("✅ sellerSlug disponible, mise à jour de la requête produits (catégorie):", sellerSlug);
      setQuery((old) => ({ ...old, slug: sellerSlug }));
    }
  }, [sellerSlug, query.slug, setQuery]);

  const props = usePaginatedQuery<Product, ProductQuery>(
    ProductApi.useProductsQuery,
    query
  );

  return (
    <>
      {/* Header personnalisé avec flèche de retour et nom de catégorie */}
      <FdbView
        row
        ai="center"
        px={15}
        py={12}
        bg="#F7F7F7"
        style={{ borderBottomLeftRadius: 10, borderBottomRightRadius: 10 }}
      >
        <LeftHeaderIcon color="#000" onPress={() => router.back()} size={20} />
        <BoldText
          numberOfLines={1}
          flex
          ml={10}
          fz={14}
          semibold={false}
          ta="center"
        >
          {item.nom}
        </BoldText>
      </FdbView>
      <FdbView flex>
        <FdbView px={10} py={5}>
          <FdbView px={10} py={2.5} row ai="center">
            <FdbView flex>
              <InputForm
                value={query.q}
                onChange={(val) => setQuery((old) => ({ ...old, q: val }))}
                inputContainerStyle={{
                  paddingHorizontal: 7.5,
                  height: undefined,
                  borderColor: "#fff",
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
                value={query.sous_categorie}
                onChange={(val) =>
                  setQuery((old) => ({ ...old, sous_categorie: val }))
                }
                placeholder="Sous catégorie"
                inputContainerStyle={{
                  paddingHorizontal: 7.5,
                  height: undefined,
                  borderColor: "#fff",
                }}
                inputStyle={{ fontSize: 12 }}
                minHeight={45}
                marginVertical={0}
                maxHeight={45}
                all
                allLabel="Toutes"
                items={categories
                  .filter((c) => !c.is_archived)
                  .map((c) => ({ label: c.nom, value: c.slug }))}
              />
            </FdbView>
            <FdbView mx={2.5} />
            <FdbView flex={0.7}>
              <InputForm
                value={query.stock}
                onChange={(val) => setQuery((old) => ({ ...old, stock: val }))}
                inputContainerStyle={{
                  paddingHorizontal: 7.5,
                  height: undefined,
                  borderColor: "#fff",
                }}
                inputStyle={{ fontSize: 12 }}
                minHeight={45}
                maxHeight={45}
                marginVertical={0}
                placeholder="Stock"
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
        <FdbFlatList
          emptyMessage="Aucun produit trouvé"
          contentContainerStyle={{ padding: 10, paddingBottom: 60 }}
          keyField="id"
          renderItem={({ item }) => <ProductItem fromCat item={item} />}
          data={props.data}
          numColumns={isTablet() ? 2 : 1}
          skeletonType="product"
          skeletonCount={6}
          loading={props.loading}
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
        <FAB
          icon={{ name: "add", color: "white" }}
          onPress={() =>
            router.navigate({
              pathname: "/(tabs)/(categories)/add-product-category",
              params: {
                category: item.id,
              },
            })
          }
          containerStyle={{ position: "absolute", bottom: 10, right: 10 }}
          color={AppColors.primary}
        />
      </FdbView>
    </>
  );
};

export default () => {
  const colors = useTc();
  const { item } = useCategory();
  if (item) {
    return <ProductsCategory item={item} />;
  }
  return (
    <>
      <StackScreen />
      <FdbView flex ai="center" jc="center">
        <ActivityIndicator color={colors.primary} />
      </FdbView>
    </>
  );
};
