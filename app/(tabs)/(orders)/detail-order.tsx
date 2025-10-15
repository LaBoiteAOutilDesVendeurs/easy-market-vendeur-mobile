import { BottomSheetBackdrop, BottomSheetModal } from "@gorhom/bottom-sheet";
import { Button, FAB } from "@rneui/themed";
import * as Clipboard from "expo-clipboard";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import moment from "moment";
import * as React from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { Device } from "react-native-ble-plx";
import { HeaderButtons } from "../(products)/detail-product";
import Image from "../../../components/Image";
import StackScreen from "../../../components/StackScreen";
import {
  FdbView,
  getClient,
  OutlineButton,
  usePrintInvoice,
} from "../../../components/Utils";
import { DIMENSIONS } from "../../../constants/constants";
import { useUser } from "../../../redux/root";
import { CustomModal, useCustomModal } from "../../../shared/CustomModal";
import { TouchableComponent } from "../../../shared/Input";
import Loader from "../../../shared/Loader";
import {
  SheetContainer,
  useAddFactureModal,
  useReglementFormModal,
} from "../../../shared/Modals";
import MyIcon from "../../../shared/MyIcon";
import { PickerModalCentered } from "../../../shared/Picker";
import { OrderDetailSkeleton } from "../../../shared/Skeletons";
import { BoldText, NormalText } from "../../../shared/Texts";
import { AppColors, useTc } from "../../../theme/theme";
import {
  Order,
  OrderFormData,
  OrderProduct,
  PaymentType,
  Reglement,
} from "../../../types";
import { getFullName, getProductImage } from "../../../utils/api/common.api";
import { OrderApi, useOrder } from "../../../utils/api/order.api";
import { ApiUrl } from "../../../utils/api/URL";
import { useBluetooth } from "../../../utils/bluetooth/blt.service";
import { formatDecial, useFormatAmount } from "../../../utils/formatter";
import {
  getPromoPrice,
  getPromotionFormProduct,
  isTablet,
  PAYMENT_METHODS,
  UnpiadStatus,
  waitAndExec,
} from "../../../utils/hooks";
import { useToast } from "../../../utils/time";
import { ORDER_STATUS } from "../home";

const DetailOrder = ({ item }: { item: Order }) => {
  const colors = useTc();
  const user = useUser();
  const [confirm, setConfirm] = React.useState(false);
  const formatAmount = useFormatAmount();
  const [successDelete, setSuccessDelete] = React.useState(false);
  const toast = useToast();
  const [show, setShow] = React.useState(false);
  const [update, { isLoading }] = OrderApi.useMajMutation();
  const [deleteOrder, { isLoading: isLoading1 }] = OrderApi.useDeleteMutation();
  const isSubSeller = !!user?.proprietaire;

  const onSubmit = async (data: OrderFormData) => {
    const res = await update({ slug: item.slug, data });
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
          const errorMessage = (v as any)[0] as string;
          toast(`${k}: ${errorMessage}`, true);
        }
      }
    }
  };

  // Optimisation des performances : mémorisation des calculs coûteux
  const { length } = useMemo(() => ({ length: item.produits.length }), [item.produits.length]);

  const totalReglements = useMemo(() => 
    item.reglements.reduce((acc, cur) => acc + parseFloat(cur.montant), 0),
    [item.reglements]
  );

  const restAPayer = useMemo(() => 
    parseFloat(String(item.montant_total_apres_remise)) - totalReglements,
    [item.montant_total_apres_remise, totalReglements]
  );

  return (
    <>
      <StackScreen />
      <Loader visible={isLoading1 || isLoading} />
      <CustomModal
        visible={show}
        onHide={() => {
          setShow(false);
        }}
        type="Félicitation🎉"
        title="Félicitation🎉"
        message="Commande modifiée avec succès"
        autoHide={true}
        autoHideDelay={1000}
      />
      <CustomModal
        visible={successDelete}
        onHide={() => {
          setSuccessDelete(false);
          router.back();
        }}
        type="Félicitation🎉"
        title="Félicitation🎉"
        message="Commande supprimée avec succès"
        autoHide={true}
        autoHideDelay={1000}
      />
      <CustomModal
        visible={confirm}
        onHide={() => setConfirm(false)}
        type="confirmation"
        title="Confirmation"
        message="Êtes-vous sûr de vouloir supprimer cette commande ?"
        onConfirm={async () => {
          setConfirm(false);
          setTimeout(async () => {
            try {
              const res = await deleteOrder(item.slug);
              if ("data" in res) {
                waitAndExec(() => setSuccessDelete(true));
              } else {
                console.error("Erreur lors de la suppression:", res);
              }
            } catch (error) {
              console.error("Erreur lors de la suppression:", error);
            }
          }, 300);
        }}
        confirmText="Confirmer"
        cancelText="Annuler"
      />
      <HeaderButtons
        cancelButtonText="Retour"
        confirmButtonText="Enregistrer"
        onPressCancel={() => {
          router.navigate("/(tabs)/(orders)/");
        }}
        confirmButtonProps={{}}
        onPressConfirm={() => {}}
        confirmButtonBackground={colors.success}
        hideConfirmButton
        leftTitle="Détail"
      />
      <FdbView flex bg="#FFF">
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: isTablet() ? 80 : 10,
            paddingVertical: 10,
            paddingBottom: 80,
          }}
        >
          <InfosClient item={item} />
          <FdbView row ai="center" jc="space-between">
            <BoldText semibold my={15} fz={15}>
              Informations commande
            </BoldText>
            {!item.user && (
              <FdbView my={5} ai="flex-end">
                <Button
                  title={"Modifier"}
                  onPress={() =>
                    router.navigate({
                      pathname: "/(tabs)/(orders)/update-order",
                      params: { slug: item.slug },
                    })
                  }
                  color={"secondary"}
                  buttonStyle={{ backgroundColor: "transparent" }}
                  titleStyle={{
                    color: colors.primary,
                  }}
                />
              </FdbView>
            )}
          </FdbView>
          <FdbView style={{ borderRadius: 5 }} bg="#F7F7F7" px={10} py={20}>
            <FdbView row ai="center" jc="space-between">
              <BoldText fz={16}>{item.code_commande}</BoldText>
            </FdbView>
            <FdbView row ai="center" jc="space-between">
              <BoldText mt={5}>
                {length} Article{length > 1 ? "s" : ""}
              </BoldText>
              <NormalText my={5}>
                {moment(item.created_at).fromNow()}
              </NormalText>
            </FdbView>
            {!!item.adresse && (
              <FdbView my={5} row ai="center" jc="space-between">
                <BoldText semibold>Adresse de livraison</BoldText>
                <NormalText ta="right" flex ml={10}>
                  {item.adresse}
                </NormalText>
              </FdbView>
            )}
            {!!item.telephone && (
              <FdbView my={5} row ai="center" jc="space-between">
                <BoldText semibold>N° Téléphone</BoldText>
                <FdbView flex ml={10}>
                  <TouchableComponent
                    onPress={() => Linking.openURL(`tel:${item.telephone}`)}
                  >
                    <NormalText ta="right">{item.telephone}</NormalText>
                  </TouchableComponent>
                </FdbView>
              </FdbView>
            )}
            {!!item.canale_acquisition && (
              <FdbView my={5} row ai="center" jc="space-between">
                <BoldText semibold>Canal d'acquisition</BoldText>
                <NormalText ta="right" flex ml={10}>
                  {item.canale_acquisition}
                </NormalText>
              </FdbView>
            )}
            {!!item.date_de_reception && (
              <FdbView my={5} row ai="center" jc="space-between">
                <BoldText semibold>Date de réception</BoldText>
                <NormalText ta="right" flex ml={10}>
                  {moment(item.date_de_reception).format("DD/MM/YYYY HH:mm")}
                </NormalText>
              </FdbView>
            )}
            {!isSubSeller && (
              <FdbView my={5} row ai="center" jc="space-between">
                <BoldText semibold>Modifié par</BoldText>
                <NormalText ta="right" flex ml={10}>
                  {item.modified_by
                    ? `${getFullName(item.modified_by)} (${
                        item.modified_by.proprietaire
                          ? "Gérant"
                          : "Propriétaire"
                      })`
                    : "Personne"}
                </NormalText>
              </FdbView>
            )}
            {!!item.gerant && (
              <FdbView my={5} row ai="center" jc="space-between">
                <BoldText semibold>Vendu par</BoldText>
                <NormalText ta="right" flex ml={10}>
                  {getFullName(item.gerant)}
                </NormalText>
              </FdbView>
            )}
            {!!item.informations_complementaires && (
              <FdbView my={5}>
                <BoldText semibold>Informations complémentaires</BoldText>
                <NormalText mt={5}>
                  {item.informations_complementaires}
                </NormalText>
              </FdbView>
            )}
            <FdbView row ai="center" jc="space-between">
              <BoldText
                semibold
                mt={5}
                fz={16}
                style={{ color: colors.primary }}
              >
                Total
              </BoldText>
              <BoldText my={5} fz={16} style={{ color: colors.primary }}>
                {formatAmount(item.montant_total)}
              </BoldText>
            </FdbView>
            {parseFloat(String(item.remise)) > 0 && (
              <>
                <FdbView row ai="center" jc="space-between">
                  <BoldText
                    semibold
                    mt={5}
                    fz={16}
                    style={{ color: colors.primary }}
                  >
                    Remise
                  </BoldText>
                  <BoldText my={5} fz={16} style={{ color: colors.primary }}>
                    {formatAmount(item.remise)}
                  </BoldText>
                </FdbView>
                <FdbView row ai="center" jc="space-between">
                  <BoldText
                    semibold
                    mt={5}
                    fz={16}
                    style={{ color: colors.primary }}
                  >
                    Total après remise
                  </BoldText>
                  <BoldText my={5} fz={16} style={{ color: colors.primary }}>
                    {formatAmount(item.montant_total_apres_remise)}
                  </BoldText>
                </FdbView>
              </>
            )}
            {item.reglements.length > 0 && (
              <>
                <FdbView row ai="center" jc="space-between">
                  <BoldText semibold mt={5}>
                    Montant reçu
                  </BoldText>
                  <BoldText my={5}>{formatAmount(totalReglements)}</BoldText>
                </FdbView>
                <FdbView row ai="center" jc="space-between">
                  <BoldText semibold mt={5}>
                    Reste à payer
                  </BoldText>
                  <BoldText my={5}>{formatAmount(restAPayer)}</BoldText>
                </FdbView>
              </>
            )}
          </FdbView>

          <BoldText semibold my={15} fz={15}>
            Statut de la livraison
          </BoldText>
          <OrderState
            value={item.statut}
            onChange={(status) => {
              onSubmit({ statut: status as Order["statut"] });
            }}
          />
          <FdbView row flex ai="center" jc="space-between" mt={5}>
            <BoldText semibold my={15} fz={15}>
              Dernier réglement enregistré
            </BoldText>
            <FdbView />
          </FdbView>
          {item.reglements.length === 0 && (
            <FdbView
              px={15}
              style={{
                borderRadius: 10,
                overflow: "hidden",
                borderWidth: 1,
                borderColor: "rgba(92, 92, 92, .1)",
              }}
              ai="center"
              jc="center"
              py={30}
            >
              <NormalText>Aucun réglement enregistré</NormalText>
            </FdbView>
          )}
          {item.reglements.length > 0 && (
            <FdbView
              mb={5}
              style={{
                borderRadius: 10,
                overflow: "hidden",
                borderWidth: 1,
                borderColor: "rgba(92, 92, 92, .1)",
                padding: 10,
              }}
            >
              <FdbView row mb={10} ai="center" jc="space-between">
                <NormalText flex>Montant reçu</NormalText>
                <NormalText flex ta="center">
                  Date
                </NormalText>
                <NormalText flex ta="right">
                  Actions
                </NormalText>
              </FdbView>
              {item.reglements.map((rg) => (
                <RgItem
                  orderId={item.id}
                  orderSlug={item.slug}
                  pm={item.mode_de_paiement}
                  restAPayer={restAPayer}
                  key={rg.slug}
                  item={rg}
                />
              ))}
            </FdbView>
          )}
          {item.paid_statut !== "payée" && (
            <AddReglementButton
              restAPayer={restAPayer}
              orderId={item.id}
              orderSlug={item.slug}
            />
          )}
          <BoldText semibold my={15} fz={15}>
            Produit{length > 1 ? "s" : ""}
          </BoldText>
          <DisplayProducts items={item.produits} />
          {!user?.proprietaire && (
            <FdbView my={15}>
              <Button
                title={"Supprimer"}
                onPress={() => setConfirm(true)}
                color={"secondary"}
                buttonStyle={{ backgroundColor: "transparent" }}
                titleStyle={{
                  color: colors.error,
                  fontFamily: "Montserrat",
                }}
              />
            </FdbView>
          )}
        </ScrollView>
      </FdbView>
      <GenInvoiceButton item={item} />
    </>
  );
};

function PrintModal({ item, onHide }: { item: Order; onHide: () => void }) {
  const getText = usePrintInvoice();
  const text = React.useMemo(() => {
    const generatedText = getText(item);
    return generatedText;
  }, [item]);

  const {
    supported,
    connected,
    on,
    granted,
    device,
    printed,
    devices,
    connectToDevice,
  } = useBluetooth(text);

  const sheetRef = React.useRef<BottomSheetModal>(null);
  const snapPoints = React.useMemo(() => [devices ? 450 : 220], [devices]);

  const handleClose = React.useCallback(() => {
    if (sheetRef.current) {
      sheetRef.current.close();
    }
    onHide();
  }, [sheetRef.current]);

  React.useEffect(() => {
    if (printed) {
      setTimeout(() => handleClose(), 1500);
    }
  }, [handleClose, printed]);

  const handleShow = React.useCallback(() => {
    if (sheetRef.current) {
      sheetRef.current.present();
    }
  }, [sheetRef.current]);

  React.useEffect(() => {
    handleShow();
  }, [handleShow]);

  const renderBackdrop = React.useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
      />
    ),
    []
  );

  return (
    <BottomSheetModal
      ref={sheetRef}
      index={0}
      snapPoints={snapPoints}
      backdropComponent={renderBackdrop}
      containerStyle={{ zIndex: 2000 }}
      enablePanDownToClose
    >
      <SheetContainer>
        {/* Cas non supporté (Expo Go / Web / module non lié) */}
        {!supported && (
          <FdbView px={40} py={20}>
            <BoldText ta="center" fz={18}>
              Bluetooth non disponible sur cet appareil.
            </BoldText>
            <FdbView>
              <OutlineButton
                buttonStyle={{ marginTop: 10 }}
                onPress={() => handleClose()}
                title="Fermer"
              />
            </FdbView>
          </FdbView>
        )}

        {supported && !devices && (
          <>
            <FdbView px={40} py={20}>
              <FdbView my={10} ai="center" jc="center">
                {on && (
                  <>
                    {granted === false && (
                      <BoldText ta="center" fz={22}>
                        Permission bluetooth non accordée
                      </BoldText>
                    )}
                    {granted !== false && (
                      <>
                        {!!device && (
                          <>
                            {connected && (
                              <>
                                {printed && (
                                  <BoldText ta="center" fz={22}>
                                    Imprimé avec succès
                                  </BoldText>
                                )}
                                {!printed && (
                                  <>
                                    <BoldText ta="center" fz={22}>
                                      Impression en cours...
                                    </BoldText>
                                    <ActivityIndicator
                                      color={AppColors.primary}
                                      size={"small"}
                                    />
                                  </>
                                )}
                              </>
                            )}
                            {!connected && (
                              <BoldText ta="center" fz={22}>
                                Connecté à {device.name}
                              </BoldText>
                            )}
                          </>
                        )}
                        {!device && (
                          <BoldText ta="center" fz={22}>
                            Connexion en cours
                          </BoldText>
                        )}
                      </>
                    )}
                  </>
                )}
                {!on && (
                  <BoldText ta="center" fz={22}>
                    Veuillez activer votre Bluetooth
                  </BoldText>
                )}
              </FdbView>

              <FdbView>
                <OutlineButton
                  buttonStyle={{ marginTop: 10 }}
                  onPress={() => handleClose()}
                  title="Fermer"
                />
              </FdbView>
            </FdbView>
          </>
        )}

        {supported && devices && (
          <DeviceList
            devices={devices}
            onChoice={(device) => {
              connectToDevice(device.id);
            }}
          />
        )}
      </SheetContainer>
    </BottomSheetModal>
  );
}

type DeviceListProps = {
  devices: Device[];
  onChoice: (device: Device) => void;
};
function DeviceList({ devices, onChoice }: DeviceListProps) {
  return (
    <FdbView px={10} py={15}>
      <NormalText fz={16} mb={10}>
        Choisissez votre imprimante
      </NormalText>
      {devices.map((device) => {
        return (
          <TouchableOpacity
            onPress={() => onChoice(device)}
            style={{ marginVertical: 5 }}
            key={device.id}
          >
            <FdbView bg="#EEE" px={10} py={7.5} row ai="center">
              <MyIcon name="bluetooth" size={22} color={AppColors.primary} />
              <FdbView ml={10}>
                <BoldText fz={16} mb={5}>
                  {device.name}
                </BoldText>
                <NormalText light fz={12}>
                  {device.id}
                </NormalText>
              </FdbView>
            </FdbView>
          </TouchableOpacity>
        );
      })}
    </FdbView>
  );
}

function GenInvoiceButton({ item }: { item: Order }) {
  const { onShow, renderModal } = useAddFactureModal(item.id);
  const [show, setShow] = React.useState(false);
  return (
    <>
      {Platform.OS !== "web" && (
        <>
          {show && <PrintModal item={item} onHide={() => setShow(false)} />}
          <FAB
            icon={{ name: "printer", type: "antdesign", color: "#FFF" }}
            onPress={() => setShow(true)}
            containerStyle={{ position: "absolute", bottom: 70, right: 10 }}
            color={AppColors.primary}
          />
        </>
      )}

      <FAB
        icon={{ name: "file-text", type: "antdesign", color: "#FFF" }}
        onPress={() => onShow()}
        containerStyle={{ position: "absolute", bottom: 10, right: 10 }}
        color={AppColors.primary}
      />
      {renderModal()}
    </>
  );
}

function AddReglementButton({
  orderSlug,
  orderId,
  restAPayer,
}: {
  orderSlug: string;
  orderId: number;
  restAPayer: number;
}) {
  const { renderModal, onShow } = useReglementFormModal(
    orderSlug,
    orderId,
    restAPayer
  );
  return (
    <FdbView flex row ai="center" jc="flex-end" mt={10}>
      {renderModal()}
      <TouchableComponent
        onPress={onShow}
        style={{ flexDirection: "row", alignItems: "center" }}
      >
        <MyIcon name={"add-circle"} type="ionicons" size={22} />
        <NormalText ml={5}>Enregistrer un réglement</NormalText>
      </TouchableComponent>
    </FdbView>
  );
}

export function DisplayProducts({ items }: { items: OrderProduct[] }) {
  // Optimisation des performances : mémorisation du rendu des produits
  const renderedProducts = useMemo(() => 
    items.map((it) => <OrderProductItem item={it} key={it.id} />),
    [items]
  );

  return (
    <FdbView>
      {renderedProducts}
    </FdbView>
  );
}

type RgItemProps = {
  item: Reglement;
  orderId: number;
  orderSlug: string;
  restAPayer: number;
  pm?: PaymentType;
};
function RgItem({ item, orderId, orderSlug, restAPayer, pm }: RgItemProps) {
  const formatAmount = useFormatAmount();

  const { onShow, renderModal } = useReglementFormModal(
    orderSlug,
    orderId,
    restAPayer,
    item
  );
  const paymentMet =
    PAYMENT_METHODS.find((u) => (item.mode_de_paiement ?? pm) === u.type) ??
    UnpiadStatus;
  return (
    <FdbView my={5} row ai="center" jc="space-between">
      {renderModal()}
      <FdbView row ai="center" flex>
        <Image
          source={paymentMet.icon}
          style={{ width: 20, height: 20 }}
          resizeMode="contain"
        />
        <BoldText ml={3} flex>
          {formatAmount(item.montant)}
        </BoldText>
      </FdbView>
      <BoldText ta="center" flex>
        {moment(item.date_reglement || item.created_at).format("DD/MM/YYYY")}
      </BoldText>
      <FdbView flex row ai="center" jc="flex-end">
        <MyIcon
          name={"edit"}
          type="feather"
          size={22}
          onPress={onShow}
          containerStyle={{ padding: 10 }}
        />
        <DeleteRegButton
          pm={pm}
          {...{ item, orderId, orderSlug, restAPayer }}
        />
      </FdbView>
    </FdbView>
  );
}

export function DeleteRegButton({ item, orderId, orderSlug }: RgItemProps) {
  const [confirm, setConfirm] = React.useState(false);
  const [success, setSuccess] = React.useState(false);
  const [deleteCat, { isLoading }] = OrderApi.useDeleteReglementMutation();
  return (
    <>
      <Loader visible={isLoading} />
      <CustomModal
        onHide={() => {
          setSuccess(false);
          router.back();
        }}
        visible={success}
        type="Félicitation🎉"
        title="Félicitation🎉"
        message="Réglement supprimé avec succès"
        autoHide={true}
        autoHideDelay={1000}
      />
      <CustomModal
        visible={confirm}
        onHide={() => setConfirm(false)}
        type="confirmation"
        title="Confirmation"
        message="Êtes-vous sûr de vouloir supprimer ce réglement ?"
        onConfirm={async () => {
          setConfirm(false);
          setTimeout(async () => {
            const res = await deleteCat({ slug: item.slug, orderSlug });
            if ("data" in res) {
              waitAndExec(() => setSuccess(true));
            }
          }, 300);
        }}
        confirmText="Confirmer"
        cancelText="Annuler"
      />

      <MyIcon
        name={"trash-2"}
        onPress={() => setConfirm(true)}
        type="feather"
        containerStyle={{ padding: 10 }}
        size={22}
      />
    </>
  );
}

export default () => {
  const colors = useTc();
  const { item, isLoading, error } = useOrder();
  
  // Afficher le skeleton pendant le chargement
  if (isLoading) {
    return (
      <>
        <StackScreen />
        <FdbView flex bg="#FFF">
          <ScrollView
            contentContainerStyle={{
              paddingHorizontal: isTablet() ? 80 : 10,
              paddingVertical: 10,
              paddingBottom: 80,
            }}
          >
            <OrderDetailSkeleton />
          </ScrollView>
        </FdbView>
      </>
    );
  }
  
  // Afficher l'erreur si pas de slug ou erreur de chargement
  if (error || !item) {
    return (
      <>
        <StackScreen />
        <FdbView flex ai="center" jc="center" bg="#FFF">
          <BoldText ta="center" style={{ color: colors.error }}>
            {error ? "Erreur lors du chargement de la commande" : "Commande introuvable"}
          </BoldText>
        </FdbView>
      </>
    );
  }
  
  return <DetailOrder item={item} />;
};

export function OrderProductItem({ item }: { item: OrderProduct }) {
  const formatAmount = useFormatAmount();
  const IMG_WIDTH = DIMENSIONS.height * 0.13;
  
  // Optimisation des performances : mémorisation des calculs coûteux
  const size = useMemo(() => item.variations[0], [item.variations]);
  const img = useMemo(() => size?.images?.[0]?.image, [size?.images]);
  const promo = useMemo(() => getPromotionFormProduct(item.produit), [item.produit]);
  const originalUnitPrice = useMemo(() => parseFloat(String(item.produit.prix)), [item.produit.prix]);
  const discountedUnitPrice = useMemo(() => 
    promo ? getPromoPrice(originalUnitPrice, promo.taux) : originalUnitPrice,
    [promo, originalUnitPrice]
  );
  return (
    <FdbView
      row
      jc="space-between"
      ai="stretch"
      style={{
        borderRadius: 10,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "rgba(92, 92, 92, .1)",
      }}
      bg="#FFF"
      mb={7}
    >
      <Image
        source={img ? { uri: ApiUrl + img } : getProductImage(item.produit)}
        resizeMode="cover"
        style={{ width: IMG_WIDTH - 15, height: IMG_WIDTH }}
      />
      <FdbView flex style={{ padding: 10 }}>
        <FdbView row ai="flex-start" jc="space-between">
          <NormalText fz={14} flex>
            {item.produit.nom}
          </NormalText>
          <FdbView ai="flex-end">
            <BoldText semibold fz={16}>
              {formatAmount(discountedUnitPrice)}
            </BoldText>
            {promo && (
              <BoldText
                style={{ textDecorationLine: "line-through" }}
                semibold
                fz={12}
              >
                {formatAmount(originalUnitPrice)}
              </BoldText>
            )}
          </FdbView>
        </FdbView>
        <NormalText light fz={12}>
          {formatDecial(item.quantite)} Article{item.quantite > 1 ? "s" : ""}
        </NormalText>
        {!!size && (
          <FdbView row ai="center" mr={10}>
            <FdbView
              style={{ width: 15, height: 15 }}
              bg={size.couleur}
              mr={5}
            />
            <BoldText numberOfLines={1} mx={5} fz={12}>
              {size.taille}
            </BoldText>
          </FdbView>
        )}
        <FdbView mt="auto" row ai="center" jc="space-between" />
      </FdbView>
    </FdbView>
  );
}

export function InfosClient({ item }: { item: Order }) {
  const formatAmount = useFormatAmount();
  const { showSuccess, renderModal } = useCustomModal();
  const client = getClient(item);

  return (
    <FdbView style={{ borderRadius: 5 }} bg="#F7F7F7" px={10} py={15}>
      {renderModal()}
      <BoldText mb={10} fz={16} pr={23}>
        {client?.prenom} {client?.nom}
      </BoldText>
      <FdbView row ai="center" jc="space-between" style={{ flexWrap: "wrap" }}>
        {!!client?.telephone && (
          <TouchableComponent onPress={() => Linking.openURL(`tel:${client?.telephone}`)}>
            <NormalText fz={12}>{client?.telephone}</NormalText>
          </TouchableComponent>
        )}
        {!!client?.email && (
          <NormalText mx={5} fz={12}>
            {client?.email}
          </NormalText>
        )}
        {!!client?.adresse && <NormalText fz={12}>{client?.adresse}</NormalText>}
      </FdbView>
      <View style={{ position: "absolute", top: 5, right: 5, zIndex: 10 }}>
        <MyIcon
          onPress={() => {
            Clipboard.setStringAsync(
              `${client?.prenom}\n${client?.nom}\n${
                client?.telephone || item?.telephone
              }\n${client?.adresse || item?.adresse}\n${formatAmount(
                item.montant_total_apres_remise
              )}`
            ).then(() => {
              showSuccess(
                "Informations du client copiées avec succès",
                "Félicitation🎉",
                true
              );
            });
          }}
          name="copy"
          type="ionicon"
          color={AppColors.primary}
          size={26}
          containerStyle={{ padding: 5 }}
        />
      </View>
    </FdbView>
  );
}

export function OrderState({
  value,
  onChange,
}: {
  value: Order["statut"];
  onChange: (val: string) => void;
}) {
  const [show, setShow] = React.useState(false);

  const { bg, color, title } =
    ORDER_STATUS[value] ?? ORDER_STATUS.EN_COURS_DE_LIVRAISON;

  const handleStatusChange = (newStatus: string) => {
    setShow(false);
    setTimeout(() => {
      onChange(newStatus as Order["statut"]);
    }, 300);
  };

  return (
    <>
      <PickerModalCentered
        visible={show}
        onHide={() => setShow(false)}
        onItemChange={(value) => handleStatusChange(value as string)}
        all={false}
        placeholder="Statut de la livraison"
        selectedItem={value}
        items={Object.keys(ORDER_STATUS).map((k) => {
          const it = ORDER_STATUS[k as Order["statut"]];
          return {
            label: it.title,
            value: k,
          };
        })}
      />
      <TouchableComponent onPress={() => setShow(true)}>
        <FdbView style={{ borderRadius: 5 }} bg={bg ?? "#FFF"} px={10} py={20}>
          <FdbView row ai="center" jc="center">
            <BoldText mr={3} style={{ color }} fz={16}>
              {title}
            </BoldText>
            <MyIcon name="down" size={18} type="antdesign" color={color} />
          </FdbView>
        </FdbView>
      </TouchableComponent>
    </>
  );
}

export function AddRegelement({
  value,
  onPress,
}: {
  value: Order["statut"];
  onPress: (val: string) => void;
}) {
  const [show, setShow] = React.useState(false);

  const { bg, color, title } =
    ORDER_STATUS[value] ?? ORDER_STATUS.EN_COURS_DE_LIVRAISON;
  return (
    <>
      <PickerModalCentered
        visible={show}
        onHide={() => setShow(false)}
        onItemChange={(value) => onPress(value as Order["statut"])}
        all={false}
        placeholder="Statut de la livraison"
        selectedItem={value}
        items={Object.keys(ORDER_STATUS).map((k) => {
          const it = ORDER_STATUS[k as Order["statut"]];
          return {
            label: it.title,
            value: k,
          };
        })}
      />
      <TouchableComponent onPress={() => setShow(true)}>
        <FdbView style={{ borderRadius: 5 }} bg={bg} px={10} py={20}>
          <FdbView row ai="center" jc="center">
            <BoldText mr={3} style={{ color }} fz={16}>
              {title}
            </BoldText>
            <MyIcon name="down" size={18} type="antdesign" color={color} />
          </FdbView>
        </FdbView>
      </TouchableComponent>
    </>
  );
}
