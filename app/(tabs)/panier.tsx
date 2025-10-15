import * as React from "react";
import { useCallback, useMemo } from "react";
import { RefreshControl, SectionList } from "react-native";
import StackScreen from "../../components/StackScreen";
import { FdbView } from "../../components/Utils";
import { DIMENSIONS } from "../../constants/constants";
import { Empty } from "../../shared/FdbFLatlist";
import Loader from "../../shared/Loader";
import { ListSkeleton } from "../../shared/Skeletons";
import { BoldText } from "../../shared/Texts";
import { useTc } from "../../theme/theme";
import { Order } from "../../types";
import { GroupedByDate, groupeByDate } from "../../utils/api/common.api";
import { useOldOrders } from "../../utils/hooks";
import { OrderItem } from "./home";

export default function Panier() {
  const { loading, all, refetch } = useOldOrders();
  const colors = useTc();
  
  // Optimisation avec useMemo pour éviter les recalculs inutiles
  const finalData = useMemo(() => {
    console.log("📊 Paniers abandonnés mis à jour:", all.length, "commandes");
    console.log("📝 Liste des slugs:", all.map(order => order.slug));
    return groupeByDate(all, "created_at");
  }, [all]);

  return (
    <>
      <StackScreen title="Paniers abandonnés" />
      
      {/* Loader pour le chargement initial */}
      <Loader 
        visible={loading && all.length === 0} 
        title="Chargement des commandes abandonnés..." 
      />
      
      {/* Loader pour le refetch (quand il y a déjà des données) */}
      <Loader 
        visible={loading && all.length > 0} 
        title="Mise à jour des paniers abandonnés..." 
        backgroundOpacity={0.1}
      />

      <FdbView style={{ width: DIMENSIONS.width }}>
        <SectionList
          sections={finalData}
          stickySectionHeadersEnabled={false}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={refetch}
              colors={[colors.primary, colors.secondary]}
            />
          }
          ListEmptyComponent={useMemo(() => 
            loading ? (
              <ListSkeleton count={5} type="order" />
            ) : (
              <Empty emptyMessage={"Aucune commande pour le moment"} />
            ), [loading]
          )}
          renderSectionHeader={useCallback(({ section }: { section: any }) => (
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
          ), [])}
          keyExtractor={useCallback((i: Order) => String(i.id), [])}
          contentContainerStyle={{
            padding: 10,
            paddingBottom: 120,
          }}
          renderItem={useCallback(({ item }: { item: Order }) => <OrderItem panier item={item} />, [])}
        />
      </FdbView>
    </>
  );
}
