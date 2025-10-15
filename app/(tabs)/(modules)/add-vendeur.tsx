import { router } from "expo-router";
import * as React from "react";
import { ScrollView, Text } from "react-native";
import { HeaderButtons } from "../(products)/detail-product";
import {
  InputItemProps,
  renderInputs,
  useFormData,
} from "../../../components/Form";
import StackScreen from "../../../components/StackScreen";
import { FdbView } from "../../../components/Utils";
import { useUser } from "../../../redux/root";
import Avoiding from "../../../shared/Avoiding";
import { CustomModal } from "../../../shared/CustomModal";
import { SuccessModal, useBackHandler } from "../../../shared/Modals";
import { validatePhone } from "../../../shared/PhoneInput";
import { BoldText, NormalText } from "../../../shared/Texts";
import { useThemeColors } from "../../../theme/theme";
import { User, UserFormData } from "../../../types";
import { UserApi } from "../../../utils/api/user.api";
import { useToast } from "../../../utils/time";

const AddVendeur = ({ vendeur }: { vendeur?: User }) => {
  const user = useUser();
  const colors = useThemeColors();
  const toast = useToast();
  const [exec, { isLoading }] = UserApi.useAddSellerMutation();
  const [success, setSuccess] = React.useState(false);

  // Fonction utilitaire pour ajouter l'astérisque rouge aux champs obligatoires
  const addRequiredAsterisk = (label: string, required: boolean = true) => {
    if (!required) return label;
    return (
      <NormalText>
        {label}
        <Text style={{ color: "red", fontSize: 16, fontWeight: "bold" }}>
          {" "}
          ✱
        </Text>
      </NormalText>
    );
  };

  const { data, onChange, errors, onSubmitForm, setErrors } =
    useFormData<UserFormData>(
      {
        prenom: vendeur?.prenom || "",
        nom: vendeur?.nom || "",
        telephone: vendeur?.telephone || "",
        email: vendeur?.email || "",
        user_type: "VENDEUR",
        domaine: user?.domaine,
        couleur: user?.couleur,
        // CORRECTION : Utiliser uniquement le nom de la boutique du propriétaire
        nom_de_la_boutique: user?.nom_de_la_boutique,
      },
      (Yup) => ({
        prenom: Yup.string().required().label("Prenom"),
        nom: Yup.string().required().label("Nom"),
        telephone: validatePhone(Yup).required().label("Téléphone"),
        email: Yup.string().required().email().label("Email"),
      })
    );

  const inputs: InputItemProps<UserFormData>[] = [
    {
      name: "prenom",
      placeholder: "Prénom",
      label: addRequiredAsterisk("Prénom"),
      input: true,
    },
    {
      name: "nom",
      placeholder: "Nom",
      label: addRequiredAsterisk("Nom"),
      input: true,
    },
    {
      name: "telephone",
      placeholder: "Téléphone",
      label: addRequiredAsterisk("Téléphone"),
      phone: true,
    },
    {
      name: "email",
      placeholder: "Email",
      keyboardType: "email-address",
      autoCompleteType: "email",
      autoCapitalize: "none",
      label: addRequiredAsterisk("Email"),
      input: true,
    },
  ];

  const onSubmit = React.useCallback(
    async (data: UserFormData) => {
      const sendData = { ...data };
      sendData.proprietaire = user?.id;
      const res = await exec({
        slug: vendeur?.slug,
        data: sendData,
      });

      if ("data" in res) {
        setSuccess(true);
      } else {
        const { error } = res as any;
        if (error?.data?.message) {
          toast(error.data.message, true);
        } else {
          if (error.status === 500 || error.originalStatus === 500) {
            toast("Une erreur de serveur est survenue", true);
          } else {
            const errors: any = {};
            for (let [k, v] of Object.entries(error?.data)) {
              // @ts-ignore
              const error = v[0] as string;
              // @ts-ignore
              if (inputs.map((i) => i.name).includes(k)) {
                errors[k] = error;
              } else {
                console.log(k);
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

  const { render, setChanged } = useBackHandler((ok) => {
    if (ok) {
      onSubmitForm(onSubmit);
    } else {
      // Utiliser setTimeout pour éviter les mises à jour d'état synchrones
      setTimeout(() => {
        setChanged(false);
        router.back();
      }, 0);
    }
  });

  return (
    <>
      <StackScreen />
      {render()}
      {/* <SuccessModal
        onHide={() => {
          setSuccess(false);
          router.back();
        }}
        visible={success}
        title={`Vendeur ${
          vendeur ? "modifié" : "ajouté, les accès lui sont envoyé à son email"
        } avec succès`}
      /> */}

      <CustomModal
        visible={success}
        onHide={() => {
          setSuccess(false);
          router.back();
        }}
        type="Félicitation🎉"
        title="Félicitation🎉"
        message={`Vendeur ${
          vendeur ? "modifié" : "ajouté, les accès lui sont envoyé à son email"
        } avec succès`}
        autoHide={true}
        autoHideDelay={1000}
      />
      <HeaderButtons
        cancelButtonText="Annuler"
        confirmButtonText="Enregistrer"
        confirmButtonBackground={colors.success}
        onPressCancel={() => {
          router.back();
        }}
        onPressConfirm={() => {
          // Utiliser setTimeout pour éviter les mises à jour d'état synchrones
          setTimeout(() => {
            setChanged(false);
            onSubmitForm(onSubmit);
          }, 0);
        }}
        confirmButtonProps={{ loading: isLoading, disabled: isLoading }}
        leftTitle={`${vendeur ? "Modifier" : "Ajouter"} un vendeur`}
      />
      <Avoiding>
        <FdbView flex bg={colors.background}>
          <ScrollView
            contentContainerStyle={{ padding: 15, paddingBottom: 30 }}
          >
            {renderInputs(
              inputs.map((i) => ({
                onChange: (v: any) => {
                  onChange(i.name, v);
                  // Utiliser setTimeout pour éviter les mises à jour d'état synchrones
                  setTimeout(() => {
                    setChanged(true);
                  }, 0);
                },
                value: data[i.name] as string,
                error: errors[i.name] as string,
                ...i,
              }))
            )}
          </ScrollView>
        </FdbView>
      </Avoiding>
    </>
  );
};

export default AddVendeur;
