import { Button } from "@rneui/themed";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { useFormData } from "../../components/Form";
import { FdbView } from "../../components/Utils";
import { useAppDispatch } from "../../redux/root";
import { startPasswordReset } from "../../redux/slices/password-reset.slice";
import { CustomModal } from "../../shared/CustomModal";
import { InputForm } from "../../shared/Input";
import { SuccessModal } from "../../shared/Modals";
import { AuthApi } from "../../utils/api/auth/auth.api";
import { ForgetPasswordFormData } from "../../utils/api/auth/auth.type";
import { AuthContainer } from "./login";

function ForgetPassword() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [exec, { isLoading }] = AuthApi.useForgetPasswordMutation();
  const [success, setSuccess] = useState(false);
  const { data, onChange, errors, setErrors, onSubmitForm } =
    useFormData<ForgetPasswordFormData>(
      {
        email: "",
      },
      (Yup) => ({
        email: Yup.string().email().required().label("Adresse Email"),
      })
    );

  const onSubmit = React.useCallback(async (data: ForgetPasswordFormData) => {
    const res = await exec(data);
    if ("data" in res) {
      // Démarrer le processus de réinitialisation de mot de passe
      console.log("🔒 Démarrage de la réinitialisation pour:", data.email);
      dispatch(startPasswordReset({ email: data.email }));
      setSuccess(true);
    } else {
      setErrors({
        email: "Utilisateur non trouvé",
      });
    }
  }, [dispatch]);

  return (
    <AuthContainer
      leftIcon
      title="Mot de passe oublié"
      subTitle="Veuillez entrer votre adresse email. Nous vous enverrons un lien pour modifier le mot de passe."
    >
      {/* <SuccessModal
        title="Un code vous a été envoyé avec succès"
        visible={success}
        onHide={() => {
          setSuccess(false);
          router.navigate({
            pathname: `/(auth)/reset-password`,
            params: { email: data.email },
          });
        }}
      /> */}
      <CustomModal
        visible={success}
        onHide={() => {
          setSuccess(false);
          router.navigate({
            pathname: `/(auth)/reset-password`,
            params: { email: data.email },
          });
        }}
        type="Félicitation🎉"
        title="Félicitation🎉"
        message="Un code vous a été envoyé avec succès"
        autoHide={true}
        autoHideDelay={1000}
      />
      <InputForm
        error={errors.email}
        input
        inputStyle={{ fontSize: 14, fontFamily: "Montserrat" }}
        placeholder="Adresse Email"
        autoCapitalize="none"
        testID="email"
        value={data.email}
        onChange={(value) => {
          onChange("email", value);
        }}
      />
      <FdbView my={30}>
        <Button
          onPress={() => onSubmitForm(onSubmit)}
          loading={isLoading}
          disabled={isLoading}
          testID="submit"
          title="Envoyer"
        />
      </FdbView>
    </AuthContainer>
  );
}

export default ForgetPassword;