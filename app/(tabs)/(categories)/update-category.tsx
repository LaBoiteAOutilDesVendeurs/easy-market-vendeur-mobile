import * as React from "react";
import { ActivityIndicator } from "react-native";
import StackScreen from "../../../components/StackScreen";
import { FdbView } from "../../../components/Utils";
import { useTc } from "../../../theme/theme";
import { useCategory } from "../../../utils/api/category.api";
import AddCategory from "./add-category";

const UpdateCategory = () => {
  const colors = useTc();
  const { item } = useCategory();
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

export default UpdateCategory;
