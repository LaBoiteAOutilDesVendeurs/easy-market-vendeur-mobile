import { FAB, Image, SearchBar } from "@rneui/themed";
import { router } from "expo-router";
import moment from "moment";
import * as React from "react";
import StackScreen from "../../../components/StackScreen";
import { FdbView } from "../../../components/Utils";
import { DIMENSIONS } from "../../../constants/constants";
import { FdbFlatList } from "../../../shared/FdbFLatlist";
import { TouchableComponent } from "../../../shared/Input";
import { BoldText, NormalText } from "../../../shared/Texts";
import { AppColors, useTc } from "../../../theme/theme";
import { Promotion } from "../../../types";
import { useAllPromotions, useFilterPromotions } from "../../../utils/hooks";

const Promotions = () => {
  const [search, setSearch] = React.useState("");
  const { data, loading, refetch } = useAllPromotions();

  const filtred = useFilterPromotions(data, search);
  const isEmpty = !loading && data.length === 0;
  return (
    <>
      <StackScreen leftIcon title="Promotions" />
      <FdbView flex px={10} py={20}>
        <SearchBar
          platform="default"
          placeholder="Rechercher ici"
          placeholderTextColor={"#A9A9A9"}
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
            marginHorizontal: 10,
            marginBottom: filtred.length > 0 ? 10 : 0,
          }}
          inputContainerStyle={{
            backgroundColor: "white",
            borderRadius: 8,
            height: 45,
            elevation: 3,
            flexDirection: "row-reverse",
          }}
          inputStyle={{ fontSize: 14, fontFamily: "Montserrat", }}
        />
        {isEmpty && (
          <FdbView
            flex
            ai="center"
            jc="center"
            style={{ height: DIMENSIONS.height * 0.7 }}
          >
            <Image
              source={require("../../../assets/icons/promo.png")}
              style={{
                width: DIMENSIONS.width * 0.3,
                height: DIMENSIONS.width * 0.3,
                marginBottom: 60,
                borderRadius: 100,
              }}
            />
            <NormalText
              style={{
                textAlign: "center",
                color: "#999",
                paddingHorizontal: 20,
              }}
            >
              Aucune promo enregistrée pour le moment. Cliquez sur le "+" pour
              commencer.
            </NormalText>
          </FdbView>
        )}
        {!isEmpty && (
          <FdbFlatList
            data={filtred}
            loading={loading}
            getData={refetch}
            contentContainerStyle={{ padding: 10, paddingBottom: 60 }}
            keyExtractor={(i) => i ? String(i.id) : `skeleton-${Math.random()}`}
            renderItem={({ item }) => {
              if (!item) return null;
              return <PromotionItem item={item} />;
            }}
          />
        )}
        <FAB
          icon={{ name: "add", color: "white" }}
          onPress={() => router.navigate("/(tabs)/(modules)/add-promotion")}
          containerStyle={{ position: "absolute", bottom: 10, right: 10 }}
          color={AppColors.primary}
        />
      </FdbView>
    </>
  );
};

export default Promotions;

export function PromotionItem({ item }: { item: Promotion }) {
  if (!item) return null;
  
  const colors = useTc();
  return (
    <TouchableComponent
      onPress={() =>
        router.navigate(`/(tabs)/(modules)/update-promotion?slug=${item.slug}`)
      }
    >
      <FdbView
        bg="#FFF"
        style={{
          borderRadius: 10,
          borderColor: "rgba(92, 92, 92, .1)",
        }}
        px={10}
        py={15}
        my={10}
      >
        <FdbView row ai="center" jc="space-between">
          <BoldText flex fz={16} semibold={false}>
            {item.titre ?? "Promotion"}
          </BoldText>
          <FdbView row ai="center">
            <FdbView
              style={{ borderRadius: 5 }}
              px={10}
              py={3}
              mr={10}
              bg={item.is_active ? "#20DF7F" : "#DB242A"}
            >
              <BoldText style={{ color: "#FFF" }}>
                {item.is_active ? "Active" : "Inactive"}
              </BoldText>
            </FdbView>
            <FdbView style={{ borderRadius: 5 }} px={10} py={3} bg={"#DB242A"}>
              <BoldText style={{ color: "#FFF" }}>-{item.taux}%</BoldText>
            </FdbView>
          </FdbView>
        </FdbView>
        <RequestProgressStepsHorizontal
          start={item.date_debut}
          end={item.date_fin}
        />
      </FdbView>
    </TouchableComponent>
  );
}

export function RequestProgressStepsHorizontal({
  start,
  end,
}: {
  start: string;
  end: string;
}) {
  const colors = useTc();
  return (
    <FdbView mt={40}>
      <FdbView
        style={{
          borderWidth: 1,
          borderStyle: "dashed",
          borderColor: colors.grey4,
        }}
      />
      <FdbView
        row
        ai="center"
        jc="space-around"
        style={{ zIndex: 100, elevation: 100 }}
        mt={-18.5}
      >
        <RequestSessionItemHorizontal date={start} />
        <RequestSessionItemHorizontal date={end} />
      </FdbView>
    </FdbView>
  );
}

function RequestSessionItemHorizontal({ date }: { date: string }) {
  const colors = useTc();
  const iconBackground = colors.primary;

  const color = "#FFF";
  return (
    <FdbView row ai="center">
      <FdbView
        style={{
          backgroundColor: iconBackground,
          borderRadius: 10,
        }}
        px={10}
        py={5}
        ai="center"
        jc="center"
      >
        <BoldText
          fz={16}
          style={{
            color,
          }}
        >
          {moment(date).format("DD MMM YYYY")}
        </BoldText>
      </FdbView>
    </FdbView>
  );
}
