import * as React from "react";
import { ActivityIndicator } from "react-native";
import StackScreen from "../../../components/StackScreen";
import { FdbView } from "../../../components/Utils";
import { useTc } from "../../../theme/theme";
import { useSubCategory } from "../../../utils/api/category.api";
import AddCategory from "./add-sub-category";

const UpdateSubCategory = () => {
  const colors = useTc();
  const { item } = useSubCategory();
  if (item) {
    return <AddCategory category={item} />;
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

export default UpdateSubCategory;
