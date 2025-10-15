// Lazy loading pour la signature
import { LazySignatureView, LazyWrapper } from "../../components/LazyComponents";

import { Button } from "@rneui/themed";
import { router } from "expo-router";
import * as React from "react";
import { ScrollView, View } from "react-native";
import Image from "../../components/Image";
import StackScreen from "../../components/StackScreen";
import { FdbView } from "../../components/Utils";
import { DIMENSIONS } from "../../constants/constants";
import { useUser } from "../../redux/root";
import { CustomModal } from "../../shared/CustomModal";
import { SuccessModal } from "../../shared/Modals";
import { NormalText } from "../../shared/Texts";
import { AppColors, useThemeColors } from "../../theme/theme";
import { ApiUrl } from "../../utils/api/URL";
import { UserApi } from "../../utils/api/user.api";
import { useToast } from "../../utils/time";

const Page = () => {
  const colors = useThemeColors();
  const user = useUser();

  // Vérifier si l'utilisateur est un gérant (a un propriétaire)
  React.useEffect(() => {
    if (user?.proprietaire) {
      // Si c'est un gérant, rediriger vers le profil
      router.replace("/(profile)/profile");
      toast("Accès non autorisé", true);
    }
  }, [user]);

  const [success, setSuccess] = React.useState(false);
  const [update, { isLoading }] = UserApi.useUpdateMutation();
  const toast = useToast();

  const [signature, setSignature] = React.useState("");
  const signatureRef = React.useRef<any>(null);
  const onSubmit = React.useCallback(async () => {
    const nf = new FormData();
    if (signature) {
      nf.append("signature", signature);
    }
    //@ts-ignore
    const { error, data: res } = await update({ slug: user?.slug, data: nf });
    if (res) {
      setSuccess(true);
      signatureRef.current?.clearSignature();
    } else {
      // Gérer les erreurs de manière plus sûre
      if ('status' in error && (error.status === 500 || (error as any).originalStatus === 500)) {
        toast("Une erreur de serveur est survenue", true);
      } else {
        if ('data' in error && error.data && typeof error.data === 'object' && 'message' in error.data) {
          toast((error.data as any).message, true);
        } else {
          toast("Une erreur est survenue", true);
        }
      }
    }
  }, [signature, signatureRef.current]);

  return (
    <FdbView flex bg={colors.background}>
      <StackScreen
        title="Signature"
        containerStyle={{ backgroundColor: "#FFFFFF" }}
      />

      {/* NOUVELLE VERSION - Utilise CustomModal */}
      <CustomModal
        onHide={() => {
          setSuccess(false);
        }}
        visible={success}
        type="Félicitation🎉"
        title="Félicitation🎉"
        message="Données modifiées avec succès"
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 15 }}
      >
        <LazyWrapper>
          <View
            style={{
              height: DIMENSIONS.height * 0.25,
              borderWidth: 1,
              borderColor: colors.secondary,
              borderRadius: 15,
              overflow: "hidden",
              marginBottom: 10,
            }}
          >
            <LazySignatureView
              ref={signatureRef}
              onSave={(val: string) => {
                setSignature(val);
              }}
              onClear={() => {
                setSignature("");
              }}
            />
          </View>
        </LazyWrapper>
        <FdbView row ai="center" jc="space-between">
          <FdbView flex>
            <Button
              disabled={isLoading}
              onPress={() => {
                signatureRef.current?.clearSignature();
              }}
              containerStyle={{
                borderWidth: 1,
                borderColor: colors.primary,
              }}
              buttonStyle={{
                backgroundColor: "#FFF",
              }}
              titleStyle={{ color: colors.primary }}
              title="Effacer"
            />
          </FdbView>
          <FdbView mx={5} />
          <FdbView flex>
            <Button
              loading={isLoading}
              disabled={!!!signature || isLoading}
              onPress={onSubmit}
              containerStyle={{
                backgroundColor: AppColors.success,
              }}
              title="Enregistrer"
            />
          </FdbView>
        </FdbView>
        {!!user?.signature && (
          <FdbView mt={40}>
            <NormalText mb={10}>Ma signature</NormalText>
            <Image
              source={{ uri: ApiUrl + user.signature }}
              resizeMode="contain"
              style={{ width: "100%", height: DIMENSIONS.height * 0.35 }}
            />
          </FdbView>
        )}
      </ScrollView>
    </FdbView>
  );
};

export default Page;
