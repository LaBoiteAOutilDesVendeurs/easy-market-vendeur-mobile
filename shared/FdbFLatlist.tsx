import { Button } from "@rneui/themed";
import React, { LegacyRef, ReactElement } from "react";
import {
  ActivityIndicator,
  FlatList,
  FlatListProps,
  RefreshControl,
  View,
} from "react-native";
import { FdbView } from "../components/Utils";
import { AppColors } from "../theme/theme";
import AnimatableOpacity from "./AnimatableOpacity";
import { ListSkeleton, useSkeleton } from "./Skeletons";
import { BoldText, NormalText } from "./Texts";

const colors = [AppColors.primary];
type ErrorProps = {
  message: string;
};
function Error({
  getData,
  error,
}: {
  getData?: () => any;
  error?: ErrorProps;
}) {
  const m = error?.message?.includes("Network Error")
    ? "veuillez vérifier votre réseau"
    : `"${error?.message}"`;
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: 40,
      }}
    >
      <NormalText style={{ textAlign: "center" }}>
        Erreur lors du chargement des données
        {"\n"}
        <BoldText>{m}</BoldText>
      </NormalText>
      {!!getData && (
        <View style={{ marginTop: 40 }}>
          <Button size="sm" title="Réessayer" onPress={() => getData()} />
        </View>
      )}
    </View>
  );
}
export function Empty({
  emptyMessage = "Aucune donnée disponible",
  data = [] as any[],
}) {
  if (data?.length > 0) return null;
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: 40,
      }}
    >
      <AnimatableOpacity visible delay={1000}>
        <NormalText>{emptyMessage}</NormalText>
      </AnimatableOpacity>
    </View>
  );
}

interface FdbFlatListProps extends FlatListProps<any> {
  getData?: () => any;
  loading?: boolean;
  error?: ErrorProps;
  keyField?: string;
  Skelaton?: () => ReactElement;
  emptyMessage?: string;
  skeletonType?: 'order' | 'product' | 'expense';
  skeletonCount?: number;
}

export const FdbFlatList = React.forwardRef(
  (props: FdbFlatListProps, ref: LegacyRef<FlatList>) => {
    const {
      getData,
      loading,
      error,
      data,
      keyField = "id",
      contentContainerStyle,
      ListHeaderComponent,
      Skelaton,
      emptyMessage,
      skeletonType = 'order',
      skeletonCount = 5,
      ...rest
    } = props;

    // Hook pour gérer les skeletons
    const { shouldShowSkeleton, skeletonData } = useSkeleton(
      loading || false, 
      (data as any[]) || [], 
      skeletonCount
    );

    const renderError = () => {
      if (loading || shouldShowSkeleton) return null;
      if (error) return <Error getData={getData} error={error} />;
      return <Empty emptyMessage={emptyMessage} data={(data as any[]) || []} />;
    };

    const renderSkeleton = () => {
      if (Skelaton) {
        return <Skelaton />;
      }
      return <ListSkeleton count={skeletonCount} type={skeletonType} />;
    };

    return (
      <FlatList
        ref={ref}
        data={shouldShowSkeleton ? skeletonData : data}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderError()}
        ListHeaderComponent={
          <FdbView>
            {shouldShowSkeleton && renderSkeleton()}
            {ListHeaderComponent && typeof ListHeaderComponent === 'function' 
              ? React.createElement(ListHeaderComponent as any)
              : ListHeaderComponent}
          </FdbView>
        }
        refreshControl={
          <RefreshControl
            refreshing={loading || false}
            onRefresh={getData ? () => getData() : () => null}
            colors={colors as string[]}
          />
        }
        keyExtractor={(item: any, index: number) =>
          shouldShowSkeleton ? `skeleton-${index}` : String(item[keyField]) || String(index)
        }
        contentContainerStyle={contentContainerStyle}
        {...rest}
      />
    );
  }
);
