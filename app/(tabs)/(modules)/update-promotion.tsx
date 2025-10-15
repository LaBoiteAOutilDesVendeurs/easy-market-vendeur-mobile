import * as React from "react"
import { ActivityIndicator } from "react-native"
import StackScreen from "../../../components/StackScreen"
import { FdbView } from "../../../components/Utils"
import { useTc } from "../../../theme/theme"
import { usePromotion } from "../../../utils/api/promotion.api"
import AddPromotion from "./add-promotion"

const UpdatePromotion = () => {
  const colors = useTc()
  const { isLoading, item } = usePromotion()
  if (item) {
    return <AddPromotion promotion={item} />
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

export default UpdatePromotion
