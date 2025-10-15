// ANCIEN CODE - BottomSheetModal (commenté car remplacé par Modal standard)
// import { BottomSheetBackdrop, BottomSheetModal } from "@gorhom/bottom-sheet";
import { Button } from "@rneui/themed";
import { router, useLocalSearchParams } from "expo-router";
import moment from "moment";
import * as React from "react";
import { Modal, Platform, ScrollView, Text, View } from "react-native";
import { HeaderButtons } from "../(products)/detail-product";
import {
  InputItemProps,
  renderInputs,
  useFormData,
} from "../../../components/Form";
import StackScreen from "../../../components/StackScreen";
import { FdbView, OutlineButton } from "../../../components/Utils";
import { DIMENSIONS } from "../../../constants/constants";
import { useUser } from "../../../redux/root";
import Avoiding from "../../../shared/Avoiding";
import { CustomModal } from "../../../shared/CustomModal";
import KeyboardAwareScrollView from "../../../shared/KeyboardAwareScrollView";
import ManualKeyboardScrollView from "../../../shared/ManualKeyboardScrollView";
import {
  ConfirmationModal,
  ErrorModal,
  // ANCIEN CODE - SheetContainer (commenté car plus utilisé avec Modal standard)
  // SheetContainer,
  SuccessModal,
} from "../../../shared/Modals";
import { BoldText, NormalText } from "../../../shared/Texts";
import { useThemeColors } from "../../../theme/theme";
import { Promotion, PromotionFormData } from "../../../types";
import { PromotionApi } from "../../../utils/api/promotion.api";
import { useAllPromotions } from "../../../utils/hooks";
import { useToast } from "../../../utils/time";

const AddPromotion = ({ promotion }: { promotion?: Promotion }) => {
  const colors = useThemeColors();
  const {
    data,
    errors,
    inputs,
    isLoading,
    onChange,
    onSubmit,
    onSubmitForm,
    setSuccess,
    success,
    showErrorModal,
    setShowErrorModal,
  } = useAddPromotion(promotion);
  const [deleteCat, {}] = PromotionApi.useDeleteMutation();
  const [confirm, setConfirm] = React.useState(false);
  const [successDelete, setSuccessDelete] = React.useState(false);
  const params = useLocalSearchParams();
  const isUpdate = !!params.slug;

  return (
    <>
      <StackScreen />
      <HeaderButtons
        cancelButtonText={isUpdate ? "Supprimer" : "Retour"}
        confirmButtonText={isUpdate ? "Modifier" : "Enregistrer"}
        onPressCancel={() => {
          if (isUpdate) {
            setConfirm(true);
          } else {
            router.back();
          }
        }}
        onPressConfirm={() => onSubmitForm(onSubmit)}
        confirmButtonProps={{
          disabled: isLoading,
          loading: isLoading,
        }}
        confirmButtonBackground={colors.success}
        leftTitle={
          isUpdate ? "Modifier une promotion" : "Ajouter une promotion"
        }
        // Intervertir les positions : Enregistrer à droite, Retour/Supprimer à gauche
        buttonOrder="reverse"
      />
      {/* ANCIENNE VERSION - Utilise ConfirmationModal */}
      {/* <ConfirmationModal
        visible={confirm}
        onHide={() => setConfirm(false)}
        title="Êtes-vous sûr de vouloir supprimer cette promotion ?"
        onSubmit={async (ok) => {
          setConfirm(false);
          if (ok && promotion) {
            const res = await deleteCat(promotion.slug);
            if ("data" in res) {
              setTimeout(() => {
                setSuccessDelete(true);
              }, 1200);
            }
          }
        }}
      /> */}

      {/* NOUVELLE VERSION - Utilise CustomModal */}
      <CustomModal
        visible={confirm}
        onHide={() => setConfirm(false)}
        type="confirmation"
        title="Confirmation"
        message="Êtes-vous sûr de vouloir supprimer cette promotion ?"
        onConfirm={async () => {
          setConfirm(false);
          // Attendre que le modal de confirmation soit fermé avant de lancer la suppression
          setTimeout(async () => {
            if (promotion) {
              const res = await deleteCat(promotion.slug);
              if ("data" in res) {
                setTimeout(() => {
                  setSuccessDelete(true);
                }, 200);
              }
            }
          }, 300); // Délai pour s'assurer que le modal est fermé
        }}
        confirmText="Confirmer"
        cancelText="Annuler"
      />

      {/* <SuccessModal
        onHide={() => {
          setSuccessDelete(false);
          router.back();
        }}
        visible={successDelete}
        title={`Promotion supprimée avec succès`}
      /> */}

      <CustomModal
        visible={successDelete}
        onHide={() => {
          setSuccessDelete(false);
          router.back();
        }}
        type="Félicitation🎉"
        title="Félicitation🎉"
        message="Promotion supprimée avec succès"
        autoHide={true}
        autoHideDelay={1000}
      />

      {/* <SuccessModal
        onHide={() => {
          setSuccess(false);
          router.back();
        }}
        visible={success}
        title={`promotion ${promotion ? "modifiée" : "ajoutée"} avec succès`}
      /> */}
      <CustomModal
        visible={success}
        onHide={() => {
          setSuccess(false);
          router.back();
        }}
        type="Félicitation🎉"
        title="Félicitation🎉"
        message={`Promotion ${promotion ? "modifiée" : "ajoutée"} avec succès`}
        autoHide={true}
      />
      {/* <ErrorModal
        visible={showErrorModal}
        onHide={() => setShowErrorModal(false)}
        title="Une promo du même nom existe déjà et elle est active."
      /> */}
      <CustomModal
        visible={showErrorModal}
        onHide={() => setShowErrorModal(false)}
        type="error"
        title="Attention!"
        message="Une promo du même nom existe déjà et elle est active."
      />

      <Avoiding behavior="height">
        <FdbView flex bg={colors.background}>
          <ManualKeyboardScrollView
            contentContainerStyle={{ padding: 15, paddingBottom: 30 }}
            enableAutoScroll={false}
          >
            {renderInputs(
              inputs.map((i) => ({
                onChange: (v: any) => onChange(i.name, v),
                value: data[i.name] as string,
                error: errors[i.name] as string,
                ...i,
              }))
            )}
          </ManualKeyboardScrollView>
        </FdbView>
      </Avoiding>
    </>
  );
};

export default AddPromotion;

export function useAddPromotion(
  promotion?: Promotion,
  onAdd?: (id: number) => void
) {
  const user = useUser();
  const toast = useToast();
  const [exec, { isLoading }] = PromotionApi.useMajMutation();
  const { data: promotions } = useAllPromotions();
  const [success, setSuccess] = React.useState(false);
  const [showErrorModal, setShowErrorModal] = React.useState(false);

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

  // Fonction pour valider et nettoyer le taux de réduction
  const validateTaux = (value: string) => {
    // Supprimer tous les caractères non numériques sauf le point décimal
    const numericValue = value.replace(/[^0-9.]/g, '');
    
    // S'assurer qu'il n'y a qu'un seul point décimal
    const parts = numericValue.split('.');
    if (parts.length > 2) {
      return parts[0] + '.' + parts.slice(1).join('');
    }
    
    return numericValue;
  };

  // Fonction pour gérer le changement du taux de réduction
  const handleTauxChange = (value: any) => {
    const stringValue = typeof value === 'string' ? value : value?.nativeEvent?.text || '';
    const validatedValue = validateTaux(stringValue);
    onChange("taux", validatedValue);
    
    // Afficher un message d'erreur si l'utilisateur essaie de saisir des caractères non numériques
    if (stringValue !== validatedValue) {
      setErrors({
        ...errors,
        taux: "Ce champ ne doit contenir que des nombres"
      });
    } else {
      // Effacer l'erreur si la valeur est valide
      const newErrors = { ...errors };
      delete newErrors.taux;
      setErrors(newErrors);
    }
  };

  const { data, onChange, errors, onSubmitForm, setErrors } =
    useFormData<PromotionFormData>(
      {
        titre: promotion?.titre || "",
        date_debut: promotion?.date_debut || "",
        date_fin: promotion?.date_fin || "",
        taux: promotion?.taux || "",
        vendeur: user?.id,
      },
      (Yup) => ({
        titre: Yup.string().required().label("Promotion"),
        date_debut: Yup.string().required().label("Date début"),
        date_fin: Yup.string().required().label("Date fin"),
        taux: Yup.number().required().min(0).max(100).label("Taux de réduction"),
      })
    );

  const onSubmit = React.useCallback(
    async (data: PromotionFormData) => {
      const dd = moment(data.date_debut);
      const df = moment(data.date_fin);
      if (dd > df) {
        setErrors({
          date_debut:
            "La date de début ne doit pas être supérieure à la date de fin",
        });
        return;
      }

      // Vérifier si une promotion similaire existe déjà
      const promotionExists = promotions?.some(
        (p: Promotion) =>
          p.titre.toLowerCase() === data.titre?.toLowerCase() &&
          p.is_active &&
          p.id !== promotion?.id
      );

      // console.log("Vérification promotion existante:", {
      //   titre: data.titre,
      //   date_debut: data.date_debut,
      //   date_fin: data.date_fin,
      //   taux: data.taux,
      //   tauxType: typeof data.taux,
      //   promotionExists,
      //   promotionsCount: promotions?.length,
      //   promotions: promotions?.map((p) => ({
      //     id: p.id,
      //     titre: p.titre,
      //     taux: p.taux,
      //     tauxType: typeof p.taux,
      //     is_active: p.is_active,
      //     date_debut: p.date_debut,
      //     date_fin: p.date_fin,
      //   })),
      // });

      if (promotionExists) {
        console.log("Promotion existante détectée, affichage du modal");
        setShowErrorModal(true);
        return;
      }

      const res = await exec({ slug: promotion?.slug, data: data });
      if ("data" in res) {
        setSuccess(true);
        if (onAdd && res.data?.id) onAdd(res.data.id);
      } else {
        const { error } = res as any;
        console.log("error", error);
        if (error?.data?.message) {
          toast(error.data.message, true);
        } else {
          if (error.status === 500 || error.originalStatus) {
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
                toast(`${k}: ${error}`, true);
              }
            }
          }
          setErrors(errors);
        }
      }
    },
    [data, promotions, promotion]
  );
  const inputs: InputItemProps<PromotionFormData>[] = [
    {
      name: "titre",
      placeholder: "Titre",
      label: addRequiredAsterisk("Titre"),
      input: true,
      inputContainerStyle: {
        borderWidth: 0,
        borderRadius: 5,
      },
      inputStyle: { fontFamily: "Montserrat" },
    },
    {
      name: "taux",
      placeholder: "Taux de reduction",
      label: addRequiredAsterisk("Taux de reduction"),
      input: true,
      keyboardType: "numeric",
      onChange: handleTauxChange,
      inputContainerStyle: {
        borderWidth: 0,
        borderRadius: 5,
      },
      inputStyle: { fontFamily: "Montserrat" },
    },
    {
      name: "date_debut",
      placeholder: "Date début",
      label: addRequiredAsterisk("Date début"),
      date: true,
      minimumDate: moment().toDate(),
      placeholderTextColor: "black",
      inputContainerStyle: {
        borderWidth: 0,
        borderRadius: 5,
      },
    },
    {
      name: "date_fin",
      placeholder: "Date fin",
      label: addRequiredAsterisk("Date fin"),
      date: true,
      placeholderTextColor: "black",
      inputContainerStyle: {
        borderWidth: 0,
        borderRadius: 5,
      },
    },
  ];

  return {
    inputs,
    onSubmit,
    isLoading,
    onChange,
    errors,
    setErrors,
    onSubmitForm,
    success,
    setSuccess,
    data,
    showErrorModal,
    setShowErrorModal,
  };
}

// ANCIEN CODE - snapPoint (commenté car plus utilisé avec Modal standard)
// const snapPoint = DIMENSIONS.height * (Platform.OS === "web" ? 0.75 : 0.75);

export function useAddPromotionModal(onAdd: (id: number) => void) {
  // NOUVELLE VERSION - Utilise Modal standard centré (comme les règlements)
  // ANCIENNE VERSION - Utilisait BottomSheetModal qui causait des problèmes sur le web

  // ANCIEN CODE - BottomSheetModal state (commenté)
  // const sheetRef = React.useRef<BottomSheetModal>(null);
  // const [keyboardShow] = useKeyboard();
  // const snapPoints = React.useMemo(() => [150, snapPoint], []);
  // const snapPoints2 = React.useMemo(() => [150, snapPoint + 250], []);

  // NOUVELLE VERSION - Modal standard state
  const [isVisible, setIsVisible] = React.useState(false);

  // ANCIEN CODE - BottomSheetModal handlers (commenté)
  // const handleClose = React.useCallback(() => {
  //   if (sheetRef.current) {
  //     sheetRef.current.close();
  //   }
  // }, [sheetRef.current]);
  // const handleShow = React.useCallback(() => {
  //   if (sheetRef.current) {
  //     sheetRef.current.present();
  //   }
  // }, [sheetRef.current]);

  // NOUVELLE VERSION - Modal standard handlers
  const handleClose = React.useCallback(() => {
    setIsVisible(false);
  }, []);

  const handleShow = React.useCallback(() => {
    setIsVisible(true);
  }, []);

  const {
    errors,
    inputs,
    isLoading,
    onChange,
    onSubmit,
    setErrors,
    onSubmitForm,
    setSuccess,
    success,
    data,
    showErrorModal,
    setShowErrorModal,
  } = useAddPromotion(undefined, (id) => {
    handleClose();
    onAdd(id);
  });

  // ANCIEN CODE - renderBackdrop (commenté car plus utilisé avec Modal standard)
  // const renderBackdrop = React.useCallback(
  //   (props: any) => (
  //     <BottomSheetBackdrop
  //       {...props}
  //       appearsOnIndex={1}
  //       disappearsOnIndex={0}
  //     />
  //   ),
  //   []
  // );

  const renderModal = () => {
    // ANCIEN CODE - BottomSheetModal (commenté)
    // const shown = keyboardShow && Platform.OS === "ios";
    // return (
    //   <>
    //     <ErrorModal
    //       visible={showErrorModal}
    //       onHide={() => setShowErrorModal(false)}
    //       title="Une promo du même nom existe déjà et elle est active."
    //     />
    //     <BottomSheetModal
    //       ref={sheetRef}
    //       index={1}
    //       snapPoints={shown ? snapPoints2 : snapPoints}
    //       backdropComponent={renderBackdrop}
    //       containerStyle={{ zIndex: 2000 }}
    //       enablePanDownToClose
    //     >
    //       <SheetContainer>
    //         <FdbView px={40} py={20} pb={shown ? 350 : 0}>
    //           <BoldText mb={15} ta="center" fz={28}>
    //             Ajouter une promotion
    //           </BoldText>
    //           <FdbView>
    //             {renderInputs(
    //               inputs.map((i) => ({
    //                 onChange: (v: any) => {
    //                   onChange(i.name, v);
    //                 },
    //                 value: data[i.name] as string,
    //                 error: errors[i.name] as string,
    //                 ...i,
    //               }))
    //             )}
    //             <Button
    //               loading={isLoading}
    //               disabled={isLoading}
    //               buttonStyle={{ marginTop: 10 }}
    //               onPress={() => onSubmitForm(onSubmit)}
    //               title="Enregistrer"
    //             />
    //             {Platform.OS === "web" && (
    //               <OutlineButton
    //                 buttonStyle={{ marginTop: 10 }}
    //                 onPress={() => handleClose()}
    //                 title="Annuler"
    //               />
    //             )}
    //           </FdbView>
    //         </FdbView>
    //       </SheetContainer>
    //     </BottomSheetModal>
    //   </>
    // );

    // NOUVELLE VERSION - Modal standard centré au milieu de l'écran (comme les règlements)
    return (
      <>
        <CustomModal
          visible={showErrorModal}
          onHide={() => setShowErrorModal(false)}
          type="error"
          title="Attention!"
          message="Une promo du même nom existe déjà et elle est active."
        />
        <Modal
          visible={isVisible}
          transparent
          animationType="fade"
          onRequestClose={handleClose}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: "rgba(0, 0, 0, 0.5)",
              justifyContent: "center",
              alignItems: "center",
              padding: 20,
            }}
          >
            <View
              style={{
                backgroundColor: "white",
                borderRadius: 20,
                padding: 20,
                width: "90%",
                maxWidth: 500,
                maxHeight: "80%",
              }}
            >
              <ScrollView showsVerticalScrollIndicator={false}>
                <BoldText mb={15} ta="center" fz={28}>
                  Ajouter une promotion
                </BoldText>
                <View>
                  {renderInputs(
                    inputs.map((i) => ({
                      onChange: (v: any) => {
                        onChange(i.name, v);
                      },
                      value: data[i.name] as string,
                      error: errors[i.name] as string,
                      inputContainerStyle: {
                        borderWidth: 0,
                        borderRadius: 5,
                      },
                      ...i,
                    }))
                  )}
                  <Button
                    loading={isLoading}
                    disabled={isLoading}
                    buttonStyle={{ marginTop: 10 }}
                    onPress={() => onSubmitForm(onSubmit)}
                    title="Enregistrer"
                  />
                  <View style={{ marginVertical: 10 }} />
                  <OutlineButton
                    buttonStyle={{ marginTop: 10 }}
                    onPress={() => handleClose()}
                    title="Annuler"
                  />
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      </>
    );
  };
  return {
    renderModal,
    handleShow,
  };
}
