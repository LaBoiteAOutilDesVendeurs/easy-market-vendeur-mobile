import { Button } from "@rneui/themed";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
    InputItemProps,
    renderInputs,
    useFormData,
    usePasswordStrong,
} from "../../components/Form";
import { FdbView } from "../../components/Utils";
import { useAppDispatch, useAppSelector } from "../../redux/root";
import {
    cancelPasswordReset,
    completePasswordReset,
} from "../../redux/slices/password-reset.slice";
import { CustomModal } from "../../shared/CustomModal";
import { SuccessModal } from "../../shared/Modals";
import { AuthApi } from "../../utils/api/auth/auth.api";
import { AuthContainer } from "./login";

type ResetPasswordData = {
  code: string;
  new_password: string;
  new_password_confirm: string;
};

function ResetPassword() {
  const { email: urlEmail, telephone } = useLocalSearchParams<{
    email?: string;
    telephone?: string;
  }>();

  // Récupérer l'email depuis le Redux store
  const passwordResetState = useAppSelector((s) => s?.passwordReset);
  const email = passwordResetState?.email || urlEmail;

  // Debug: Afficher les paramètres reçus
  console.log("Paramètres reçus - Email:", email, "Telephone:", telephone);
  console.log("Email depuis Redux:", passwordResetState.email);

  const router = useRouter();
  const dispatch = useAppDispatch();
  const [success, setSuccess] = useState(false);
  const [exec, { isLoading }] = AuthApi.useResetPasswordMutation();
  const { data, onChange, errors, setErrors, onSubmitForm } =
    useFormData<ResetPasswordData>(
      {
        code: "",
        new_password: "",
        new_password_confirm: "",
      },
      (Yup) => ({
        code: Yup.string().required("Le code est requis").label("Code"),
        new_password: Yup.string()
          .required("Le mot de passe est requis")
          .label("Mot de passe"),
        new_password_confirm: Yup.string()
          .oneOf(
            [Yup.ref("new_password"), null],
            "Les mots de passe ne correspondent pas"
          )
          .required("La confirmation du mot de passe est requise"),
      })
    );

  const inputs: InputItemProps<ResetPasswordData>[] = [
    {
      name: "code",
      placeholder: "Code reçu par mail",
      input: true,
    },
    {
      name: "new_password",
      placeholder: "Mot de passe",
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
    async (formData: ResetPasswordData) => {
      // Vérifier que l'email est bien présent
      if (!email) {
        setErrors({ code: "Email manquant pour la réinitialisation" });
        return;
      }

      // Construire les données à envoyer avec l'email récupéré
      const resetData = {
        email: email,
        code: formData.code,
        new_password: formData.new_password,
        new_password_confirm: formData.new_password_confirm,
      };

      console.log("Données envoyées:", resetData); // Pour déboguer
      console.log("Email utilisé:", email); // Pour déboguer

      const res = await exec(resetData);
      if ("data" in res) {
        setSuccess(true);
      } else {
        const error = res.error as any;
        const message =
          error?.data?.message || "Assurez-vous d'envoyer les bonnes données";
        setErrors({ code: message });
      }
    },
    [email, exec, setErrors]
  );

  const { renderMessages, valid } = usePasswordStrong(data.new_password);

  return (
    <AuthContainer
      title="Mot de passe oublié?"
      leftIcon
      subTitle="Créer un nouveau mot de passe"
    >
      {/* Ancien SuccessModal - remplacé par CustomModal
      <SuccessModal
        title="Votre mot de passe a été modifié avec succès"
        onHide={() => {
          setSuccess(false);
          // Terminer le processus de réinitialisation
          dispatch(completePasswordReset());
          // Utiliser un délai pour s'assurer que la navigation fonctionne
          setTimeout(() => {
            router.navigate("/(auth)/login");
          }, 100);
        }}
        visible={success}
      />
      */}

      <CustomModal
        visible={success}
        onHide={() => {
          setSuccess(false);
          // Terminer le processus de réinitialisation
          dispatch(completePasswordReset());
          // Utiliser un délai pour s'assurer que la navigation fonctionne
          setTimeout(() => {
            router.navigate("/(auth)/login");
          }, 100);
        }}
        title="Félicitation🎉"
        type="Félicitation🎉"
        message="Votre mot de passe a été modifié avec succès"
        autoHide={true}
        autoHideDelay={1000}
      />

      {renderMessages()}
      {renderInputs(
        inputs.map((i) => ({
          onChange: (v: any) => onChange(i.name, v),
          value: data[i.name] as string,
          error: errors[i.name] as string,
          ...i,
        }))
      )}

      <FdbView my={30}>
        <Button
          onPress={() => onSubmitForm(onSubmit)}
          loading={isLoading}
          disabled={!valid || isLoading}
          testID="submit"
          title="Mettre à jour"
        />
      </FdbView>
    </AuthContainer>
  );
}

export default ResetPassword;
