// ANCIEN CODE - BottomSheetModal (commenté car remplacé par Modal standard)
// import { BottomSheetBackdrop, BottomSheetModal } from "@gorhom/bottom-sheet";
import { Button } from "@rneui/themed";
import { router, useLocalSearchParams } from "expo-router";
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
import Avoiding from "../../../shared/Avoiding";
import {
  // ANCIEN CODE - SheetContainer (commenté car plus utilisé avec Modal standard)
  // SheetContainer,
  SuccessModal,
  useBackHandler,
} from "../../../shared/Modals";
// import { PickerItem } from "../../../shared/Picker";
import { CustomModal } from "../../../shared/CustomModal";
import { BoldText, NormalText } from "../../../shared/Texts";
import { AppColors, useThemeColors } from "../../../theme/theme";
import {
  // Category,
  SubCategory,
  SubCategoryFormData,
} from "../../../types";
import { CategoryApi } from "../../../utils/api/category.api";
import { getFile, getImageOrNull } from "../../../utils/api/common.api";
import {
  getId,
  getPromotionId,
  useAllCategories,
  useAllPromotions,
  useLazySubCategoriesByCategory,
} from "../../../utils/hooks";
import { useToast } from "../../../utils/time";
import { DisplayImage } from "./add-category";

const AddSubCategory = ({ category }: { category?: SubCategory }) => {
  const {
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
  } = useAddSubCat(category);

  const colors = useThemeColors();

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
      {render()}
      {renderModal2()}
      <StackScreen />
      {/* <SuccessModal
        onHide={() => {
          setSuccess(false);
          router.back();
        }}
        visible={success}
        title={`Sous catégorie ${
          category ? "modifiée" : "ajoutée"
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
        message="Sous catgories ajoutée avec succès"
        autoHide={true}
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
        leftTitle={`${category ? "Modifier" : "Ajouter"} une sous catégorie`}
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
            {!!data.images && <DisplayImage img={data.images} />}
          </ScrollView>
        </FdbView>
      </Avoiding>
    </>
  );
};

export default AddSubCategory;

export function useAddSubCat(
  category?: SubCategory,
  onAdd?: (id: number, catId: number) => void,
  initCategory?: string
) {
  const { data: categories } = useAllCategories();
  const { category: initCat } = useLocalSearchParams<{ category: string }>();
  const toast = useToast();
  const { data: promotions } = useAllPromotions(true);
  const [exec, { isLoading }] = CategoryApi.useMajSubCategoryMutation();
  const [success, setSuccess] = React.useState(false);
  const [catSlug, setCatSlug] = React.useState("");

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
    useFormData<SubCategoryFormData>(
      {
        nom: category?.nom || "",
        categorie: getId(category?.categorie) || initCat || "",
        promotion: getPromotionId(category) || "",
        images: getImageOrNull(category?.images) || "",
      },
      (Yup) => ({
        nom: Yup.string().required().label("Nom"),
        categorie: Yup.string().required().label("Catégorie"),
      })
    );

  const { data: subCats = [], loading: loadingSubCats } =
    useLazySubCategoriesByCategory(catSlug);

  React.useEffect(() => {
    if (data.categorie) {
      const finded = categories.find((d) => d.id == data.categorie);
      if (finded) {
        setCatSlug(finded.slug);
      } else {
        setCatSlug("");
      }
    } else {
      setCatSlug("");
    }
  }, [categories, data.categorie]);

  const { handleShow: handleShow2, renderModal: renderModal2 } =
    useAddPromotionModal((id) => {
      onChange({
        promotion: id,
      });
    });

  React.useEffect(() => {
    if (initCategory) {
      onChange("categorie", initCategory);
    }
  }, [initCategory]);

  const onSubmit = async ({ promotion, ...data }: SubCategoryFormData) => {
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
      if (onAdd) {
        // @ts-ignore
        onAdd(res.data.id, getId(res.data.categorie));
      }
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
              toast(`${k}: ${error}`, true);
            }
          }
          setErrors(errors);
        }
      }
    }
  };

  const inputs: InputItemProps<SubCategoryFormData>[] = [
    {
      name: "nom",
      placeholder: "Nom",
      label: addRequiredAsterisk("Nom"),
      input: true,
      inputContainerStyle: {
        borderWidth: 0,
        borderRadius: 5,
      },
    },
    {
      name: "categorie",
      placeholder: "Catégorie",
      label: addRequiredAsterisk("Catégorie"),
      all: false,
      items: categories
        .filter((c) => !c.is_archived)
        .map((c) => ({ label: c.nom, value: String(c.id) })),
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
      inputContainerStyle: {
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
  };
}

// ANCIEN CODE - snapPoint (commenté car plus utilisé avec Modal standard)
// const snapPoint = DIMENSIONS.height * (Platform.OS === "web" ? 0.75 : 0.75);

export function useAddSubCatModal(
  onAdd: (id: number, catId: number) => void,
  category?: string,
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
  } = useAddSubCat(
    undefined,
    (id, catId) => {
      handleClose();
      onAdd(id, catId);
    },
    category
  );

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
    //   <BottomSheetModal
    //     ref={sheetRef}
    //     index={1}
    //     snapPoints={shown ? snapPoints2 : snapPoints}
    //     backdropComponent={renderBackdrop}
    //     containerStyle={{ zIndex: 2000 }}
    //     enablePanDownToClose
    //   >
    //     <SheetContainer>
    //       {renderModal2()}
    //       <FdbView px={40} py={20} pb={shown ? 350 : 0}>
    //         <BoldText mb={15} ta="center" fz={28}>
    //           Ajouter une sous catégorie
    //         </BoldText>
    //         <FdbView>
    //           {renderInputs(
    //             inputs.map((i) => ({
    //               onChange: (v: any) => {
    //                 onChange(i.name, v);
    //               },
    //               value: data[i.name] as string,
    //               error: errors[i.name] as string,
    //               ...i,
    //             }))
    //           )}
    //           {!!data.images && <DisplayImage img={data.images} />}
    //           <Button
    //             loading={isLoading}
    //             disabled={isLoading}
    //             buttonStyle={{ marginTop: 10 }}
    //             onPress={() => onSubmitForm(onSubmit)}
    //             containerStyle={
    //               {
    //                 // backgroundColor: AppColors.success,
    //               }
    //             }
    //             title="Enregistrer"
    //           />
    //           {Platform.OS === "web" && (
    //             <OutlineButton
    //               buttonStyle={{ marginTop: 10 }}
    //               onPress={() => handleClose()}
    //               title="Annuler"
    //             />
    //           )}
    //         </FdbView>
    //       </FdbView>
    //     </SheetContainer>
    //   </BottomSheetModal>
    // );

    // NOUVELLE VERSION - Modal standard centré au milieu de l'écran (comme les règlements)
    return (
      <>
        {renderModal2()}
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
                  Ajouter une sous catégorie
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
                    containerStyle={
                      {
                        // backgroundColor: AppColors.success,
                      }
                    }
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
