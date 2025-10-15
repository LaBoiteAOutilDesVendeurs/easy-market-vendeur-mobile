// easy-market-vendeur-mobile > app > (profile) > profile.tsx
import { Button } from "@rneui/themed";
import { router } from "expo-router";
import React, { useCallback, useMemo } from "react";
import { Platform } from "react-native";
import { expo as manifest } from "../../app.json";
import { SellerPicker } from "../../components/common";
import StackScreen from "../../components/StackScreen";
import { FdbView } from "../../components/Utils";
import { useAppDispatch, useUser } from "../../redux/root";
import { onLogout } from "../../redux/slices/user.slice";
import { AvatarInput } from "../../shared/Avatars";
import { CustomModal } from "../../shared/CustomModal";
import { TouchableComponent } from "../../shared/Input";
import Loader from "../../shared/Loader";
import { SuccessModal } from "../../shared/Modals";
import MyIcon, { MyIconProps } from "../../shared/MyIcon";
import { BoldText, NormalText } from "../../shared/Texts";
import { getAvatar, getFile, getFullName } from "../../utils/api/common.api";
import { useDeleteToken, UserApi } from "../../utils/api/user.api";
import { useToast } from "../../utils/time";
function Profile() {
  const dispatch = useAppDispatch();
  const user = useUser();
  const toast = useToast();
  const [success, setSuccess] = React.useState(false);
  const [avatar, setAvatar] = React.useState(getAvatar(user));
  const [update, { isLoading }] = UserApi.useUpdateMutation();
  
  // Mettre à jour l'avatar automatiquement quand les données utilisateur changent
  React.useEffect(() => {
    setAvatar(getAvatar(user));
  }, [user]);
  
  // Optimisation : Pour les gérants, rafraîchir les données utilisateur périodiquement
  const [getMe] = UserApi.useLazyMeQuery();
  const userSlug = useMemo(() => user?.slug || "", [user?.slug]);
  
  React.useEffect(() => {
    if (user?.proprietaire) {
      // Rafraîchir les données utilisateur toutes les 30 secondes pour les gérants
      const interval = setInterval(() => {
        getMe(userSlug);
      }, 30000); // 30 secondes
      
      return () => clearInterval(interval);
    }
  }, [user?.proprietaire, getMe, userSlug]);
  
  // Optimisation : Rafraîchir les données utilisateur quand l'écran devient actif
  React.useEffect(() => {
    if (user?.proprietaire) {
      // Rafraîchir immédiatement quand l'écran se charge
      getMe(userSlug);
    }
  }, [user?.proprietaire, getMe, userSlug]);
  const onDelete = useDeleteToken();
  const logout = useCallback(() => {
    router.replace("/(auth)/login");
    onDelete(userSlug);
    dispatch(onLogout());
  }, [onDelete, userSlug, dispatch]);
  // Filtrer les éléments du profil selon le type d'utilisateur
  const baseItems: ProfileItemType[] = [
    {
      icon: { name: "user", type: "feather" },
      onPress: () => {
        router.navigate("/update-profile");
      },
      title: "Modifier votre profil",
    },
    {
      icon: { name: "shield-key-outline", type: "material-community" },
      onPress: () => {
        router.navigate("/update-password");
      },
      title: "Modifier votre mot de passe",
    },
  ];

  // Ajouter l'option Signature seulement si l'utilisateur n'est pas un gérant
  const signatureItem: ProfileItemType = {
    icon: { name: "signature", type: "font-awesome-5" },
    onPress: () => {
      router.navigate("/signature");
    },
    title: "Signature",
  };

  // Si l'utilisateur a un propriétaire, c'est un gérant - ne pas afficher la signature
  const items = user?.proprietaire ? baseItems : [...baseItems.slice(0, 1), signatureItem, ...baseItems.slice(1)];

  const fullname = getFullName(user);
  const onSubmit = React.useCallback(
    async (avatar: string) => {
      // Empêcher la modification de l'avatar pour les gérants
      if (user?.proprietaire) {
        toast("Vous ne pouvez pas modifier votre photo de profil", true);
        return;
      }
      
      const nf = new FormData();
      if (avatar) {
        nf.append("avatar", (await getFile(avatar)) as any);
      }
      //@ts-ignore
      const { error } = await update({ slug: user?.slug, data: nf });
      if (error) {
        toast("Une erreur est survenue", true);
      } else {
        setSuccess(true);
      }
    },
    [user]
  );
  return (
    <FdbView flex bg={"#FFF"}>
      <Loader visible={isLoading} title="Mise à jour en cours" />
      {/* <SuccessModal
        onHide={() => {
          setSuccess(false);
          router.back();
        }}
        visible={success}
        title="Données modifiées avec succès"
      /> */}
      <CustomModal
        visible={success}
        onHide={() => {
          setSuccess(false);
        }}
        type="Félicitation🎉"
        title="Félicitation🎉"
        message="Données modifiées avec succès"
        autoHide={true}
      />
      <StackScreen
        leftIcon
        title="Mon profil"
        containerStyle={{ backgroundColor: "#FFFFFF" }}
      />
      <FdbView row ai="center" jc="space-between" px={10} py={10}>
        <FdbView flex row ai="center">
          <FdbView
            style={{ borderWidth: 3, borderColor: "#FFF", borderRadius: 80 }}
          >
            <AvatarInput
              value={avatar}
              onChange={(uri) => {
                // Empêcher la modification de l'avatar pour les gérants
                if (user?.proprietaire) {
                  toast("Vous ne pouvez pas modifier votre photo de profil", true);
                  return;
                }
                setAvatar(uri);
                onSubmit(uri);
              }}
              size={110}
              disabled={!!user?.proprietaire} // Désactiver l'input pour les gérants
            />
          </FdbView>
          <FdbView ml={40} flex>
            <NormalText mb={10} style={{ color: "#64748B" }}>
              Bienvenue
            </NormalText>
            <NormalText>{fullname}</NormalText>
            {user?.proprietaire && (
              <NormalText mt={5} style={{ color: "#64748B", fontSize: 12 }}>
                Photo de profil héritée du propriétaire
              </NormalText>
            )}
          </FdbView>
        </FdbView>
      </FdbView>
      <FdbView mx={15} my={15} style={{ height: 1, backgroundColor: "#EEE" }} />
      <FdbView flex px={10} py={15}>
        {items.map((c, index) => (
          <ProfileItem item={c} key={index} />
        ))}

        <FdbView mx={10} mt={"auto"} mb={15}>
          <Button
            title={"Déconnexion"}
            onPress={() => logout()}
            color={"secondary"}
            titleStyle={{ color: "#FFF" }}
            containerStyle={
              Platform.OS === "web"
                ? {
                    maxWidth: 800,
                    width: 800,
                    alignSelf: "center",
                  }
                : undefined
            }
          />

          <BoldText ta="center" mt={10} color="primary">
            Version: {manifest.version}
          </BoldText>
        </FdbView>
      </FdbView>
    </FdbView>
  );
}

export default Profile;

export type ProfileItemType = {
  onPress: () => void;
  title: string;
  icon: MyIconProps;
};

export function ProfileItem({
  item: { icon, onPress, title },
}: {
  item: ProfileItemType;
}) {
  return (
    <TouchableComponent onPress={onPress}>
      <FdbView my={10} row ai="center" jc="space-between">
        <FdbView flex row ai="center">
          <FdbView
            ai="center"
            jc="center"
            style={{ width: 45, height: 45, borderRadius: 45 }}
            bg="#DCF0F9"
          >
            <MyIcon {...icon} color="rgba(49, 109, 134, 1)" size={24} />
          </FdbView>
          <NormalText ml={10}>{title}</NormalText>
        </FdbView>
        <MyIcon type="antdesign" name="right" size={20} />
      </FdbView>
    </TouchableComponent>
  );
}
