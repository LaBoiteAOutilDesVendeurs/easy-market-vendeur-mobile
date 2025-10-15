import { FAB, Image, SearchBar } from "@rneui/themed";
import { router } from "expo-router";
import * as React from "react";
import { EmptyScreen } from "../(products)";
import StackScreen from "../../../components/StackScreen";
import { FdbView } from "../../../components/Utils";
import { DIMENSIONS } from "../../../constants/constants";
import { FdbFlatList } from "../../../shared/FdbFLatlist";
import { InputForm, TouchableComponent } from "../../../shared/Input";
import MyIcon from "../../../shared/MyIcon";
import { BoldText } from "../../../shared/Texts";
import { AppColors, useTc } from "../../../theme/theme";
import { Category } from "../../../types";
import { getCatImage } from "../../../utils/api/common.api";
import {
  isTablet,
  useAllCategories,
  useFilterCategories,
} from "../../../utils/hooks";
import { HomeHeader } from "../home";

const Categories = () => {
  const [search, setSearch] = React.useState("");
  const { data, loading, refetch } = useAllCategories();

  const filtred = useFilterCategories(data, search);
  const isEmpty = !loading && data.length === 0;
  return (
    <>
      <StackScreen leftIcon title="Catégories" />
      {isEmpty && (
        <EmptyScreen
          image={require("../../../assets/icons/categories.png")}
          title="Avant d’ajouter des produits, il faut avoir des catégories"
          onPress={() => router.navigate("/(tabs)/(categories)/add-category")}
        />
      )}
      {!isEmpty && (
        <FdbView flex>
          <FdbView px={10} py={2.5}>
            {/* NOUVEAU - SearchBar (comme dans la page des produits) */}
            <SearchBar
              platform="default"
              placeholder="Rechercher ici"
              onChangeText={setSearch}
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
                marginHorizontal: 1,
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
            />

            {/* ANCIEN CODE - InputForm (commenté) */}
            {/* <InputForm
              rightIcon={{
                name: "search1",
                type: "antdesign",
                color: "#F78F06",
              }}
              input
              inputContainerStyle={{ borderColor: "#fff" }}
              value={search}
              onChange={(val) => setSearch(val)}
              placeholder="Rechercher ici"
              inputStyle={{ fontSize: 14, fontWeight: "500", fontStyle: "italic", }}
              placeholderTextColor={"#A9A9A9"}
              />
            */}
          </FdbView>
          <FdbFlatList
            data={filtred}
            numColumns={isTablet() ? 4 : 2}
            loading={loading}
            getData={refetch}
            columnWrapperStyle={{ justifyContent: "space-between" }}
            contentContainerStyle={{ padding: 10, paddingBottom: 60 }}
            keyExtractor={(i) => i ? String(i.id) : `skeleton-${Math.random()}`}
            renderItem={({ item }) => {
              if (!item) return null;
              return <CategoryItem item={item} />;
            }}
          />
          <FAB
            icon={{ name: "add", color: "white" }}
            onPress={() => router.navigate("/add-category")}
            containerStyle={{ position: "absolute", bottom: 10, right: 10 }}
            color={AppColors.primary}
          />
        </FdbView>
      )}
    </>
  );
};

export default Categories;

const ITEM_WIDTH =
  (DIMENSIONS.width - (isTablet() ? 50 : 30)) * (isTablet() ? 0.25 : 0.5);

export function CategoryItem({ item }: { item: Category }) {
  if (!item) return null;
  
  const colors = useTc();
  return (
    <TouchableComponent
      onPress={() =>
        router.navigate(
          `/(tabs)/(categories)/detail-category?slug=${item.slug}`
        )
      }
    >
      <FdbView
        style={{
          borderRadius: 10,
          overflow: "hidden",
          borderColor: "rgba(92, 92, 92, .1)",
          width: ITEM_WIDTH,
        }}
        mb={10}
      >
        <Image
          source={getCatImage(item)}
          resizeMode="cover"
          style={{ width: ITEM_WIDTH, height: ITEM_WIDTH }}
        />
        {item.is_archived && (
          <FdbView
            style={{
              top: 5,
              right: 5,
              position: "absolute",
            }}
          >
            <MyIcon name="trash-2" type="feather" color={colors.error} />
          </FdbView>
        )}

        <FdbView
          bg="rgba(0, 0, 0, 0.5)"
          style={{
            bottom: 0,
            left: 0,
            right: 0,
            position: "absolute",
            padding: 20,
          }}
        >
          <BoldText color="white" semibold={false} fz={16} flex>
            {item.nom}
          </BoldText>
        </FdbView>
      </FdbView>
    </TouchableComponent>
  );
}
