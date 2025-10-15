// ANCIEN CODE - BottomSheetModal (commenté car remplacé par Modal standard)
// import { BottomSheetBackdrop, BottomSheetModal } from "@gorhom/bottom-sheet";
import { Button, Image } from "@rneui/themed";
import { router } from "expo-router";
import * as React from "react";
import { Modal, Platform, ScrollView, Text, View } from "react-native";
import { useAddPromotionModal } from "../(modules)/add-promotion";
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
  ErrorModal,
  // ANCIEN CODE - SheetContainer (commenté car plus utilisé avec Modal standard)
  // SheetContainer,
  SuccessModal,
  useBackHandler,
} from "../../../shared/Modals";
import { PickerItem } from "../../../shared/Picker";
import { BoldText, NormalText } from "../../../shared/Texts";
import { AppColors, useThemeColors } from "../../../theme/theme";
import { Category, CategoryFormData } from "../../../types";
import { CategoryApi } from "../../../utils/api/category.api";
import { getFile, getImageOrNull } from "../../../utils/api/common.api";
import {
  getPromotionId,
  useAllCategories,
  useAllPromotions,
} from "../../../utils/hooks";
import { useToast } from "../../../utils/time";

const AddCategory = ({ category }: { category?: Category }) => {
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
    renderModal2,
    showErrorModal,
    setShowErrorModal,
  } = useAddCat(category);
  const colors = useThemeColors();
  const { render, setChanged } = useBackHandler((ok) => {
    if (ok) {
      onSubmitForm(onSubmit);
    } else {
      setChanged(false);
      router.back();
    }
  });

  return (
    <>
      {render()}
      {renderModal2()}
      <StackScreen />
      {/* <SuccessModal
        onHide={() => {
          setSuccess(false);
          router.back();
        }}
        visible={success}
        title={`Catégorie ${category ? "modifiée" : "ajoutée"} avec succès`}
      /> */}
      <CustomModal
        visible={success}
        onHide={() => {
          setSuccess(false);
          router.back();
        }}
        type="Félicitation🎉"
        title="Félicitation🎉"
        message={`Catégorie ${category ? "modifiée" : "ajoutée"} avec succès`}
        autoHide={true}
        autoHideDelay={1000}
      />

      {/* <ErrorModal
        visible={showErrorModal}
        onHide={() => setShowErrorModal(false)}
        title="Cette catégorie existe déjà"
      /> */}
      <CustomModal
        visible={showErrorModal}
        onHide={() => setShowErrorModal(false)}
        type="error"
        title="Attention!"
        message="Cette catégorie existe déjà"
      />
      <HeaderButtons
        cancelButtonText="Annuler"
        confirmButtonText="Enregistrer"
        confirmButtonBackground={colors.success}
        onPressCancel={() => {
          router.back();
        }}
        onPressConfirm={() => {
          setChanged(false);
          onSubmitForm(onSubmit);
        }}
        confirmButtonProps={{ loading: isLoading, disabled: isLoading }}
        leftTitle={`${category ? "Modifier" : "Ajouter"} une catégorie`}
        // Intervertir les positions : Enregistrer à droite, Annuler à gauche
        buttonOrder="reverse"
      />
      <Avoiding behavior="height">
        <FdbView flex bg="#F5F5F5">
          <ManualKeyboardScrollView
            contentContainerStyle={{ padding: 15, paddingBottom: 30 }}
            enableAutoScroll={false}
          >
            {renderInputs(
              inputs.map((i) => ({
                onChange: (v: any) => {
                  onChange(i.name, v);
                  setChanged(true);
                },
                value: data[i.name] as string,
                error: errors[i.name] as string,
                ...i,
              }))
            )}
            {!!data.images && <DisplayImage img={data.images} />}
          </ManualKeyboardScrollView>
        </FdbView>
      </Avoiding>
    </>
  );
};

export function DisplayImage({ img }: { img: string }) {
  const SIZE = DIMENSIONS.width - 20;

  return (
    <FdbView style={{ borderRadius: 10, overflow: "hidden" }}>
      <Image
        source={{ uri: img }}
        style={{ width: SIZE, height: SIZE * 0.7 }}
        resizeMode="cover"
      />
    </FdbView>
  );
}

export default AddCategory;

export function useAddCat(category?: Category, onAdd?: (id: number) => void) {
  const user = useUser();
  const toast = useToast();
  const [exec, { isLoading }] = CategoryApi.useMajMutation();
  const { data: promotions } = useAllPromotions(true);
  const { data: categories } = useAllCategories();
  const [success, setSuccess] = React.useState(false);
  const [showErrorModal, setShowErrorModal] = React.useState(false);

  const sortedCategories = React.useMemo<PickerItem[]>(() => {
    return [
      {
        label: "Ajouter une catégorie",
        value: "add_category",
        icon: {
          name: "plus-square",
          type: "antdesign",
          color: AppColors.primary || "#000", // Définir une valeur par défaut
          size: 24,
        },
        noCheckbox: true,
      },
      ...(categories || [])
        .filter((c: Category) => !c.is_archived)
        .map((c: Category) => ({ label: c.nom, value: String(c.id) }))
        .sort((a: PickerItem, b: PickerItem) => a.label.localeCompare(b.label)),
    ];
  }, [categories]);

  const { data, onChange, errors, onSubmitForm, setErrors } =
    useFormData<CategoryFormData>(
      {
        nom: category?.nom || "",
        description: category?.description || "",
        promotion: getPromotionId(category) || "",
        images: getImageOrNull(category?.images) || "",
        vendeur: user?.id,
      },
      (Yup) => ({
        nom: Yup.string().required().label("Nom produit"),
      })
    );

  const { handleShow: handleShow2, renderModal: renderModal2 } =
    useAddPromotionModal((id) => {
      onChange({
        promotion: id,
      });
    });

  const onSubmit = React.useCallback(
    async ({ promotion, ...data }: CategoryFormData) => {
      // Vérifier si le nom de la catégorie existe déjà
      const categoryExists = categories?.some(
        (c: Category) =>
          c.nom.toLowerCase() === data.nom?.toLowerCase() &&
          c.id !== category?.id &&
          !c.is_archived
      );

      if (categoryExists) {
        setShowErrorModal(true);
        return;
      }

      const nf = new FormData();
      if (promotion) {
        nf.append("promotion", promotion as any);
      }
      for (let [k, v] of Object.entries({ ...data })) {
        if (k !== "images") {
          nf.append(k, v as string);
        } else {
          if (v && !(v as string).includes("http")) {
            nf.append(k, (await getFile(v as string)) as any);
          }
        }
      }
      const res = await exec({ slug: category?.slug, data: nf });
      if (!promotion && category?.slug) {
        await exec({ data: { promotion: null }, slug: category?.slug });
      }
      if ("data" in res) {
        setSuccess(true);
        if (onAdd && res.data?.id) {
          onAdd(res.data.id);
        }
      } else {
        const { error, originalStatus } = res as any;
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
                toast(`${k}: ${error}`, true);
              }
            }
          }
          setErrors(errors);
        }
      }
    },
    [data, categories, category]
  );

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

  const inputs: InputItemProps<CategoryFormData>[] = [
    {
      name: "nom",
      placeholder: "Nom catégorie",
      label: addRequiredAsterisk("Nom catégorie"),
      input: true,
      inputContainerStyle: {
        borderWidth: 0,
        borderRadius: 5,
      },
    },
    {
      name: "promotion",
      placeholder:
        promotions.length === 0
          ? "Ajouter une promotion"
          : "Choisir une promotion (optionnel)",
      label: "Promotion",
      items: [
        {
          label: "Ajouter une promotion",
          value: "add_promotion",
          icon: {
            name: "plus-square",
            type: "antdesign",
            color: AppColors.primary || "#000",
            size: 24,
          },
          noCheckbox: true,
        },
        ...promotions.map((p) => ({ label: p.titre, value: String(p.id) })),
      ],
      onChange: (value) => {
        if (value === "add_promotion") {
          handleShow2();
          return;
        }
        onChange("promotion", value);
      },
      rightIconInside: false,
      inputContainerStyle: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        borderWidth: 0,
        width: "100%",
      },
    },
    {
      name: "description",
      placeholder: "Description",
      label: "Description",
      multiline: true,
      input: true,
      inputContainerStyle: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        borderWidth: 0,
        borderRadius: 5,
      },
    },
    {
      name: "images",
      placeholder: "Ajouter une image",
      label: "Image",
      image: true,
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
    renderModal2,
    showErrorModal,
    setShowErrorModal,
  };
}

// ANCIEN CODE - snapPoint (commenté car plus utilisé avec Modal standard)
// const snapPoint = DIMENSIONS.height * (Platform.OS === "web" ? 0.75 : 0.75);

export function useAddCatModal(
  onAdd: (id: number) => void,
  onCancel?: () => void,
  onShow?: () => void // NOUVEAU - Callback pour masquer le modal parent
) {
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
    // NOUVEAU - Masquer le modal parent si le callback est fourni
    if (onShow) {
      onShow();
    }
    // Délai pour iOS pour s'assurer que le modal parent est fermé
    setTimeout(() => {
      setIsVisible(true);
    }, Platform.OS === 'ios' ? 200 : 50);
  }, [onShow]);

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
    renderModal2,
    showErrorModal,
    setShowErrorModal,
  } = useAddCat(undefined, (id) => {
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

  const renderModal = React.useCallback(() => {
    
    // ANCIEN CODE - BottomSheetModal (commenté)
    // const shown = keyboardShow && Platform.OS === "ios";
    // return (
    //   <>
    //     <ErrorModal
    //       visible={showErrorModal}
    //       onHide={() => setShowErrorModal(false)}
    //       title="Cette catégorie existe déjà"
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
    //         {renderModal2()}
    //         <FdbView px={40} py={20} pb={shown ? 350 : 0}>
    //           <BoldText mb={15} ta="center" fz={28}>
    //             Ajouter une catégorie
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
    //             {!!data.images && <DisplayImage img={data.images} />}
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

    // NOUVELLE VERSION - Modal standard centré au milieu de l'écran
    return (
      <>
        {renderModal2()}
        <CustomModal
          visible={showErrorModal}
          onHide={() => setShowErrorModal(false)}
          type="error"
          title="Attention!"
          message="Cette catégorie existe déjà"
        />
        <Modal
          visible={isVisible}
          transparent
          animationType={Platform.OS === 'ios' ? 'slide' : 'fade'}
          onRequestClose={handleClose}
          statusBarTranslucent={true}
          hardwareAccelerated={true}
          presentationStyle={Platform.OS === 'ios' ? 'overFullScreen' : undefined}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: "rgba(0, 0, 0, 0.8)",
              justifyContent: "center",
              alignItems: "center",
              padding: 20,
              ...(Platform.OS === 'ios' && { zIndex: 9999 }),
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
                  Ajouter une catégorie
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
                  {!!data.images && <DisplayImage img={data.images} />}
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
                    onPress={() => {
                      handleClose();
                      // NOUVEAU - Rouvrir le modal d'importation après annulation
                      if (onCancel) {
                        onCancel();
                      }
                    }}
                    title="Annuler"
                  />
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      </>
    );
  }, [
    isVisible,
    showErrorModal,
    setShowErrorModal,
    renderModal2,
    inputs,
    data,
    errors,
    isLoading,
    onChange,
    onSubmitForm,
    onSubmit,
    handleClose,
    onCancel,
  ]);

  return {
    renderModal,
    handleShow,
  };
}
