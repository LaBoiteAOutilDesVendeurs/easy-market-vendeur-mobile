import { Slot } from "expo-router";
import { FdbView } from "../../../components/Utils";

export default function Layout() {
  return (
    <FdbView flex bg="#F5F5F5">
      <Slot screenOptions={{ freezeOnBlur: true }} />
    </FdbView>
  );
}
