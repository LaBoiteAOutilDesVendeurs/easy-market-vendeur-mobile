import * as React from "react"
import { ActivityIndicator } from "react-native"
import StackScreen from "../../../components/StackScreen"
import { FdbView } from "../../../components/Utils"
import { useTc } from "../../../theme/theme"
import { useProduct } from "../../../utils/api/product.api"
import AddProduct from "./add-product"

const UpdateProduct = () => {
  const colors = useTc()
  const { isLoading, item } = useProduct()
  if (item) {
    return <AddProduct product={item} />
  }
  return (
    <>
      <StackScreen />
      <FdbView flex ai="center" jc="center">
        <ActivityIndicator color={colors.primary} />
      </FdbView>
    </>
  )
}

export default UpdateProduct
