import * as Contacts from "expo-contacts";
import { router, useLocalSearchParams } from "expo-router";
import moment from "moment";
import * as React from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Platform, ScrollView, Text } from "react-native";
import { HeaderButtons } from "../(products)/detail-product";
import {
  InputItemProps,
  renderInputs,
  useFormData,
} from "../../../components/Form";
import StackScreen from "../../../components/StackScreen";
import { useAppDispatch, useAppSelector } from "../../../redux/root";
import { onUpdateCLient } from "../../../redux/slices/order-form.slice";
import Avoiding from "../../../shared/Avoiding";
import { } from "../../../shared/Modals";
import { validateNumber, validatePhone } from "../../../shared/PhoneInput";
import { BoldText, NormalText } from "../../../shared/Texts";
import { useTc } from "../../../theme/theme";
import { ClientFormData, Order } from "../../../types";
import { getNewContact } from "../../../utils/contacts";

import axios from "axios";
import { CustomModal } from "../../../shared/CustomModal";
import { ApiUrl } from "../../../utils/api/URL";
import { Canal, useCanals } from "../../../utils/hooks";
import { OrderState } from "./detail-order";

type Params = {
  name?: string;
  phone?: string;
  email?: string;
  addresse?: string;
  ignored?: "0" | "1";
};

const AddOrder = () => {
  const dispatch = useAppDispatch();
  const [askSaveContact, setAskSaveContact] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [success, setSuccess] = useState(false);
  const params = useLocalSearchParams<Params>();

  const colors = useTc();
  const {
    canals,
    loading: canalsLoading,
    refetch,
    addCustomCanal,
  } = useCanals();
  console.log("canals", canals); // DEBUG: Affiche la liste des canaux récupérés
  console.log("canalsLoading", canalsLoading); // DEBUG: Affiche l'état de chargement
  const { client } = useAppSelector((s) => s.orderForm);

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
    useFormData<ClientFormData>(
      {
        nom_client: client?.nom_client || "",
        prenom_client: client?.prenom_client || "",
        telphone_client: client?.telphone_client || "",
        email_client: client?.email_client || "",
        adresse: client?.adresse || "",
        telephone: client?.telephone || "",
        statut: client?.statut || "NOUVELLE_COMMANDE",
        // date_de_reception: client?.date_de_reception || "",
        date_de_reception:
          client?.date_de_reception || moment().format("YYYY-MM-DDTHH:mm"),
        canale_acquisition: client?.canale_acquisition || "",
        canale_acquisition_text: client?.canale_acquisition_text || "",
        informations_complementaires: client.informations_complementaires || "",
        usePhone: client?.usePhone || false,
        // useToday: client?.useToday || false,
        useToday: client?.useToday || true,
      },
      (Yup) => ({
        nom_client: Yup.string().required().label("Nom"),
        prenom_client: Yup.string().required().label("Prénom"),
        email_client: Yup.string().email().notRequired().label("Email"),
        telphone_client: validatePhone(Yup).notRequired().label("Téléphone"),
        date_de_reception: Yup.string().required().label("Date de réception"),
        telephone: validatePhone(Yup).notRequired().label("Téléphone"),
      })
    );

  useEffect(() => {
    if (params.ignored === "1") {
      setAskSaveContact(true);
    } else {
      setAskSaveContact(false);
      const [name, ...allNames] = params.name?.split?.(" ") ?? [];
      onChange({
        adresse: params.addresse ?? "",
        telephone: params.phone ?? "",
        telphone_client: params.phone ?? "",
        email_client: params?.email ?? "",
        prenom_client: name ?? "",
        nom_client: allNames?.join?.(" ") ?? "",
      });
    }
  }, [
    params?.ignored,
    params.addresse,
    params.phone,
    params.email,
    params.name,
  ]);

  const onAddContacts = async (data: ClientFormData) => {
    await Contacts.addContactAsync(getNewContact(data));
  };

  // Ajout d'un canal personnalisé côté local (plus côté serveur)
  const handleAddCustomCanal = useCallback(
    async (label: string) => {
      try {
        // Ajout local uniquement
        await addCustomCanal({
          label,
          value: label,
          icon: { name: "link", type: "antdesign" },
        });
        await refetch();
        return true;
      } catch (e) {
        console.error("Erreur lors de l'ajout du canal personnalisé:", e);
        return false;
      }
    },
    [addCustomCanal, refetch]
  );

  const onSubmit = useCallback(
    async (data: ClientFormData) => {
      data = { ...data };

      // Ajout du canal personnalisé si besoin
      if (data.canale_acquisition === "Autre" && data.canale_acquisition_text) {
        console.log(
          "Tentative d'ajout du canal personnalisé:",
          data.canale_acquisition_text
        );
        const success = await handleAddCustomCanal(
          data.canale_acquisition_text
        );
        if (success) {
          data.canale_acquisition = data.canale_acquisition_text;
          console.log("Canal personnalisé configuré:", data.canale_acquisition);
        } else {
          console.error("Échec de l'ajout du canal personnalisé");
          // Optionnel: afficher une erreur à l'utilisateur
          setErrors({
            canale_acquisition_text: "Erreur lors de l'ajout du canal",
          });
          return;
        }
      }

      if (!data.email_client && !data.telphone_client && !data.telephone) {
        setErrors({ email_client: "Entrez l'email ou le téléphone" });
      } else {
        if (!data.adresse) {
          data.adresse = "à la boutique";
        }
        dispatch(onUpdateCLient(data));
        router.navigate("/(tabs)/(orders)/choice-payment-method");
      }
    },
    [dispatch, handleAddCustomCanal, setErrors]
  );

  useEffect(() => {
    dispatch(onUpdateCLient(data));
  }, [data, dispatch]);

  const validPhone =
    data.telphone_client && validateNumber(data.telphone_client);

  const inputs: InputItemProps<ClientFormData>[] = [
    {
      name: "prenom_client",
      placeholder: "Prénom",
      label: addRequiredAsterisk("Prénom"),
      input: true,
    },
    {
      name: "nom_client",
      placeholder: "Nom",
      label: addRequiredAsterisk("Nom"),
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
  if (validPhone) {
    inputs.splice(3, 0, {
      name: "usePhone",
      placeholder: "Utiliser comme N° Téléphone de livraision",
      checkbox: true,
      onChange: (value: any) => {
        onChange({
          usePhone: value,
          telephone: value ? data.telphone_client : data.telephone,
        });
      },
    });
  }

  // Création des options pour le canal d'acquisition
  const canalItems = useMemo(() => {
    console.log("Création des items canal:", canals); // DEBUG
    if (!Array.isArray(canals) || canals.length === 0) {
      console.log("Aucun canal trouvé, retour d'un tablea");
      return [];
    }

    const items = canals
      .filter((c) => c && c.label && c.value)
      .map((c) => ({
        label: c.label,
        value: c.value,
        icon: c.icon
          ? typeof c.icon === "string"
            ? JSON.parse(c.icon)
            : c.icon
          : undefined,
      }));

    console.log("Items canal créés:", items);
    return items;
  }, [canals]);

  const inputs2: InputItemProps<ClientFormData>[] = [
    {
      name: "telephone",
      placeholder: "N° Téléphone",
      label: addRequiredAsterisk("N° Téléphone"),
      phone: true,
    },
    {
      name: "adresse",
      placeholder: "à la boutique",
      label: "Adresse (optionnel)",
      place: true,
      onPlaceChange: (data) => {
        onChange("adresse", data.address);
      },
    },
    {
      name: "canale_acquisition",
      all: false,
      placeholder: "Canal d'acquisition",
      items: canalItems,
    },
    {
      name: "date_de_reception",
      placeholder: "Date de réception de la commande",
      date: true,
      inputFormat: "YYYY-MM-DDTHH:mm",
      format: "DD/MM/YYYY HH:mm",
      // format: "YYYY-MM-DD HH:mm",
      serverFormat: "YYYY-MM-DDTHH:mm",
      mode: "datetime",
      onChange: (value: any) => {
        const isToday = moment(value).isSame(moment(), "day");
        onChange({
          date_de_reception: value,
          useToday: isToday,
        });
      },
    },
    {
      name: "useToday",
      placeholder: "Commande reçue aujourd'hui",
      checkbox: true,
      onChange: (value: any) => {
        onChange({
          useToday: value,
          date_de_reception: value ? moment().format("YYYY-MM-DDTHH:mm") : "",
        });
      },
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

  // Debug: afficher les informations dans les logs
  useEffect(() => {
    console.log("Canal items:", canalItems);
    console.log("Canals loading:", canalsLoading);
    console.log("Data canale_acquisition:", data.canale_acquisition);
  }, [canalItems, canalsLoading, data.canale_acquisition]);

  return (
    <>
      <StackScreen />
      <CustomModal
        visible={success}
        onHide={() => {
          setSuccess(false);
          onSubmitForm(onSubmit);
        }}
        type="Félicitation🎉"
        title="Félicitation🎉"
        message="Contact ajouté avec succès"
        autoHide={true}
      />
      <CustomModal
        visible={confirm}
        onHide={() => {
          setConfirm(false);
          setAskSaveContact(false);
          onSubmit(data);
        }}
        type="confirmation"
        title="Contact"
        message="Souhaitez-vous ajouter ce client à votre liste de contacts ?"
        onConfirm={async () => {
          setConfirm(false);
          try {
            await onAddContacts(data);
          } catch (ex) {
            console.error("Erreur lors de l'ajout du contact:", ex);
          }
          setSuccess(true);
        }}
        confirmText="Ajouter"
        cancelText="Non, merci"
      />
      <HeaderButtons
        cancelButtonText="Retour"
        confirmButtonText="Suivant"
        onPressCancel={() => {
          router.back();
        }}
        onPressConfirm={() => {
          onSubmitForm((data) => {
            if (
              askSaveContact &&
              (data.telphone_client || data.telephone) &&
              Platform.OS != "web"
            ) {
              setConfirm(true);
            } else {
              onSubmit(data);
            }
          });
        }}
        confirmButtonBackground={colors.success}
        leftTitle="Ajout commande 3/4"
      />
      <Avoiding>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 10 }}
        >
          <BoldText fz={16} my={10}>
            2. INFORMATIONS DU CLIENT
          </BoldText>
          {renderInputs(
            inputs.map((i) => ({
              onChange: (v: any) => onChange(i.name, v),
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
              onChange: (v: any) => onChange(i.name, v),
              value: data[i.name] as string,
              error: errors[i.name] as string,
              label: i.placeholder,
              ...i,
            }))
          )}
          <BoldText fz={16} my={10}>
            4. STATUT DE LA LIVRAISON
          </BoldText>
          <OrderState
            value={data.statut as Order["statut"]}
            onChange={(status) => {
              onChange("statut", status);
            }}
          />
        </ScrollView>
      </Avoiding>
    </>
  );
};

export default AddOrder;
