import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import { Button, Image, useTheme } from "@rneui/themed";
import { router, useNavigation } from "expo-router";
import moment from "moment";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Keyboard,
  Linking,
  Modal,
  Platform,
  ScrollView,
  ScrollViewProps,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  InputItemProps,
  renderInputs,
  useFormData,
  useKeyboard,
} from "../components/Form";
import { DIMENSIONS } from "../constants/constants";
import {
  Invoice,
  PaymentType,
  Product,
  Reglement,
  ReglementFormData,
  Variation,
} from "../types";
import { OrderApi } from "../utils/api/order.api";
import { useFormatAmount } from "../utils/formatter";
import { PAYMENT_METHODS } from "../utils/hooks";
import { useToast } from "../utils/time";
import { CustomModal } from "./CustomModal";
import { TouchableComponent } from "./Input";
import MyIcon from "./MyIcon";
import { PickerModal } from "./Picker";
import { BoldText, NormalText } from "./Texts";
// import { useAppDispatch } from '../redux/store';
const CW = DIMENSIONS.width * 0.2;
type ConfirmationModalProps = {
  visible: boolean;
  onHide: () => any;
  title: string;
  description?: string;
  onSubmit: (ok: boolean) => any;
  confirmText?: string;
  cancelText?: string;
};
export function ConfirmationModal({
  visible,
  onHide,
  title,
  description,
  onSubmit,
  confirmText = "Confirmer",
  cancelText = "Annuler",
}: ConfirmationModalProps) {
  const { onShow, renderModal } = useModal(
    (ok) => {
      setTimeout(() => {
        onSubmit(ok);
      }, 250);
    },
    () => {
      onHide();
    }
  );
  useEffect(() => {
    if (visible) {
      onShow();
    }
  }, [visible]);
  return <>{renderModal(title, description ?? "", confirmText, cancelText)}</>;
}

export function SuccessModal({
  visible,
  onHide,
  title,
}: {
  visible: boolean;
  onHide: () => any;
  title?: string;
}) {
  const { onShow, renderModal } = useModal(
    (ok) => {
      setTimeout(() => {
        onHide();
      }, 250);
    },
    () => {
      onHide();
    }
  );
  useEffect(() => {
    if (visible) {
      onShow();
    }
  }, [visible]);
  return <>{renderModal("Succès", `${title}`, "OK")}</>;
}

export function ErrorModal({
  visible,
  onHide,
  title,
}: {
  visible: boolean;
  onHide: () => any;
  title?: string;
}) {
  const { onShow, renderModal } = useModal(
    (ok) => {
      setTimeout(() => {
        onHide();
      }, 250);
    },
    () => {
      onHide();
    }
  );
  useEffect(() => {
    if (visible) {
      onShow();
    }
  }, [visible]);
  return (
    <>{renderModal("Attention!", `${title}`, "OK")}</>
  );
}

export function useModal(
  onClose: (ok: boolean) => void,
  onDismiss?: () => void
) {
  const sheetRef = useRef<BottomSheetModal>(null);
  const snapPoints = useMemo(() => [150, 350], []);

  const handleClose = useCallback(
    (ok: boolean) => {
      if (sheetRef.current) {
        sheetRef.current.close();
        onClose(ok);
      }
    },
    [sheetRef.current, onClose]
  );

  const handleShow = useCallback(() => {
    if (sheetRef.current) {
      sheetRef.current.present();
    }
  }, [sheetRef.current]);

  const onShow = useCallback(() => {
    handleShow();
    try {
      Keyboard.dismiss();
    } catch (ex) {}
  }, []);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={0}
        appearsOnIndex={1}
      />
    ),
    []
  );
  const renderModal = (
    title: string,
    subTitle: string,
    confirmText: string,
    cancelText?: string,
    thirdTitle?: string
  ) => {
    return (
      <BottomSheetModal
        ref={sheetRef}
        index={1}
        snapPoints={snapPoints}
        backdropComponent={renderBackdrop}
        onDismiss={() => {
          onDismiss?.();
        }}
        enableDismissOnClose={false}
        containerStyle={{ zIndex: 9999 }}
      >
        <SheetContainer
          contentContainerStyle={{
            paddingHorizontal: 40,
            paddingVertical: 20,
            minHeight: snapPoints[1],
          }}
        >
          <View style={{ flex: 1, paddingBottom: 10 }}>
            <BoldText mb={thirdTitle ? 10 : 25} ta="center" fz={28}>
              {title}
            </BoldText>
            {!!subTitle && (
              <NormalText fz={18} my={7.5} ta="center">
                {subTitle}
              </NormalText>
            )}
            {!!thirdTitle && (
              <BoldText ta="center" fz={24}>
                {thirdTitle}
              </BoldText>
            )}
            <View style={{ marginTop: "auto" }}>
              <Button
                title={confirmText}
                onPress={() => {
                  handleClose(true);
                }}
              />
              <View style={{ marginVertical: 10 }} />
              {!!cancelText && (
                <TouchableComponent onPress={() => handleClose(false)}>
                  <NormalText fz={16} ta="center">
                    {cancelText}
                  </NormalText>
                </TouchableComponent>
              )}
            </View>
          </View>
        </SheetContainer>
      </BottomSheetModal>
    );
  };
  return {
    renderModal,
    onShow,
  };
}

export function useContactModal() {
  const sheetRef = useRef<BottomSheetModal>(null);
  const snapPoints = useMemo(() => [150, DIMENSIONS.height * 0.6], []);

  const handleClose = useCallback(() => {
    if (sheetRef.current) {
      sheetRef.current.close();
    }
  }, [sheetRef.current]);

  const handleShow = useCallback(() => {
    if (sheetRef.current) {
      sheetRef.current.present();
    }
  }, [sheetRef.current]);

  const onShow = useCallback(() => {
    handleShow();
  }, []);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={0}
        appearsOnIndex={1}
      />
    ),
    []
  );
  const renderModal = () => {
    return (
      <BottomSheetModal
        ref={sheetRef}
        index={1}
        snapPoints={snapPoints}
        backdropComponent={renderBackdrop}
        containerStyle={{ zIndex: 2000 }}
      >
        <SheetContainer
          contentContainerStyle={{
            paddingHorizontal: 40,
            paddingVertical: 20,
            minHeight: snapPoints[1],
          }}
        >
          <View style={{ flex: 1 }}>
            <BoldText mb={10} ta="center" fz={28}>
              Attention
            </BoldText>

            <NormalText fz={16} my={7.5} ta="center">
              Vous ne pouvez pas ajouter un autre vendeur. Veuillez contacter
              l'admin pour plus d'information.
            </NormalText>

            <View style={{ marginTop: "auto" }}>
              <Button
                title={"Contacter par WhatsApp"}
                icon={{ name: "logo-whatsapp", type: "ionicon", color: "#FFF" }}
                onPress={() => {
                  Linking.openURL("https://wa.me/message/CAQO4LDBV2JCI1");
                }}
              />
              <View style={{ marginVertical: 5 }} />
              <Button
                title={"Contacter par Email"}
                color="secondary"
                icon={{ name: "mail-outline", type: "ionicon", color: "#FFF" }}
                titleStyle={{ color: "#FFF" }}
                onPress={() => {
                  Linking.openURL("mailto:ndiayeadjaratoukhady@gmaill.com");
                }}
              />
              <View style={{ marginVertical: 10 }} />
              <TouchableComponent onPress={() => handleClose()}>
                <NormalText fz={16} ta="center">
                  Non, merci
                </NormalText>
              </TouchableComponent>
            </View>
          </View>
        </SheetContainer>
      </BottomSheetModal>
    );
  };
  return {
    renderModal,
    onShow,
  };
}

export function useReglementFormModal(
  orderSlug: string,
  orderId: number,
  restAPayer: number,
  item?: Reglement
) {
  // ANCIENNE VERSION - Utilise BottomSheetModal
  // const sheetRef = useRef<BottomSheetModal>(null);
  // const [keyboardShow] = useKeyboard();
  // const [exec, { isLoading }] = OrderApi.useMajReglementMutation();
  // const SNAP = 600;
  // const snapPoints = useMemo(() => [150, SNAP], []);
  // const snapPoints2 = useMemo(() => [150, SNAP + 300], []);
  // const toast = useToast();

  // NOUVELLE VERSION - Utilise Modal standard centré
  const [isVisible, setIsVisible] = React.useState(false);
  const [keyboardShow] = useKeyboard();
  const [exec, { isLoading }] = OrderApi.useMajReglementMutation();
  const toast = useToast();

  // ANCIENNE VERSION - Gestion BottomSheetModal
  // const handleClose = useCallback(() => {
  //   if (sheetRef.current) {
  //     sheetRef.current.close();
  //   }
  // }, [sheetRef.current]);

  // const handleShow = useCallback(() => {
  //   if (sheetRef.current) {
  //     sheetRef.current.present();
  //   }
  // }, [sheetRef.current]);

  // const onShow = useCallback(() => {
  //   handleShow();
  // }, []);

  // const renderBackdrop = useCallback(
  //   (props: any) => (
  //     <BottomSheetBackdrop
  //       {...props}
  //       disappearsOnIndex={0}
  //       appearsOnIndex={1}
  //     />
  //   ),
  //   []
  // );

  // NOUVELLE VERSION - Gestion Modal standard
  const handleClose = useCallback(() => {
    setIsVisible(false);
  }, []);

  const handleShow = useCallback(() => {
    setIsVisible(true);
  }, []);

  const onShow = useCallback(() => {
    handleShow();
  }, []);

  const formatAmount = useFormatAmount();
  const { data, onChange, errors, onSubmitForm, setErrors } =
    useFormData<ReglementFormData>(
      {
        montant: item?.montant || "",
        reference_transaction: item?.reference_transaction || "",
        mode_de_paiement: item?.mode_de_paiement || "",
        date_reglement:
          item?.date_reglement || moment().format("YYYY-MM-DDTHH:mm"),
        useToday: true,
      },
      (Yup) => ({
        mode_de_paiement: Yup.string().required().label("Moyen de paiement"),
        montant: Yup.string().required().label("Montant reçu"),
        date_reglement: Yup.string().required().label("Date du règlement"),
      })
    );
  const inputs: InputItemProps<ReglementFormData>[] = [
    {
      name: "montant",
      placeholder: "Montant reçu",
      keyboardType: "numeric",
      input: true,
    },
    {
      name: "mode_de_paiement",
      placeholder: "Moyen de paiement",
      items: PAYMENT_METHODS.map((c) => ({
        label: c.title,
        value: c.type,
        image: c.icon,
      })),
      all: false,
    },
    {
      name: "reference_transaction",
      placeholder: "Référence de transaction",
      input: true,
    },
    {
      name: "date_reglement",
      placeholder: "Date de reception du règlement*",
      date: true,
      inputFormat: "YYYY-MM-DDTHH:mm",
      // format: "DD/MM/YYYY HH:mm",
      serverFormat: "YYYY-MM-DDTHH:mm",
      mode: "datetime",
      onChange: (value: any) => {
        const isToday = moment(value).isSame(moment(), "day");
        onChange({
          date_reglement: value,
          useToday: isToday,
        });
      },
    },
    {
      name: "useToday",
      placeholder: "Règlement effectué aujourd'hui",
      checkbox: true,
      onChange: (value: any) => {
        onChange({
          useToday: value,
          date_reglement: value
            ? moment().format("YYYY-MM-DDTHH:mm")
            : data.date_reglement,
        });
      },
    },
  ];

  const onSubmit = React.useCallback(
    async (data: ReglementFormData) => {
      const sendData = {
        ...data,
        order: orderId,
        orderSlug,
        created_at: data.date_reglement,
        date_reglement: data.date_reglement,
      };
      const mnt = parseFloat(String(data.montant).replace(",", "."));
      if (isNaN(mnt)) {
        setErrors({ montant: "Le montant saisie n'est pas valide" });
        return;
      } else {
        if (item) {
          const rap = restAPayer + parseFloat(item.montant);
          if (mnt > rap) {
            setErrors({
              montant: `Le montant ne doit pas étre supérieur à ${formatAmount(
                rap
              )}`,
            });
            return;
          }
        } else if (mnt > restAPayer) {
          setErrors({
            montant: `Le montant ne doit pas étre supérieur à ${formatAmount(
              restAPayer
            )}`,
          });
          return;
        }
      }
      sendData.montant = mnt;
      const res = await exec({
        slug: item?.slug,
        data: sendData,
      });
      if ("data" in res) {
        toast(
          item
            ? "Réglement modifié avec succès"
            : "Réglement ajouté avec succès"
        );
        handleClose();
        if (!item) {
          onChange({ montant: "", reference_transaction: "" });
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
          }
          setErrors(errors);
        }
      }
    },
    [data, orderSlug, orderId, restAPayer]
  );

  useEffect(() => {
    if (restAPayer && !item) {
      onChange("montant", String(restAPayer));
    }
  }, [restAPayer]);

  const renderModal = () => {
    return (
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
              maxWidth: 400,
              maxHeight: "80%",
            }}
          >
            <ScrollView showsVerticalScrollIndicator={false}>
              <BoldText mb={10} ta="center" fz={28}>
                {item ? "Modifier réglement" : "Nouveau réglement"}
              </BoldText>
              <View>
                {renderInputs(
                  inputs.map((i) => ({
                    onChange: (v: any) => onChange(i.name, v),
                    value: data[i.name] as string,
                    error: errors[i.name] as string,
                    label: i.placeholder,
                    inputContainerStyle: {
                      borderWidth: 1,
                      borderColor: "rgba(0, 0, 0, 0.22)",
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
                <TouchableComponent onPress={() => handleClose()}>
                  <NormalText fz={16} ta="center">
                    Annuler
                  </NormalText>
                </TouchableComponent>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };
  return {
    renderModal,
    onShow,
  };
}

export function useBackHandler(cb: (exit: boolean) => void) {
  const [changed, setChanged] = useState(false);
  const [show, setShow] = useState(false);
  const navigation = useNavigation();

  // Utiliser useCallback pour éviter les re-créations de fonction
  const navigationCb = useCallback(
    (e: any) => {
      e.preventDefault();
      console.log("onback");

      // Utiliser setTimeout pour éviter les mises à jour d'état pendant le rendu
      setTimeout(() => {
        if (changed) {
          setShow(true);
        } else {
          navigation.dispatch(e.data.action);
        }
      }, 0);
    },
    [navigation, changed]
  );

  useEffect(() => {
    navigation.addListener("beforeRemove", navigationCb);
    return () => {
      navigation.removeListener("beforeRemove", navigationCb);
    };
  }, [navigationCb]);

  const render = useCallback(() => {
    return (
      // <ConfirmationModal
      //   title={"Attention !"}
      //   description="Souhaitez vous vraiment quitter ?"
      //   cancelText="Quitter"
      //   confirmText="Enregistrer les modifications"
      //   visible={show}
      //   onHide={() => {
      //     setShow(false);
      //   }}
      //   onSubmit={(ok) => {
      //     if (ok) {
      //       setChanged(false);
      //     }
      //     cb(ok);
      //   }}
      // />

      <CustomModal
        visible={show}
        onHide={() => {
          setShow(false);
        }}
        type="quit"
        title="Attention !"
        message="Souhaitez-vous vraiment quitter ?"
        onConfirm={() => {
          setShow(false);
          setChanged(false);
          cb(true);
        }}
        onCancel={() => {
          setShow(false);
          setChanged(false);
          cb(false);
        }}
        confirmText="Continuer les modifications"
        cancelText="Quitter"
        showCloseButton={false}
      />
    );
  }, [show, cb]);

  return { render, changed, setChanged };
}

export const PaymentMethodPicker = ({
  value,
  onChange,
}: {
  value: PaymentType | "";
  onChange: (val: PaymentType | "") => void;
}) => {
  const [show, setShow] = React.useState(false);

  const selectedMethod = PAYMENT_METHODS.find(
    (method) => method.type === value
  );

  return (
    <>
      <PickerModal
        visible={show}
        onHide={() => setShow(false)}
        onItemChange={(value) => onChange(value as PaymentType)}
        all={false}
        placeholder="Sélectionnez un moyen de paiement"
        selectedItem={value}
        items={PAYMENT_METHODS.map((method) => ({
          label: method.title,
          value: method.type,
          image: method.icon,
        }))}
      />
      <TouchableComponent onPress={() => setShow(true)}>
        <View
          style={[
            styles.picker,
            {
              backgroundColor: "#f0f0f0",
              paddingHorizontal: 10,
              paddingVertical: 20,
            },
          ]}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              {selectedMethod && (
                <Image
                  source={selectedMethod.icon}
                  style={{ width: 32, height: 32, marginRight: 10 }}
                  resizeMode="contain"
                />
              )}
              <BoldText fz={16}>
                {selectedMethod
                  ? selectedMethod.title
                  : "Choisir moyen de paiement"}
              </BoldText>
            </View>
            <MyIcon name="down" size={18} type="antdesign" color="#000" />
          </View>
        </View>
      </TouchableComponent>
    </>
  );
};

export const styles = StyleSheet.create({
  picker: {
    borderRadius: 5,
    backgroundColor: "#F7F7F7",
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    width: "80%",
    backgroundColor: "#FFF",
    borderRadius: 10,
    padding: 20,
    paddingTop: 30,
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 20,
    marginBottom: 15,
    textAlign: "center",
  },
  buttonContainer: {
    marginTop: 20,
    width: "100%",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 10,
  },
  choiceButton: {
    backgroundColor: "#FF8C00", // Orange
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 8,
    minWidth: 100,
  },
  choiceButtonText: {
    color: "white",
    fontSize: 14,
  },
  cancelButton: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#D80027",
  },
  cancelButtonText: {
    color: "#D80027",
  },
  closeIconContainer: {
    position: "absolute",
    right: 10,
    top: 10,
    padding: 5,
    zIndex: 1,
  },
});

export const SheetContainer = ({
  contentContainerStyle,
  children,
}: ScrollViewProps) => {
  const Cmp = Platform.OS === "web" ? ScrollView : BottomSheetScrollView;
  const { bottom } = useSafeAreaInsets();
  return (
    <Cmp
      contentContainerStyle={[
        contentContainerStyle,
        { paddingBottom: bottom + 20 },
      ]}
      keyboardShouldPersistTaps="handled"
      {...{ children }}
    />
  );
};

export function useAddFactureModal(orderId: number) {
  // ANCIEN CODE - BottomSheetModal (commenté car remplacé par Modal standard)
  // const sheetRef = useRef<BottomSheetModal>(null);
  const [exec, { isLoading }] = OrderApi.useAddFactureMutation();

  // ANCIEN CODE - BottomSheetModal (commenté car remplacé par Modal standard)
  // const SNAP = 400;
  // const snapPoints = useMemo(() => [150, SNAP], []);
  const toast = useToast();

  // NOUVELLE VERSION - Modal standard centré
  const [isVisible, setIsVisible] = useState(false);

  const handleClose = useCallback(() => {
    // ANCIEN CODE - BottomSheetModal (commenté)
    // if (sheetRef.current) {
    //   sheetRef.current.close();
    // }

    // NOUVELLE VERSION - Modal standard
    setIsVisible(false);
  }, []);

  const handleShow = useCallback(() => {
    // ANCIEN CODE - BottomSheetModal (commenté)
    // if (sheetRef.current) {
    //   sheetRef.current.present();
    // }

    // NOUVELLE VERSION - Modal standard
    setIsVisible(true);
  }, []);

  const onShow = useCallback(() => {
    handleShow();
  }, []);

  // ANCIEN CODE - BottomSheetModal (commenté car remplacé par Modal standard)
  // const renderBackdrop = useCallback(
  //   (props: any) => (
  //     <BottomSheetBackdrop
  //       {...props}
  //       disappearsOnIndex={0}
  //       appearsOnIndex={1}
  //     />
  //   ),
  //   []
  // );

  const { data, onChange, errors, onSubmitForm, setErrors } =
    useFormData<Invoice>(
      {
        date_echeance: "",
        date_facture: "",
        order: orderId,
      },
      (Yup) => ({
        date_echeance: Yup.string().required().label("Date d'échéance"),
        date_facture: Yup.string().required().label("Date de facture"),
      })
    );
  const inputs: InputItemProps<Invoice>[] = [
    {
      name: "date_facture",
      label: "Date de facture",
      placeholder: "JJ/MM/AAAA",
      date: true,
    },
    {
      name: "date_echeance",
      label: "Date d'échéance",
      placeholder: "JJ/MM/AAAA",
      date: true,
    },
  ];

  const onSubmit = React.useCallback(async (data: Invoice) => {
    const res = await exec(data);
    if ("data" in res) {
      handleClose();
      onChange({ date_echeance: "", date_facture: "" });
      router.navigate({
        pathname: "/file",
        params: { uri: res.data?.facture },
      });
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
        }
        setErrors(errors);
      }
    }
  }, []);

  const renderModal = () => {
    // NOUVELLE VERSION - Modal standard centré au milieu de l'écran (comme l'importation des produits)
    return (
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
              <BoldText mb={10} ta="center" fz={28}>
                Nouvelle facture
              </BoldText>
              <View>
                {renderInputs(
                  inputs.map((i) => ({
                    onChange: (v: any) => onChange(i.name, v),
                    value: data[i.name] as string,
                    error: errors[i.name] as string,
                    label: i.placeholder,
                    inputContainerStyle: {
                      borderWidth: 1,
                      borderColor: "rgba(0, 0, 0, 0.22)",
                    },
                    ...i,
                  }))
                )}
                <Button
                  loading={isLoading}
                  disabled={isLoading}
                  buttonStyle={{ marginTop: 10 }}
                  onPress={() => onSubmitForm(onSubmit)}
                  title="Générer"
                />
                <View style={{ marginVertical: 10 }} />
                <TouchableComponent onPress={() => handleClose()}>
                  <NormalText fz={16} ta="center">
                    Annuler
                  </NormalText>
                </TouchableComponent>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };
  return {
    renderModal,
    onShow,
  };
}

export const ErrorIcon = () => {
  return (
    <Image
      source={require("../assets/icons/error.png")}
      style={{ width: 28, height: 28, marginHorizontal: 3 }}
      resizeMode="contain"
    />
  );
};

export function isSeuilVariationReached(v: Variation) {
  const seuil = parseFloat(v.seuil || "0");
  const stock = parseFloat(v.quantite);

  let ok = stock <= seuil;
  return ok;
}

export function SeuilAlert({ item, small }: { item: Product; small: boolean }) {
  const [visible, setVisible] = useState(false);
  const [stockOnly, setStockOnly] = useState(false);

  useEffect(() => {
    if (item.type === "taille_unique") {
      const seuil = parseFloat(item.seuil || "0");
      const stock = parseFloat(item.stock);
      setVisible(stock <= seuil);
      setStockOnly(stock <= 0);
    } else {
      let ok = true;
      let stockOnly = false;
      for (let v of item.variations) {
        if (parseInt(v.quantite) === 0) {
          stockOnly = true;
        }
        if (isSeuilVariationReached(v)) {
          ok = false;
        }
      }
      setStockOnly(stockOnly);
      setVisible(!ok);
    }
  }, [item]);

  if (!visible) return null;

  if (small) return <ErrorIcon />;
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 15,
        paddingVertical: 5,
        backgroundColor: "#05365F",
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
      }}
    >
      <ErrorIcon />
      <BoldText style={{ color: "#FFF", flex: 1, marginLeft: 15 }}>
        {stockOnly
          ? "Votre produit est en rupture de stock"
          : "Seuil de votre produit atteint"}
      </BoldText>
      <MyIcon
        name="close"
        color="#FFF"
        containerStyle={{ padding: 5 }}
        onPress={() => {
          setVisible(false);
        }}
      />
    </View>
  );
}

interface ChoiceModalProps {
  visible: boolean;
  onHide: () => void;
  onImageSelect: () => void;
  onPdfSelect: () => void;
  title?: string;
}

export function ChoiceModal({
  visible,
  onHide,
  onImageSelect,
  onPdfSelect,
  title = "Choisir un fichier",
}: ChoiceModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <TouchableOpacity onPress={onHide} style={styles.closeIconContainer}>
            <MyIcon name="close" type="material" size={20} color="#D80027" />
          </TouchableOpacity>

          <BoldText style={styles.modalTitle}>{title}</BoldText>

          <View style={styles.buttonContainer}>
            <View style={styles.buttonRow}>
              <Button
                title="Image"
                onPress={onImageSelect}
                buttonStyle={[styles.choiceButton, { marginRight: 10 }]}
                titleStyle={styles.choiceButtonText}
              />
              <Button
                title="PDF"
                onPress={onPdfSelect}
                buttonStyle={styles.choiceButton}
                titleStyle={styles.choiceButtonText}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}
