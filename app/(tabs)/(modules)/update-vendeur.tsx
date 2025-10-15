import * as React from "react";
import { ActivityIndicator } from "react-native";
import StackScreen from "../../../components/StackScreen";
import { FdbView } from "../../../components/Utils";
import { useTc } from "../../../theme/theme";
import { useVendeur } from "../../../utils/api/user.api";
import AddVendeur from "./add-vendeur";

const UpdateCategory = () => {
  const colors = useTc();
  const { isLoading, item } = useVendeur();
  if (item) {
    return <AddVendeur vendeur={item} />;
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

export default UpdateCategory;
