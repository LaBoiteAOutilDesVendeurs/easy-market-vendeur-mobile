import { FAB, Image } from "@rneui/themed";
import { router } from "expo-router";
import * as React from "react";
import StackScreen from "../../../components/StackScreen";
import { FdbView } from "../../../components/Utils";
import { DIMENSIONS } from "../../../constants/constants";
import { useUser } from "../../../redux/root";
import { FdbFlatList } from "../../../shared/FdbFLatlist";
import { TouchableComponent } from "../../../shared/Input";
import { useContactModal } from "../../../shared/Modals";
import { BoldText, NormalText } from "../../../shared/Texts";
import { AppColors } from "../../../theme/theme";
import { User } from "../../../types";
import {
    getFullName,
    usePaginatedQuery,
    useQuery,
} from "../../../utils/api/common.api";
import { UserApi } from "../../../utils/api/user.api";
import { useFormatAmount } from "../../../utils/formatter";
import { getCommonFdbCommonProps } from "../../../utils/hooks";

const Vendeurs = () => {
  const user = useUser();
  const { query } = useQuery({ slug: user?.slug });
  const props = usePaginatedQuery<User, { slug: string }>(
    UserApi.useVendeursQuery,
    query
  );
  const isEmpty = !props.loading && props.count <= 0;
  const ITEM_WIDTH = (DIMENSIONS.width - 30) * 0.6;
  const IMG_WIDTH = ITEM_WIDTH * 0.5;
  const { onShow, renderModal } = useContactModal();
  return (
    <>
      {renderModal()}
      <StackScreen leftIcon title="Vendeurs" />
      <FdbView flex bg="#F2F2F2">
        {!isEmpty && (
          <FdbFlatList
            contentContainerStyle={{ padding: 10, paddingBottom: 60 }}
            keyField="id"
            data={props.data}
            renderItem={({ item, index }) => {
              if (!item) return null;
              return <VendeursItem index={index} item={item} />;
            }}
            {...getCommonFdbCommonProps(props)}
          />
        )}
        {isEmpty && (
          <FdbView flex ai="center" jc="center" px={15}>
            <Image
              source={require("../../../assets/icons/ellipse.png")}
              style={{ width: IMG_WIDTH, height: IMG_WIDTH }}
            />
            <NormalText mt={20} ta="center">
              Aucun compte vendeur créer pour le moment. Vous pouvez ajouter
              jusqu’à {user?.nb_vendeur_a_ajouter} vendeurs.
            </NormalText>
          </FdbView>
        )}
        <FAB
          icon={{ name: "add", color: "white" }}
          onPress={() => {
            if (!props.isError) {
              if (props.count >= user.nb_vendeur_a_ajouter) {
                onShow();
              } else {
                router.navigate("/(tabs)/(modules)/add-vendeur");
              }
            }
          }}
          disabled={props.loading}
          containerStyle={{ position: "absolute", bottom: 10, right: 10 }}
          color={AppColors.primary}
        />
      </FdbView>
    </>
  );
};

export default Vendeurs;

export function VendeursItem({ item, index }: { item: User; index: number }) {
  if (!item) return null;
  
  const user = useUser();

  const format = useFormatAmount();
  return (
    <TouchableComponent
      onPress={() => {
        router.navigate({
          pathname: `/(tabs)/(modules)/seller-orders`,
          params: {
            slug: item.slug,
          },
        });
      }}
    >
      <FdbView
        px={10}
        py={10}
        mb={10}
        bg="#FFF"
        style={{
          borderRadius: 10,
          // borderWidth: 1,
          // borderColor: "rgba(92, 92, 92, .1)",
        }}
        row
      >
        <FdbView flex>
          <FdbView row jc="space-between" mb={10}>
            <BoldText semibold flex>
              {getFullName(item)}
            </BoldText>
            <BoldText semibold>{format(item.ca)}</BoldText>
          </FdbView>
          <FdbView mt={10} ai="flex-end">
            <BoldText style={{ color: AppColors.primary }}>
              {index + 1}/{user?.nb_vendeur_a_ajouter}
            </BoldText>
          </FdbView>
        </FdbView>
      </FdbView>
    </TouchableComponent>
  );
}
