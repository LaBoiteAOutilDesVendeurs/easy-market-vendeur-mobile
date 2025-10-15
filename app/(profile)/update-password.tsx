// easy-market-vendeur-mobile > app > (profile) > update-password.tsx
import { Button } from "@rneui/themed";
import { useRouter } from "expo-router";
import * as React from "react";
import { ScrollView } from "react-native";
import {
    InputItemProps,
    renderInputs,
    useFormData,
    usePasswordStrong,
} from "../../components/Form";
import StackScreen from "../../components/StackScreen";
import { FdbView } from "../../components/Utils";
import { useAppDispatch, useUser } from "../../redux/root";
import { addSeller } from "../../redux/slices/sellers.slice";
import { onLogout } from "../../redux/slices/user.slice";
import { CustomModal } from "../../shared/CustomModal";
import { ConfirmationModal } from "../../shared/Modals";
import { useThemeColors } from "../../theme/theme";
import { AuthApi } from "../../utils/api/auth/auth.api";
import { ChangePasswordFromData } from "../../utils/api/auth/auth.type";

const Page = () => {
  const router = useRouter();
  const colors = useThemeColors();
  const user = useUser();
  const dispatch = useAppDispatch();
  const [exec, { isLoading }] = AuthApi.useChangePasswordMutation();
  const [success, setSuccess] = React.useState(false);
  const [showLogoutConfirmation, setShowLogoutConfirmation] = React.useState(false);
  const { data, onChange, onSubmitForm, errors, setErrors } =
    useFormData<ChangePasswordFromData>(
      {
        old_password: "",
        new_password: "",
        new_password_confirm: "",
      },
      (Yup) => ({
        old_password: Yup.string().required().label("Mot de passe"),
        new_password: Yup.string()
          .required()
          .label("Nouveau mot de passe")
          .min(6),
        password_confirm: Yup.string().oneOf(
          [Yup.ref("new_password"), null],
          "Les mots de passe ne correspondent pas"
        ),
      })
    );

  const inputs: InputItemProps<ChangePasswordFromData>[] = [
    {
      name: "old_password",
      placeholder: "Mot de passe actuel",
      input: true,
      enableShowPassword: true,
      secureTextEntry: true,
      autoCapitalize: "none",
    },
    {
      name: "new_password",
      placeholder: "Nouveau mot de passe",
      input: true,
      enableShowPassword: true,
      secureTextEntry: true,
      autoCapitalize: "none",
    },
    {
      name: "new_password_confirm",
      placeholder: "Confirmer mot de passe",
      input: true,
      enableShowPassword: true,
      secureTextEntry: true,
      autoCapitalize: "none",
    },
  ];

  const onSubmit = React.useCallback(
    async (data: ChangePasswordFromData) => {
      // Vérifier que les mots de passe correspondent
      if (data.new_password !== data.new_password_confirm) {
        setErrors({
          new_password_confirm: "Les mots de passe ne correspondent pas",
        });
        return;
      }

      // @ts-ignore
      const { error } = await exec(data);
      if (error) {
        const errorMessage = 'data' in error && typeof error.data === 'object' && error.data && 'message' in error.data
          ? (error.data as any).message 
          : "Veuillez vous assurer d'entrer le bon mot de passe";
        setErrors({
          old_password: errorMessage,
        });
      } else {
        if (user) {
          dispatch(
            addSeller({
              email: user.email,
              password: data.new_password,
              user: user,
            })
          );
        }
        setSuccess(true);
      }
    },
    [data, user]
  );

  const { renderMessages, valid } = usePasswordStrong(data.new_password);

  // Fonction pour gérer la déconnexion de tous les appareils
  const handleLogoutAllDevices = React.useCallback(async () => {
    try {
      // Déconnexion de tous les appareils
      dispatch(onLogout());
      router.replace("/(auth)/login");
    } catch (error) {
      console.error("Erreur lors de la déconnexion:", error);
    }
  }, [dispatch, router]);

  // Fonction pour gérer la confirmation de déconnexion
  const handleLogoutConfirmation = React.useCallback((shouldLogout: boolean) => {
    console.log("handleLogoutConfirmation appelée avec:", shouldLogout);
    
    // Éviter les appels multiples
    if (!showLogoutConfirmation) return;
    
    setShowLogoutConfirmation(false);
    
    if (shouldLogout) {
      handleLogoutAllDevices();
    } else {
      // Rester connecté, retourner à l'écran Mon profil
      console.log("Retour vers le profil...");
      setTimeout(() => {
        router.back();
      }, 100);
    }
  }, [handleLogoutAllDevices, router, showLogoutConfirmation]);

  // Fonction pour gérer la fermeture du modal de succès
  const handleSuccessModalClose = React.useCallback(() => {
    setSuccess(false);
    setShowLogoutConfirmation(true);
  }, []);

  return (
    <FdbView flex bg={colors.background}>
      <StackScreen 
        leftIcon
        title="Modifier votre mot de passe"
        containerStyle={{ backgroundColor: '#FFFFFF' }}
      />
      <CustomModal
        visible={showLogoutConfirmation}
        onHide={() => setShowLogoutConfirmation(false)}
        title="Confirmation de déconnexion"
        message="Voulez-vous vous déconnecter pour vous reconnecter avec votre nouveau mot de passe ?"
        confirmText="Oui, me déconnecter"
        cancelText="Non, rester connecté"
        onConfirm={() => handleLogoutConfirmation(true)}
        onCancel={() => handleLogoutConfirmation(false)}
        type="confirmation"
      />
      <CustomModal
        visible={success}
        onHide={handleSuccessModalClose}
        type="Félicitation🎉"
        title="Félicitation🎉"
        message="Votre mot de passe a été modifié avec succès"
        autoHide={true}
        autoHideDelay={1000}
      />
      <ScrollView contentContainerStyle={{ padding: 15 }}>
        {renderMessages()}
        {renderInputs(
          inputs.map((i) => ({
            onChange: (v: any) => onChange(i.name, v),
            value: data[i.name] as string,
            error: errors[i.name] as string,
            ...i,
          }))
        )}

        <FdbView style={{ marginVertical: 15 }}>
          <Button
            onPress={() => onSubmitForm(onSubmit)}
            title="Mettre à jour"
            loading={isLoading}
            disabled={!valid}
          />
        </FdbView>
      </ScrollView>
    </FdbView>
  );
};

export default Page;