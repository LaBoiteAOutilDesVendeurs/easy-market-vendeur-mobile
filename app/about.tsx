import * as React from "react"
import { ScrollView } from "react-native"
import StackScreen from "../components/StackScreen"
import { FdbView } from "../components/Utils"
import { NormalText } from "../shared/Texts"
import { useTc } from "../theme/theme"

const Page = () => {
  const colors = useTc()
  return (
    <FdbView flex bg={colors.background}>
      <StackScreen title="À propos" />
      <ScrollView contentContainerStyle={{ padding: 10 }}>
        <NormalText mb={20}>À propos</NormalText>
        <NormalText>
          Lorem ipsum dolor sit amet consectetur. Praesent accumsan tellus
          volutpat eget at sem. Amet in tellus elementum non aliquet nunc mus.
        </NormalText>
        <NormalText mt={20} mb={10}>
          Lorem Ipsum
        </NormalText>
        <Point />
        <Point />
        <Point />
      </ScrollView>
    </FdbView>
  )
}

export default Page

function Point() {
  return (
    <FdbView my={10} row>
      <FdbView
        mt={10}
        style={{
          width: 8,
          height: 8,
          backgroundColor: "#000",
          borderRadius: 8,
        }}
      />
      <NormalText ml={10}>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit Lorem ipsum
        dolor sit amet, consectetur adipiscing elit. Morbi tellus ut sagittis
        libero augue interdum.
      </NormalText>
    </FdbView>
  )
}
