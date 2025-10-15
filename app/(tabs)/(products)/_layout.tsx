import { Slot } from "expo-router";
import { FdbView } from "../../../components/Utils";
import { useTc } from "../../../theme/theme";

export default function Layout() {
  const colors = useTc();
  return (
    <FdbView flex bg="#F5F5F5">
      {/* <HomeHeader title="Produits" /> */}
      <Slot screenOptions={{ freezeOnBlur: true }} />
    </FdbView>
  );
}
