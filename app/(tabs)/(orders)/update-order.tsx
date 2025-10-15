import { router } from "expo-router";
import moment from "moment";
import * as React from "react";
import { ActivityIndicator, ScrollView } from "react-native";
import { HeaderButtons } from "../(products)/detail-product";
import {
  InputItemProps,
  renderInputs,
  useFormData,
} from "../../../components/Form";
import StackScreen from "../../../components/StackScreen";
import { FdbView } from "../../../components/Utils";
import Avoiding from "../../../shared/Avoiding";
import { SuccessModal, useBackHandler } from "../../../shared/Modals";
import { validatePhone } from "../../../shared/PhoneInput";
import { BoldText } from "../../../shared/Texts";
import { useTc } from "../../../theme/theme";
import { Order, OrderFormData } from "../../../types";
import { OrderApi, useOrder } from "../../../utils/api/order.api";
import { isTablet, useCanals } from "../../../utils/hooks";
import { useToast } from "../../../utils/time";
import { CustomModal } from "../../../shared/CustomModal";

type LocalOrderFormData = OrderFormData & { canale_acquisition_text: string };
const UpdateOrder = ({ item }: { item: Order }) => {
  const colors = useTc();
  const { canals } = useCanals();
  const toast = useToast();
  const [show, setShow] = React.useState(false);
  const [update, { isLoading }] = OrderApi.useMajMutation();
  const { data, onChange, onSubmitForm, errors } =
    useFormData<LocalOrderFormData>(
      {
        nom_client: item?.nom_client || "",
        prenom_client: item?.prenom_client || "",
        telphone_client: item?.telphone_client || "",
        email_client: item?.email_client || "",
        adresse: item?.adresse || "",
        telephone: item?.telephone || "",
        canale_acquisition: item?.canale_acquisition || "",
        date_de_reception: item?.date_de_reception || "",
        canale_acquisition_text: "",
        informations_complementaires: item?.informations_complementaires || "",
      },
      (Yup) => ({
        nom_client: Yup.string().required().label("Nom"),
        prenom_client: Yup.string().required().label("Prénom"),
        email_client: Yup.string().email().notRequired().label("Email"),
        date_de_reception: Yup.string().required().label("Date de réception"),
        telphone_client: validatePhone(Yup).notRequired().label("Téléphone"),
        telephone: validatePhone(Yup).notRequired().label("Téléphone"),
      })
    );

  React.useEffect(() => {
    onChange({
      nom_client: item?.nom_client || "",
      prenom_client: item?.prenom_client || "",
      telphone_client: item?.telphone_client || "",
      email_client: item?.email_client || "",
      adresse: item?.adresse || "",
      telephone: item?.telephone || "",
      canale_acquisition: item?.canale_acquisition || "",
      date_de_reception: item?.date_de_reception || "",
      informations_complementaires: item?.informations_complementaires || "",
    });
  }, [item]);

  const inputs: InputItemProps<LocalOrderFormData>[] = [
    {
      name: "prenom_client",
      placeholder: "Prénom *",
      input: true,
    },
    {
      name: "nom_client",
      placeholder: "Nom *",
      input: true,
    },
    {
      name: "telphone_client",
      placeholder: "N° Téléphone",
      phone: true,
    },

    {
      name: "email_client",
      placeholder: "Email",
      input: true,
      autoCapitalize: "none",
      keyboardType: "email-address",
    },
  ];

  const inputs2: InputItemProps<LocalOrderFormData>[] = [
    {
      name: "telephone",
      placeholder: "N° Téléphone *",
      phone: true,
    },
    {
      name: "adresse",
      placeholder: "à la boutique",
      label: "Adresse(optionel)",
      place: true,
      onPlaceChange: (data) => {
        // Utiliser setTimeout pour éviter les mises à jour d'état synchrones
        setTimeout(() => {
          setChanged(true);
        }, 0);
        onChange("adresse", data.address);
      },
    },
    {
      name: "canale_acquisition",
      all: false,
      placeholder: "Canal d'acquisition",
      items: Array.isArray(canals) 
        ? canals.filter((c) => c && c.label && c.value)
            .map((c) => ({
              label: c.label,
              value: c.value,
              icon: c.icon
                ? typeof c.icon === "string"
                  ? JSON.parse(c.icon)
                  : c.icon
                : undefined,
            }))
        : [],
    },
    {
      name: "date_de_reception",
      placeholder: "Date de réception de la commande*",
      date: true,
      inputFormat: "YYYY-MM-DDTHH:mm",
      format: "DD/MM/YYYY HH:mm",
      serverFormat: "YYYY-MM-DDTHH:mm",
      mode: "datetime",
    },
    {
      name: "informations_complementaires",
      placeholder: "Informations complémentaires",
      multiline: true,
      input: true,
    },
  ];

  if (data.canale_acquisition === "Autre") {
    const index = inputs2.findIndex((i) => i.name === "canale_acquisition");
    inputs2.splice(index + 1, 0, {
      name: "canale_acquisition_text",
      placeholder: "Saisir le canal d'acquisition",
      input: true,
    });
  }

  const onSubmit = async (data: LocalOrderFormData) => {
    const form = { ...data };
    if (form.canale_acquisition === "Autre" && form.canale_acquisition_text) {
      form.canale_acquisition = form.canale_acquisition_text;
    }
    if (form.date_de_reception) {
      form.date_de_reception = moment(form.date_de_reception).format(
        "YYYY-MM-DDTHH:mm:ss"
      );
    }
    const res = await update({ slug: item.slug, data: form });
    if ("data" in res) {
      setShow(true);
    } else {
      const { error } = res as any;
      if (error?.data?.message) {
        toast(error.data.message, true);
      } else if (error?.status === 500 || error.originalStatus === 500) {
        toast(`Une erreur de serveur s'est produite`, true);
      } else {
        for (let [k, v] of Object.entries(error?.data)) {
          // @ts-ignore
          const error = v[0] as string;
          toast(`${k}: ${error}`, true);
        }
      }
    }
  };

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
        visible={show}
        onHide={() => {
          setShow(false);
          router.back();
        }}
        title="Commande modifiée avec succès"
      /> */}

      <CustomModal 
        visible={show}
        onHide={() => {
          setShow(false);
          router.back();
        }}
        title="Félicitation🎉"
        type="Félicitation🎉"
        message="Commande modifiée avec succès"
        autoHide={true}
        autoHideDelay={1000}
      />

      <HeaderButtons
        cancelButtonText="Retour"
        confirmButtonText="Enregistrer"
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
        confirmButtonProps={{
          loading: isLoading,
          disabled: isLoading,
        }}
        confirmButtonBackground={colors.success}
        leftTitle="Détail"
      />
      <Avoiding>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingHorizontal: isTablet() ? 80 : 10,
            paddingVertical: 10,
          }}
        >
          <BoldText fz={16} my={10}>
            2. INFORMATIONS DU CLIENT
          </BoldText>
          {renderInputs(
            inputs.map((i) => ({
              onChange: (v: any) => {
                // Utiliser setTimeout pour éviter les mises à jour d'état synchrones
                setTimeout(() => {
                  setChanged(true);
                }, 0);
                onChange(i.name, v);
              },
              value: data[i.name] as string,
              error: errors[i.name] as string,
              label: i.placeholder,
              ...i,
            }))
          )}
          <BoldText fz={16} my={10}>
            3. INFORMATIONS DE LIVRAISON
          </BoldText>
          {renderInputs(
            inputs2.map((i) => ({
              onChange: (v: any) => {
                // Utiliser setTimeout pour éviter les mises à jour d'état synchrones
                setTimeout(() => {
                  setChanged(true);
                }, 0);
                onChange(i.name, v);
              },
              value: data[i.name] as string,
              error: errors[i.name] as string,
              label: i.placeholder,
              ...i,
            }))
          )}
        </ScrollView>
      </Avoiding>
    </>
  );
};

export default () => {
  const colors = useTc();
  const { item } = useOrder();
  if (item) {
    return <UpdateOrder item={item} />;
  }
  return (
    <>
      <StackScreen />
      <FdbView flex ai="center" jc="center">
        <ActivityIndicator color={colors.primary} />
      </FdbView>
    </>
  );
};
