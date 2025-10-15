import { router } from "expo-router";
import React, { useCallback, useMemo, useRef } from "react";
import { ActivityIndicator, Image, TouchableOpacity } from "react-native";
import { ListOrders } from "../(orders)";
import StackScreen from "../../../components/StackScreen";
import { FdbView } from "../../../components/Utils";
import { useTc } from "../../../theme/theme";
import { User } from "../../../types";
import { getFullName } from "../../../utils/api/common.api";
import { useVendeur } from "../../../utils/api/user.api";
import { OrderFilter, useDashboardSeller } from "../home";

import BottomSheet, { BottomSheetBackdrop } from "@gorhom/bottom-sheet";
import { SheetContainer } from "../../../shared/Modals";

function Orders({ vendeur }: { vendeur: User }) {
  const [active, setActive] = React.useState(0);
  const [index, setIndex] = React.useState(0);
  const { render } = useDashboardSeller(vendeur, false);
  const colors = useTc();
  const sheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ["50%", "91%"], []);

  const handleClose = useCallback(() => {
    if (sheetRef.current) {
      sheetRef.current.close();
    }
  }, [sheetRef.current]);

  const handleSheetChange = useCallback(
    (index: number) => {
      setIndex(index);
      if (index === 0) {
        // handleClose();
      }
    },
    [handleClose]
  );

  const renderBackdrop = useCallback(
    (props: any) => {
      if (index === 0) return null;
      return (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={0}
          appearsOnIndex={1}
        />
      );
    },
    [index]
  );

  return (
    <FdbView flex>
      <StackScreen
        leftIcon
        title={getFullName(vendeur)}
        rightButtons={
          <TouchableOpacity 
            onPress={() => {
              router.navigate({
                pathname: "/(tabs)/(modules)/update-vendeur",
                params: { slug: vendeur?.slug },
              });
            }}
            style={{ 
              marginRight: 8,
              cursor: "pointer" as any
            }}
          >
            <Image
              source={require("../../../assets/icons/edit.png")}
              style={{ 
                width: 18, 
                height: 18,
                tintColor: "#E58924"
              }}
              resizeMode="contain"
            />
          </TouchableOpacity>
        }
      />

      <FdbView bg={"#FFF"} pb={20}>
        {render()}
      </FdbView>

      <BottomSheet
        ref={sheetRef}
        index={0}
        snapPoints={snapPoints}
        onChange={handleSheetChange}
        backdropComponent={renderBackdrop}
        onClose={() => null}
        containerStyle={{ zIndex: 2000 }}
      >
        <OrderFilter
          items={["Tout", "Payées", "Paiement partiel", "Impayées"]}
          active={active}
          setActive={(val) => {
            setActive(val);
          }}
        />
        <SheetContainer contentContainerStyle={{ paddingBottom: 60 }}>
          <FdbView flex>
            {active === 0 && (
              <ListOrders
                disableScroll
                proprietaire={false}
                slug={vendeur?.slug}
              />
            )}
            {active === 1 && (
              <ListOrders
                disableScroll
                proprietaire={false}
                paid_statut="payée"
                slug={vendeur?.slug}
              />
            )}
            {active === 2 && (
              <ListOrders
                disableScroll
                proprietaire={false}
                paid_statut="partiellement payée"
                slug={vendeur?.slug}
              />
            )}
            {active === 3 && (
              <ListOrders
                disableScroll
                proprietaire={false}
                paid_statut="non payée"
                slug={vendeur?.slug}
              />
            )}
          </FdbView>
        </SheetContainer>
      </BottomSheet>
    </FdbView>
  );
}

const SellerOrders = () => {
  const colors = useTc();
  const { item } = useVendeur();
  if (item) {
    return <Orders vendeur={item} />;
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

export default SellerOrders;
