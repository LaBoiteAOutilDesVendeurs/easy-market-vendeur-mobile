import StackScreen from "../components/StackScreen";
import { FdbView } from "../components/Utils";
import { NormalText } from "../shared/Texts";
import { useThemeColors } from "../theme/theme";

export default function NotFoundScreen() {
  const colors = useThemeColors();
  return (
    <>
      <StackScreen title="Page non trouvé" />
      <FdbView ai="center" jc="center" flex bg={colors.background}>
        <NormalText>This screen doesn't exist.</NormalText>
      </FdbView>
    </>
  );
}
