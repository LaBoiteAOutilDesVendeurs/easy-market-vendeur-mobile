import { Button } from "@rneui/themed";
import { router } from "expo-router";
import moment from "moment";
import * as React from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Platform, ScrollView, Text } from "react-native";
import { HeaderButtons } from "../(products)/detail-product";
import { DropdownWrapper } from "../../../components/DropdownWrapper";
import InputDropdown, {
  EXPENSE_TYPES,
  PAYMENT_METHODS,
} from "../../../components/InputDropdown";
import InputImport from "../../../components/InputImport";
import StackScreen from "../../../components/StackScreen";
import { FdbView } from "../../../components/Utils";
import { CustomModal } from "../../../shared/CustomModal";
import { InputForm } from "../../../shared/Input";
import KeyboardAwareScrollView from "../../../shared/KeyboardAwareScrollView";
import ManualKeyboardScrollView from "../../../shared/ManualKeyboardScrollView";
import { useBackHandler } from "../../../shared/Modals";
import { NormalText } from "../../../shared/Texts";
import {
  ExpenseFormData,
  useExpenseMutations,
} from "../../../stores/expenseStore";
import { useExpenseTypes } from "../../../utils/hooks";

// import { AppColors } from "../../../theme/theme";

const AddDepense = () => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { addExpense } = useExpenseMutations();
  const {
    expenseTypes,
    loading: typesLoading,
    addCustomExpenseType,
  } = useExpenseTypes();

  // Ajout du hook useBackHandler pour la confirmation de sortie
  const { render, setChanged } = useBackHandler((ok) => {
    if (ok) {
      // L'utilisateur veut enregistrer avant de quitter
      handleSubmit();
    } else {
      // L'utilisateur veut quitter sans enregistrer
      setChanged(false);
      router.back();
    }
  });

  const [errors, setErrors] = useState({
    title: "",
    amount: "",
    type: "",
    paymentMethod: "",
    file: "",
    date_ajout: "",
    date_ajout_personnalise: "",
    custom_type: "",
  });
  const [form, setForm] = useState<ExpenseFormData & { custom_type?: string }>({
    title: "",
    amount: "",
    type: "", // Type vide par défaut au lieu d'un type spécifique
    paymentMethod: PAYMENT_METHODS[0].value,
    file: null,
    date_ajout: moment().format("YYYY-MM-DDTHH:mm:ss"),
    date_ajout_personnalise: moment().format("YYYY-MM-DDTHH:mm:ss"),
    custom_type: "",
  });

  // Mettre à jour le type par défaut quand expenseTypes est chargé
  useEffect(() => {
    if (expenseTypes.length > 0 && !form.type) {
      setForm((prev) => ({ ...prev, type: "" })); // Garder vide au lieu de sélectionner le premier
    }
  }, [expenseTypes]);

  // Utilitaire pour savoir si une valeur est un type personnalisé
  const isCustomType = (value: string) =>
    expenseTypes.some((t) => t.value === value);

  // Ajout d'un type personnalisé après soumission
  const handleAddCustomType = async (customType: string) => {
    const trimmed = customType.trim();
    if (!trimmed) return;

    // Vérifier s'il existe déjà
    if (
      expenseTypes.some((t) => t.value.toLowerCase() === trimmed.toLowerCase())
    ) {
      return;
    }

    const newType = {
      label: trimmed.charAt(0).toUpperCase() + trimmed.slice(1),
      value: trimmed,
      icon: require("../../../assets/icons/autre.png"),
    };

    // Utiliser la fonction du hook pour ajouter le type via l'API
    const result = await addCustomExpenseType(newType);
    if (!result.success) {
      Alert.alert("Erreur", "Impossible d'ajouter le type personnalisé");
    }
  };

  // Fonction pour préparer le fichier selon la plateforme
  const prepareFileForUpload = (file: any) => {
    if (!file) return null;

    // Si c'est déjà un objet File (web), le retourner tel quel
    if (Platform.OS === "web" && file instanceof File) {
      return file;
    }

    // Si c'est un objet avec uri (mobile natif)
    if (file && file.uri) {
      // Pour React Native, créer un objet FormData compatible
      return {
        uri: file.uri,
        type: file.type || "image/jpeg",
        name: file.name || `image_${Date.now()}.jpg`,
      };
    }

    // Si c'est un objet blob ou autre format web
    if (Platform.OS === "web" && file && typeof file === "object") {
      // Essayer de créer un File si ce n'est pas déjà fait
      if (file.blob && file.name) {
        return new File([file.blob], file.name, {
          type: file.type || "image/jpeg",
        });
      }
    }

    return file;
  };

  const validateForm = () => {
    let isValid = true;
    const newErrors = {
      title: "",
      amount: "",
      type: "",
      paymentMethod: "",
      file: "",
      date_ajout: "",
      date_ajout_personnalise: "",
      custom_type: "",
    };

    if (!form.title.trim()) {
      newErrors.title = "Le motif est requis";
      isValid = false;
    } else if (form.title.length < 3) {
      newErrors.title = "Le motif doit contenir au moins 3 caractères";
      isValid = false;
    }

    if (!form.amount) {
      newErrors.amount = "Le montant est requis";
      isValid = false;
    } else if (parseInt(form.amount) <= 0) {
      newErrors.amount = "Le montant doit être supérieur à 0";
      isValid = false;
    }

    if (!form.type) {
      newErrors.type = "Le type de dépense est requis";
      isValid = false;
    }
    // Le champ "Précisez le type de dépense" est maintenant optionnel
    // else if (form.type === "autre" && !form.custom_type?.trim()) {
    //   newErrors.custom_type = "Veuillez préciser le type de dépense";
    //   isValid = false;
    // }

    if (!form.paymentMethod) {
      newErrors.paymentMethod = "Le moyen de paiement est requis";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      Alert.alert(
        "Erreur",
        "Veuillez remplir correctement tous les champs requis"
      );
      return;
    }

    // Si type personnalisé est précisé, l'ajouter à la liste locale et persistante
    if (form.type === "autre" && form.custom_type?.trim()) {
      await handleAddCustomType(form.custom_type);
    }

    setLoading(true);
    try {
      // Préparer les données du formulaire avec le fichier correctement formaté
      const formDataToSubmit = {
        ...form,
        file: prepareFileForUpload(form.file),
        // Si c'est un type personnalisé et qu'il est précisé, utiliser custom_type comme type final
        // Sinon, utiliser "autre" comme type final
        type: form.type === "autre" && form.custom_type?.trim() ? form.custom_type : form.type,
      };

      console.log("Données à envoyer:", {
        ...formDataToSubmit,
        file: formDataToSubmit.file ? "Fichier présent" : "Pas de fichier",
      });

      const result = await addExpense(formDataToSubmit);
      if (result.success) {
        setSuccess(true); // Afficher le modal de succès
        setChanged(false); // Réinitialiser l'état de changement
      } else {
        console.error("Erreur retournée par addExpense:", result.error);
        const errorMessage =
          typeof result.error === "string"
            ? result.error
            : "Une erreur est survenue lors de l'enregistrement";
        Alert.alert("Erreur", errorMessage);
      }
    } catch (error) {
      console.error("Erreur dans handleSubmit:", error);
      Alert.alert("Erreur", "Une erreur est survenue lors de l'enregistrement");
    } finally {
      setLoading(false);
    }
  };

  // Fonction utilitaire pour ajouter l'astérisque rouge aux champs obligatoires
  const addRequiredAsterisk = (label: string, required: boolean = true) => {
    if (!required) return label;
    return (
        <NormalText style={{ fontFamily: "Montserrat" }}>
          {label}
          <Text style={{ color: "red", fontSize: 16, fontWeight: "bold", fontFamily: "Montserrat" }}>
            {" "}
            ✱
          </Text>
        </NormalText>
    );
  };

  // Fonction pour réinitialiser le formulaire
  const resetForm = () => {
    setForm({
      title: "",
      amount: "",
      type: "", // Type vide au lieu d'un type spécifique
      paymentMethod: PAYMENT_METHODS[0].value,
      file: null,
      date_ajout: moment().format("YYYY-MM-DDTHH:mm:ss"),
      date_ajout_personnalise: moment().format("YYYY-MM-DDTHH:mm:ss"),
      custom_type: "",
    });
    setErrors({
      title: "",
      amount: "",
      type: "",
      paymentMethod: "",
      file: "",
      date_ajout: "",
      date_ajout_personnalise: "",
      custom_type: "",
    });
    setChanged(false); // Réinitialiser l'état de changement
  };

  // Gestionnaire de changement de fichier amélioré
  const handleFileChange = (file: any) => {
    console.log("Fichier sélectionné:", file);
    setErrors((prev) => ({ ...prev, file: "" }));
    setForm((prev) => ({ ...prev, file }));
    setChanged(true); // Indiquer qu'il y a eu un changement
  };

  return (
    <>
      {/* Modal de confirmation de sortie */}
      {render()}

      <CustomModal
        visible={success}
        onHide={() => {
          setSuccess(false);
          setChanged(false); // Réinitialiser l'état de changement
          router.back();
        }}
        type="Félicitation🎉"
        title="Félicitations ! 🎉"
        message="Votre dépense a été ajouté avec succès"
        autoHide={true}
        autoHideDelay={1000}
      />

      <HeaderButtons
        cancelButtonText="Annuler"
        confirmButtonText="Enregistrer"
        saveButtonBackground="#20DF7F"
        onPressCancel={() => {
          router.back();
        }}
        onPressConfirm={() => {
          setChanged(false);
          handleSubmit();
        }}
        confirmButtonProps={{ loading: loading, disabled: loading }}
        leftTitle="Ajouter une dépense"
        // Intervertir les positions : Enregistrer à droite, Annuler à gauche
        buttonOrder="reverse"
      />

      <FdbView flex>
        <ManualKeyboardScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 20 }}
          enableAutoScroll={false}
        >
            <InputForm
              label={addRequiredAsterisk("Description de la dépense")}
              placeholder="Description"
              value={form.title}
              input
              inputStyle={{ fontSize: 14, fontFamily: "Montserrat" }}
              marginVertical={10}
              error={errors.title}
              onChange={(text) => {
                setErrors((prev) => ({ ...prev, title: "" }));
                setForm((prev) => ({ ...prev, title: text }));
                setChanged(true); // Indiquer qu'il y a eu un changement
              }}
              inputContainerStyle={{
                borderWidth: 1,
                borderRadius: 7,
                // elevation: 10,
                borderColor: errors.title ? "red" : "rgba(0, 0, 0, 0.1)",
              }}
            />

            <InputForm
              label={addRequiredAsterisk("Montant de la dépense")}
              placeholder="Montant"
              value={form.amount}
              input
              inputStyle={{ fontSize: 14, fontFamily: "Montserrat" }}
              marginVertical={10}
              error={errors.amount}
              keyboardType="numeric"
              onChange={(text) => {
                const numericValue = text.replace(/[^0-9]/g, "");
                setErrors((prev) => ({ ...prev, amount: "" }));
                setForm((prev) => ({ ...prev, amount: numericValue }));
                setChanged(true); // Indiquer qu'il y a eu un changement
              }}
              inputContainerStyle={{
                borderWidth: 1,
                // elevation: 10,
                borderRadius: 7,
                borderColor: errors.amount ? "red" : "rgba(0, 0, 0, 0.1)",
              }}
            />

            <DropdownWrapper zIndex={3}>
              <InputDropdown
                label={addRequiredAsterisk("Type de dépense")}
                placeholder="Sélectionner un type"
                value={form.type}
                items={expenseTypes}
                error={errors.type}
                onChange={(value) => {
                  setErrors((prev) => ({ ...prev, type: "" }));
                  if (value === "autre") {
                    setForm((prev) => ({
                      ...prev,
                      type: "autre",
                      custom_type: "",
                    }));
                  } else {
                    setForm((prev) => ({
                      ...prev,
                      type: value,
                      custom_type: "",
                    }));
                  }
                  setChanged(true); // Indiquer qu'il y a eu un changement
                }}
              />
            </DropdownWrapper>
            {form.type === "autre" && (
              <InputForm
                label="Précisez le type de dépense (optionnel)"
                placeholder="Saisir le type de dépense personnalisé (optionnel)"
                value={form.custom_type}
                input
                inputStyle={{ fontSize: 14, fontFamily: "Montserrat" }}
                error={errors.custom_type}
                onChange={(text) => {
                  setErrors((prev) => ({ ...prev, custom_type: "" }));
                  setForm((prev) => ({ ...prev, custom_type: text }));
                  setChanged(true); // Indiquer qu'il y a eu un changement
                }}
                inputContainerStyle={{
                  borderWidth: 1,
                  borderRadius: 7,
                  // elevation: 10,
                  borderColor: errors.custom_type
                    ? "red"
                    : "rgba(0, 0, 0, 0.1)",
                }}
              />
            )}

            <DropdownWrapper zIndex={2}>
              <InputDropdown
                label={addRequiredAsterisk("Moyen de paiement utilisé")}
                placeholder="Sélectionner un moyen de paiement"
                value={form.paymentMethod}
                items={PAYMENT_METHODS}
                error={errors.paymentMethod}
                onChange={(value) => {
                  setErrors((prev) => ({ ...prev, paymentMethod: "" }));
                  setForm((prev) => ({ ...prev, paymentMethod: value }));
                  setChanged(true); // Indiquer qu'il y a eu un changement
                }}
              />
            </DropdownWrapper>

            <InputForm
              label="Date d'ajout de la dépense"
              date={true}
              inputFormat="YYYY-MM-DD HH:mm:ss"
              inputStyle={{ fontSize: 14, fontFamily: "Montserrat" }}
              format="DD/MM/YYYY HH:mm"
              serverFormat="YYYY-MM-DD HH:mm:ss"
              mode="datetime"
              value={form.date_ajout_personnalise}
              error={errors.date_ajout_personnalise}
              onChange={(date: any) => {
                setErrors((prev) => ({ ...prev, date_ajout_personnalise: "" }));
                
                // Validation et formatage robuste de la date pour iOS/Android
                let formattedDate;
                try {
                  // Essayer de créer un objet Date valide
                  const dateObj = moment(date);
                  
                  // Vérifier que la date est valide
                  if (!dateObj.isValid()) {
                    console.warn("📅 Date invalide reçue:", date);
                    return;
                  }
                  
                  // Formater selon le format ISO attendu par Django
                  formattedDate = dateObj.format("YYYY-MM-DDTHH:mm:ss");
                } catch (error) {
                  console.error("📅 Erreur lors du formatage de la date:", error);
                  return;
                }
                
                setForm((prev) => ({
                  ...prev,
                  date_ajout_personnalise: formattedDate,
                }));
                setChanged(true); // Indiquer qu'il y a eu un changement
              }}
            />

            <DropdownWrapper zIndex={1}>
              <InputImport
                label="Pièce justificative"
                value={form.file}
                error={errors.file}
                onChange={handleFileChange}
              />
            </DropdownWrapper>
        </ManualKeyboardScrollView>
      </FdbView>
    </>
  );
};

export default AddDepense;
