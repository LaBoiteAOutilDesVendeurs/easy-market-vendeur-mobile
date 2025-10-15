import { Button } from "@rneui/themed";
import { router } from "expo-router";
import * as React from "react";
import { ScrollView } from "react-native";
import { InputItemProps, renderInputs, useFormData } from "../../components/Form";
import StackScreen from "../../components/StackScreen";
import { FdbView } from "../../components/Utils";
import { useUser } from "../../redux/root";
import { CustomModal } from "../../shared/CustomModal";
import { SuccessModal } from "../../shared/Modals";
import { validatePhone } from "../../shared/PhoneInput";
import { useThemeColors } from "../../theme/theme";
import { RegisterFormData } from "../../utils/api/auth/auth.type";
import { UserApi } from "../../utils/api/user.api";
import { useToast } from "../../utils/time";

const Page = () => {
  const colors = useThemeColors();
  const user = useUser();
  const [success, setSuccess] = React.useState(false);
  const [update, { isLoading }] = UserApi.useUpdateMutation();
  const toast = useToast();

  const { data, onChange, errors, onSubmitForm, setErrors } =
    useFormData<RegisterFormData>(
      {
        prenom: user?.prenom || "",
        nom: user?.nom || "",
        email: user?.email || "",
        adresse: user?.adresse || "",
        latitude: user?.latitude || "",
        longitude: user?.longitude || "",
        telephone: user?.telephone || "",
        nom_de_la_boutique: user?.nom_de_la_boutique || "",
      },
      (Yup) => ({
        prenom: Yup.string().required().label("Prénom"),
        telephone: validatePhone(Yup).required().label("Téléphone"),
        nom_de_la_boutique: Yup.string().required().label("Nom Boutique"),
        nom: Yup.string().required().label("Nom"),
        adresse: Yup.string().required().label("Adresse"),
        email: Yup.string().email().required().label("Adresse mail"),
      })
    );

  const onSubmit = React.useCallback(
    async (data: RegisterFormData) => {
      const nf = new FormData();
      for (let [k, v] of Object.entries({ ...data })) {
        nf.append(k, v as string);
      }
      //@ts-ignore
      const { error, data: res } = await update({ slug: user?.slug, data: nf });
      if (res) {
        setSuccess(true);
      } else {
        const { status, originalStatus } = error;
        if (status === 500 || originalStatus === 500) {
          toast("Une erreur de serveur est survenue", true);
        } else {
          if (error?.data?.message) {
            toast(error.data.message, true);
          } else {
            const errors: any = {};
            for (let [k, v] of Object.entries(error?.data)) {
              // @ts-ignore
              const error = v[0] as string;
              // @ts-ignore
              if (inputs.map((i) => i.name).includes(k)) {
                errors[k] = error;
              } else {
                toast(`${k}: ${error}`, true);
              }
            }
            setErrors(errors);
          }
        }
      }
    },
    [data]
  );

  const inputs: InputItemProps<RegisterFormData>[] = [
    {
      name: "prenom",
      placeholder: "Prénom",
      input: true,
    },
    {
      name: "nom",
      placeholder: "Nom",
      input: true,
    },
    {
      name: "adresse",
      placeholder: "Adresse",
      place: true,
      onPlaceChange(data) {
        onChange({
          adresse: data.address,
          latitude: data.latitude,
          longitude: data.longitude,
        });
      },
    },
    {
      name: "telephone",
      placeholder: "Téléphone",
      phone: true,
    },
  ];

  if (!user?.proprietaire) {
    inputs.splice(0, 0, {
      name: "nom_de_la_boutique",
      placeholder: "Nom Boutique",
      input: true,
    });
  }
  return (
    <FdbView flex bg={colors.background}>
      <StackScreen 
        title="Profil"
        containerStyle={{ backgroundColor: '#FFFFFF' }}
      />
      {/* ANCIENNE VERSION - Utilise SuccessModal */}
      {/* <SuccessModal
        onHide={() => {
          setSuccess(false);
          router.back();
        }}
        visible={success}
        title="Données modifiées avec succès"
      /> */}
      
      {/* NOUVELLE VERSION - Utilise CustomModal */}
      <CustomModal
        onHide={() => {
          setSuccess(false);
          router.back();
        }}
        visible={success}
        type="Félicitation🎉"
        title="Félicitation🎉"
        message="Données modifiées avec succès"
        autoHide={true}
        autoHideDelay={1000}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 15 }}
      >
        {renderInputs(
          inputs.map((i) => ({
            onChange: (v: any) => onChange(i.name, v),
            value: data[i.name] as string,
            error: errors[i.name] as string,
            label: i.placeholder,
            ...i,
          }))
        )}
        <FdbView style={{ marginVertical: 15 }}>
          <Button
            onPress={() => onSubmitForm(onSubmit)}
            loading={isLoading}
            title="Mettre à jour"
          />
        </FdbView>
      </ScrollView>
    </FdbView>
  );
};

export default Page;
