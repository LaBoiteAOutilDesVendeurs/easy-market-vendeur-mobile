import { Button } from "@rneui/themed";
import { router, useLocalSearchParams } from "expo-router";
import moment from "moment";
import * as React from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, ScrollView } from "react-native";
import { HeaderButtons } from "../(products)/detail-product";
import { DropdownWrapper } from "../../../components/DropdownWrapper";
import InputDropdown, {
    PAYMENT_METHODS,
} from "../../../components/InputDropdown";
import InputImport from "../../../components/InputImport";
import StackScreen from "../../../components/StackScreen";
import { FdbView } from "../../../components/Utils";
import { CustomModal } from "../../../shared/CustomModal";
import { InputForm } from "../../../shared/Input";
import { SuccessModal, useBackHandler } from "../../../shared/Modals";
import {
    useExpenseMutations,
    useExpenseStore,
} from "../../../stores/expenseStore";
import { useExpenseTypes } from "../../../utils/hooks";

const UpdateDepense = () => {
  const params = useLocalSearchParams();
  const expense = useExpenseStore((state) =>
    state.expenses.find((e) => e.id === Number(params.id))
  );
  const { updateExpense } = useExpenseMutations();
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

  // Utilitaire pour savoir si une valeur est un type personnalisé
  const isCustomType = (value: string) =>
    expenseTypes.some((t) => t.value === value);

  // Initialisation du formulaire : utiliser effective_type pour pré-remplir correctement
  const [form, setForm] = useState({
    title: expense?.title || "",
    amount: expense?.amount || "",
    type: (() => {
      // Si effective_type existe et n'est pas un type standard, c'est un type personnalisé
      if (expense?.effective_type && expenseTypes.length > 0) {
        const isStandardType = expenseTypes
          .map((t) => t.value)
          .includes(expense.effective_type);
        if (!isStandardType) {
          return "autre"; // Type personnalisé, on met 'autre'
        }
        return expense.effective_type; // Type standard
      }
      return (
        expense?.type || (expenseTypes.length > 0 ? expenseTypes[0].value : "")
      );
    })(),
    paymentMethod: expense?.paymentMethod || PAYMENT_METHODS[0].value,
    file: expense?.file || null,
    date_ajout: expense?.created_at || moment().format("YYYY-MM-DD HH:mm:ss"),
    date_ajout_personnalise:
      expense?.date_ajout_personnalise ||
      expense?.created_at ||
      moment().format("YYYY-MM-DD HH:mm:ss"),
    custom_type: (() => {
      // Si effective_type existe et n'est pas un type standard, utiliser effective_type comme custom_type
      if (expense?.effective_type && expenseTypes.length > 0) {
        const isStandardType = expenseTypes
          .map((t) => t.value)
          .includes(expense.effective_type);
        if (!isStandardType) {
          return expense.effective_type; // Type personnalisé
        }
      }
      return expense?.custom_type || "";
    })(),
  });

  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Valeurs initiales pour détecter les changements
  const initialFormValues = useMemo(() => ({
    title: expense?.title || "",
    amount: expense?.amount || "",
    type: (() => {
      if (expense?.effective_type && expenseTypes.length > 0) {
        const isStandardType = expenseTypes
          .map((t) => t.value)
          .includes(expense.effective_type);
        if (!isStandardType) {
          return "autre";
        }
        return expense.effective_type;
      }
      return (
        expense?.type || (expenseTypes.length > 0 ? expenseTypes[0].value : "")
      );
    })(),
    paymentMethod: expense?.paymentMethod || PAYMENT_METHODS[0].value,
    file: expense?.file || null,
    date_ajout_personnalise:
      expense?.date_ajout_personnalise ||
      expense?.created_at ||
      moment().format("YYYY-MM-DD HH:mm:ss"),
    custom_type: (() => {
      if (expense?.effective_type && expenseTypes.length > 0) {
        const isStandardType = expenseTypes
          .map((t) => t.value)
          .includes(expense.effective_type);
        if (!isStandardType) {
          return expense.effective_type;
        }
      }
      return expense?.custom_type || "";
    })(),
  }), [expense, expenseTypes]);

  // Fonction pour détecter les changements (exclut le fichier de la détection)
  const detectChanges = useCallback((newForm: any) => {
    const changed = Object.keys(initialFormValues).some(key => {
      // Ignorer complètement le fichier dans la détection des changements
      if (key === 'file') return false;
      
      const oldValue = (initialFormValues as any)[key];
      const newValue = newForm[key];
      
      return oldValue !== newValue;
    });
    
    setHasChanges(changed);
    setChanged(changed);
  }, [initialFormValues, setChanged]);

  // Fonction séparée pour détecter les changements de fichier
  const hasFileChanged = useCallback(() => {
    const oldFile = initialFormValues.file;
    const newFile = form.file;
    
    // Debug pour voir la structure des fichiers
    console.log("Comparaison fichiers:", {
      oldFile: oldFile,
      newFile: newFile,
      areEqual: oldFile === newFile
    });
    
    // Si l'ancien fichier est null et le nouveau aussi, pas de changement
    if (!oldFile && !newFile) return false;
    
    // Si l'un est null et l'autre pas, il y a un changement
    if (!oldFile || !newFile) return true;
    
    // Si les deux sont des URLs (chaînes), comparer les URLs
    if (typeof oldFile === 'string' && typeof newFile === 'string') {
      return oldFile !== newFile;
    }
    
    // Si le nouveau fichier a une propriété uri (fichier mobile), c'est un nouveau fichier
    if (newFile && typeof newFile === 'object' && (newFile as any).uri) {
      return true;
    }
    
    // Si l'ancien fichier est une URL et le nouveau est un objet (nouveau fichier)
    if (typeof oldFile === 'string' && newFile && typeof newFile === 'object') {
      return true;
    }
    
    // Utiliser une comparaison simple par référence d'objet
    return oldFile !== newFile;
  }, [initialFormValues.file, form.file]);

  // Mettre à jour le type par défaut quand expenseTypes est chargé
  useEffect(() => {
    if (expenseTypes.length > 0 && !form.type) {
      setForm((prev) => ({ ...prev, type: expenseTypes[0].value }));
    }
  }, [expenseTypes]);

  const validateForm = () => {
    return (
      form.title?.trim() &&
      form.amount &&
      form.type &&
      form.paymentMethod
      // Le champ "Précisez le type de dépense" est maintenant optionnel
      // && (form.type !== "autre" || !!form.custom_type?.trim())
    );
  };

  const handleSubmit = async () => {
    console.log("État du formulaire avant soumission:", {
      type: form.type,
      custom_type: form.custom_type,
      custom_type_length: form.custom_type?.length,
      custom_type_trimmed: form.custom_type?.trim(),
      hasChanges,
    });

    // Vérifier s'il y a des changements avant de soumettre (inclut maintenant les fichiers)
    const totalChanges = hasChanges || hasFileChanged();
    
    if (!totalChanges) {
      Alert.alert(
        "Aucune modification",
        "Aucune modification n'a été détectée."
      );
      return;
    }

    if (!validateForm()) {
      Alert.alert(
        "Erreur",
        "Veuillez remplir correctement tous les champs requis"
      );
      return;
    }

    // Si type personnalisé est précisé, vérifier s'il existe déjà avant de l'ajouter
    if (form.type === "autre" && form.custom_type?.trim()) {
      // Vérifier si le type personnalisé existe déjà dans la liste
      const existingType = expenseTypes.find(
        (t) => t.value === form.custom_type
      );

      if (!existingType) {
        // Le type n'existe pas, l'ajouter
        try {
          const result = await addCustomExpenseType({
            label: form.custom_type,
            value: form.custom_type,
            icon: require("../../../assets/icons/autre.png"),
          });

          if (result && !result.success) {
            Alert.alert("Erreur", "Impossible d'ajouter le type personnalisé");
            return;
          }
        } catch (error) {
          console.error("Erreur lors de l'ajout du type personnalisé:", error);
          Alert.alert("Erreur", "Impossible d'ajouter le type personnalisé");
          return;
        }
      } else {
        console.log("Type personnalisé déjà existant, utilisation directe");
      }
    }

    setLoading(true);
    try {
      // Déterminer le type final à envoyer
      let finalType = form.type;
      let finalCustomType = undefined;

      if (form.type === "autre" && form.custom_type?.trim()) {
        finalType = form.custom_type;
        finalCustomType = form.custom_type;
      }

      // Construire les données du formulaire avec gestion spéciale pour les fichiers
      const formData: any = {
        title: form.title?.trim(),
        amount: form.amount,
        type: finalType,
        paymentMethod: form.paymentMethod,
        date_ajout: form.date_ajout_personnalise,
        date_ajout_personnalise: form.date_ajout_personnalise,
      };

      // Ajouter le custom_type seulement s'il existe et est précisé
      if (finalCustomType && finalCustomType.trim()) {
        formData.custom_type = finalCustomType;
      }

      // Gestion des fichiers - inclure le fichier seulement s'il a changé
      const fileChanged = hasFileChanged();
      
      console.log("Gestion fichier:", {
        fileChanged,
        hasOtherChanges: hasChanges,
        shouldIncludeFile: fileChanged // Inclure le fichier seulement s'il a changé
      });
      
      // Inclure le fichier seulement s'il a changé
      if (fileChanged) {
        formData.file = form.file; // peut être null pour suppression, ou le nouveau fichier
      }
      // Si pas de changement de fichier, ne pas inclure le champ file du tout
      // Le backend conservera le fichier existant

      console.log("Données envoyées:", formData);

      const result = await updateExpense(Number(params.id), formData);
      if (result.success) {
        setShowSuccessModal(true);
        setChanged(false); // Réinitialiser l'état de changement
        setHasChanges(false);
        setTimeout(() => {
          router.back();
        }, 1500);
      } else {
        Alert.alert(
          "Erreur",
          "Une erreur est survenue lors de la modification"
        );
      }
    } catch (error) {
      console.error("Erreur complète:", error);
      Alert.alert(
        "Erreur", 
        "Une erreur est survenue lors de la modification"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Modal de confirmation de sortie */}
      {render()}

      <CustomModal
        visible={showSuccessModal}
        onHide={() => {
          setShowSuccessModal(false);
          setChanged(false); // Réinitialiser l'état de changement
        }}
        type="Félicitation🎉"
        title="Félicitation🎉"
        message={`Dépense ${expense ? "modifié" : "ajouté"} avec succès`}
        autoHide={true}
        autoHideDelay={1000}
      />

      <HeaderButtons
        key={`header-${hasChanges}-${hasFileChanged()}`}
        cancelButtonText="Annuler"
        confirmButtonText="Modifier"
        saveButtonBackground="#20DF7F"
        onPressCancel={() => {
          router.back();
        }}
        onPressConfirm={() => {
          setChanged(false);
          handleSubmit();
        }}
        confirmButtonProps={{ 
          loading: loading, 
          disabled: loading || (!hasChanges && !hasFileChanged()) 
        }}
        leftTitle="Modifier une dépense"
      />

      <FdbView flex>
        <ScrollView showsVerticalScrollIndicator={false}>
          <FdbView flex px={20} py={20}>
            <InputForm
              label="Motif de la dépense"
              placeholder="Motif"
              value={form.title}
              input
              inputStyle={{ fontSize: 14, fontFamily: "Montserrat" }}
              marginVertical={10}
              onChange={(text) => {
                const newForm = { ...form, title: text };
                setForm(newForm);
                detectChanges(newForm);
              }}
              inputContainerStyle={{
                borderWidth: 1,
                borderRadius: 7,
                // elevation: 10,
              }}
              // inputStyle={{ fontFamily: "Montserrat" }}
            />

            <InputForm
              label="Montant de la dépense"
              placeholder="Montant"
              value={form.amount}
              input
              marginVertical={10}
              keyboardType="numeric"
              onChange={(text) => {
                const numericValue = text.replace(/[^0-9]/g, "");
                const newForm = { ...form, amount: numericValue };
                setForm(newForm);
                detectChanges(newForm);
              }}
              inputContainerStyle={{
                borderWidth: 1,
                // elevation: 10,
                borderRadius: 7,
              }}
              inputStyle={{ fontFamily: "Montserrat" }}
            />

            <DropdownWrapper zIndex={3}>
              <InputDropdown
                label="Type de dépense"
                placeholder="Sélectionner un type"
                value={form.type}
                items={expenseTypes}
                onChange={(value) => {
                  let newForm;
                  if (value === "autre") {
                    newForm = {
                      ...form,
                      type: "autre",
                      custom_type: "",
                    };
                  } else {
                    newForm = {
                      ...form,
                      type: value,
                      custom_type: "",
                    };
                  }
                  setForm(newForm);
                  detectChanges(newForm);
                }}
              />
            </DropdownWrapper>
            {form.type === "autre" && (
              <InputForm
                label="Précisez le type de dépense (optionnel)"
                placeholder="Saisir le type de dépense personnalisé (optionnel)"
                value={form.custom_type}
                input
                onChange={(text) => {
                  const newForm = { ...form, custom_type: text };
                  setForm(newForm);
                  detectChanges(newForm);
                }}
                inputContainerStyle={{
                  borderWidth: 1,
                  borderRadius: 7,
                  // elevation: 10,
                }}
                inputStyle={{ fontFamily: "Montserrat" }}
              />
            )}

            <DropdownWrapper zIndex={2}>
              <InputDropdown
                label="Moyen de paiement utilisé"
                placeholder="Sélectionner un moyen de paiement"
                value={form.paymentMethod}
                items={PAYMENT_METHODS}
                onChange={(value) => {
                  const newForm = { ...form, paymentMethod: value };
                  setForm(newForm);
                  detectChanges(newForm);
                }}
              />
            </DropdownWrapper>

            <InputForm
              label="Date d'ajout de la dépense"
              date={true}
              inputFormat="YYYY-MM-DD HH:mm:ss"
              format="DD/MM/YYYY HH:mm"
              serverFormat="YYYY-MM-DD HH:mm:ss"
              mode="datetime"
              value={form.date_ajout_personnalise}
              onChange={(date: any) => {
                const newForm = {
                  ...form,
                  date_ajout_personnalise: moment(date).format(
                    "YYYY-MM-DD HH:mm:ss"
                  ),
                };
                setForm(newForm);
                detectChanges(newForm);
              }}
            />

            <DropdownWrapper zIndex={1}>
              <InputImport
                label="Pièce justificative"
                value={form.file}
                onChange={(file) => {
                  const newForm = { ...form, file };
                  setForm(newForm);
                  detectChanges(newForm);
                }}
              />
            </DropdownWrapper>
          </FdbView>
        </ScrollView>
      </FdbView>
    </>
  );
};

export default UpdateDepense;