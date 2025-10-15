import { Button } from "@rneui/themed";
import { router } from "expo-router";
import moment from "moment";
import * as React from "react";
import { ActivityIndicator, ScrollView } from "react-native";
import Image from "../components/Image";
import StackScreen from "../components/StackScreen";
import { FdbView } from "../components/Utils";
import { useAppDispatch } from "../redux/root";
import AnimatableOpacity from "../shared/AnimatableOpacity";
import { CustomModal } from "../shared/CustomModal";
import Loader from "../shared/Loader";
import MyIcon from "../shared/MyIcon";
import { BoldText, NormalText } from "../shared/Texts";
import { useTc } from "../theme/theme";
import { Order, OrderFormData, OrderProductFormData } from "../types";
import { OrderApi, useOrder } from "../utils/api/order.api";
import { ProductApi } from "../utils/api/product.api";
import { UserApi } from "../utils/api/user.api";
import { useFormatAmount } from "../utils/formatter";
import { isVarSize, PAYMENT_METHODS, useHasAccess, useOldOrders } from "../utils/hooks";
import { useToast } from "../utils/time";
import { DisplayProducts, InfosClient } from "./(tabs)/(orders)/detail-order";
import { HeaderButtons } from "./(tabs)/(products)/detail-product";

const DetailOrder = ({ item }: { item: Order }) => {
  const formatAmount = useFormatAmount();
  const colors = useTc();
  const [confirm, setConfirm] = React.useState(false);
  const [successDelete, setSuccessDelete] = React.useState(false);
  const toast = useToast();
  const [show, setShow] = React.useState(false);
  const [update, { isLoading }] = OrderApi.useMajMutation();
  const [deleteAbandonedOrder, { isLoading: isLoading1 }] = OrderApi.useDeleteAbandonedOrderMutation();
  const dispatch = useAppDispatch();
  const { sellerId, sellerSlug } = useHasAccess();
  const { refetch: refetchOldOrders } = useOldOrders();

  const onSubmit = async (data: OrderFormData) => {
    const res = await update({ slug: item.slug, data });
    if ("data" in res) {
      setShow(true);
    } else {
      const { error } = res as any;
      if (error?.data?.message) {
        toast(error.data.message, true);
      } else {
        for (let [k, v] of Object.entries(error?.data)) {
          // @ts-ignore
          const error = v[0] as string;
          toast(`${k}: ${error}`, true);
        }
      }
    }
  };

  // Nouvelle fonction pour transformer la commande abandonnée en nouvelle commande
  const createNewOrder = async () => {
    try {
      
      // Construire les produits dans le format exact attendu par l'API
      const products: OrderProductFormData[] = [];
      for (let orderProduct of item.produits) {
        const quantite = parseFloat(String(orderProduct.quantite));
        if (quantite > 0) {
          if (isVarSize(orderProduct.produit.type) && orderProduct.variations?.length > 0) {
            // Pour les produits avec variations
            for (let variation of orderProduct.variations) {
              products.push({
                prix: parseFloat(String(orderProduct.prix)),
                produit: orderProduct.produit.id,
                quantite: quantite,
                variations: [variation.id],
              });
            }
          } else {
            // Pour les produits sans variations
            products.push({
              prix: parseFloat(String(orderProduct.prix)),
              produit: orderProduct.produit.id,
              quantite: quantite,
            });
          }
        }
      }

      // Préparer les données pour la nouvelle commande dans le format exact
      const newOrderData: OrderFormData = {
        // Champs obligatoires
        confirmation_client: true,
        code_commande: new Date().getTime().toString(),
        montant_total: parseFloat(String(item.montant_total)),
        remise: parseFloat(String(item.remise || 0)),
        vendeur: sellerId,
        statut: "NOUVELLE_COMMANDE",
        mode_de_paiement: item.mode_de_paiement,
        
        // Informations client
        nom_client: item.nom_client || "",
        prenom_client: item.prenom_client || "",
        telephone: item.telephone || "",
        telphone_client: item.telphone_client || "",
        email_client: item.email_client || "",
        adresse: item.adresse || "",
        
        // Autres champs optionnels
        canale_acquisition: item.canale_acquisition || "",
        informations_complementaires: item.informations_complementaires || "",
        date_de_reception: moment().format("YYYY-MM-DDTHH:mm:ss"),
        
        // Champs potentiellement manquants
        montant_total_apres_remise: parseFloat(String(item.montant_total_apres_remise || item.montant_total)),
        
        // Produits
        produits: products,
      };

      // Si c'est un gérant, ajouter le champ gerant
      if (item.user?.proprietaire) {
        newOrderData.gerant = item.user.id;
      }

      console.log("📦 Données de la nouvelle commande:", newOrderData);
      console.log("📝 Détail des produits:", products);
      console.log("🏷️ Statut de la commande:", newOrderData.statut);
      console.log("✅ Confirmation client:", newOrderData.confirmation_client);

      // Créer la nouvelle commande (sans slug pour faire un POST)
      const res = await update({ data: newOrderData });
      
      if ("data" in res) {
        console.log("Nouvelle commande créée avec succès, suppression de l'ancienne...");
        
        // Supprimer l'ancienne commande abandonnée du backend
        try {
          console.log("🔍 Tentative de suppression de la commande abandonnée:", item.slug);
          console.log("🔗 Endpoint utilisé (transformation): /mobile/vendeur/" + sellerSlug + "/orders_not_completeds/" + item.slug + "/");
          const deleteRes = await deleteAbandonedOrder({ sellerSlug: sellerSlug!, orderSlug: item.slug });
          console.log("📡 Réponse API suppression (transformation):", deleteRes);
          if ("data" in deleteRes) {
            console.log("✅ Commande abandonnée supprimée avec succès");
          } else {
            console.error("❌ Erreur lors de la suppression:", deleteRes);
          }
        } catch (deleteError) {
          console.error("❌ Erreur lors de la suppression de la commande abandonnée:", deleteError);
          // On continue même si la suppression échoue
        }
        
        console.log("🔄 Refetch direct de la liste des commandes abandonnées...");
        // Refetch direct de la liste des commandes abandonnées (sans await pour éviter conflits)
        refetchOldOrders();
        
        console.log("✅ Liste des commandes mise à jour");
        
        // Afficher modal de succès
        setShow(true);
        
        // Auto-fermer le modal et rediriger après 2 secondes seulement
        setTimeout(() => {
          setShow(false);
          console.log(" Redirection vers les commandes...");
          // Rediriger vers les commandes (pas panier abandonné)
          router.replace("/(tabs)/(orders)");
        }, 2000);
      } else {
        const { error } = res as any;
        console.error("Erreur API:", error);
        if (error?.data?.message) {
          toast(error.data.message, true);
        } else if (error?.data) {
          for (let [k, v] of Object.entries(error?.data)) {
            // @ts-ignore
            const errorMsg = Array.isArray(v) ? v[0] : v;
            toast(`${k}: ${errorMsg}`, true);
          }
        } else {
          toast("Une erreur s'est produite lors de la création de la commande", true);
        }
      }
    } catch (error) {
      console.error("Erreur lors de la création de la nouvelle commande:", error);
      toast("Une erreur s'est produite lors de la création de la commande", true);
    }
  };
  const { length } = item.produits;

  return (
    <>
      <StackScreen />
      <Loader visible={isLoading1} />
      <CustomModal
        visible={show}
        onHide={() => {
          setShow(false);
          router.replace("/(tabs)/(orders)");
        }}
        type="Félicitation🎉"
        title="Transformation réussie !"
        message="✅ Nouvelle commande créée"
      />
      <CustomModal
        onHide={() => {
          setSuccessDelete(false);
          router.replace("/(tabs)/panier");
        }}
        visible={successDelete}
        type="Félicitation🎉"
        title="Suppression réussie !"
        message="🗑️ Commande supprimée avec succès"
      />
      <CustomModal
        visible={confirm}
        onHide={() => setConfirm(false)}
        type="confirmation"
        title="Confirmation"
        message="Êtes-vous sûr de vouloir supprimer cette commande ?"
        onConfirm={async () => {
          setConfirm(false);
          // Attendre que le modal de confirmation soit fermé avant de lancer la suppression
          setTimeout(async () => {
            console.log("🗑️ Suppression directe de la commande:", item.slug);
            console.log("🔗 Endpoint utilisé: /mobile/vendeur/" + sellerSlug + "/orders_not_completeds/" + item.slug + "/");
            const res = await deleteAbandonedOrder({ sellerSlug: sellerSlug!, orderSlug: item.slug });
            console.log("📡 Réponse API suppression:", res);
            if ("data" in res) {
              console.log("✅ Suppression directe réussie, invalidation des caches...");
              
              // Refetch direct de la liste des commandes abandonnées (sans await pour éviter conflits)
              console.log("🔄 Refetch direct de la liste des commandes abandonnées...");
              refetchOldOrders();
              
              console.log("🔄 Liste mise à jour pour suppression directe");
              setSuccessDelete(true);
              
              // Redirection immédiate après suppression réussie
              setTimeout(() => {
                setSuccessDelete(false);
                console.log(" Redirection vers panier abandonné...");
                router.replace("/(tabs)/panier");
              }, 1500);
            } else {
              console.error("❌ Échec de la suppression directe:", res);
            }
          }, 300); // Délai pour s'assurer que le modal est fermé
        }}
        confirmText="Confirmer"
        cancelText="Annuler"
      />
      <HeaderButtons
        cancelButtonText="Retour"
        confirmButtonText="Nouvelle commande"
        onPressCancel={() => {
          router.back();
        }}
        onPressConfirm={() => {
          createNewOrder();
        }}
        confirmButtonProps={{
          loading: isLoading,
          disabled: isLoading,
        }}
        confirmButtonBackground={colors.success}
        leftTitle="Détail"
      />
      <ScrollView
        contentContainerStyle={{ padding: 10, backgroundColor: "#FFF" }}
      >
        <InfosClient item={item} />
        <BoldText semibold my={15} fz={15}>
          Informations commande
        </BoldText>
        <FdbView style={{ borderRadius: 5 }} bg="#F7F7F7" px={10} py={20}>
          <FdbView row ai="center" jc="space-between">
            <BoldText fz={16}>{item.code_commande}</BoldText>
          </FdbView>
          <FdbView row ai="center" jc="space-between">
            <BoldText mt={5}>
              {length} Article{length > 1 ? "s" : ""}
            </BoldText>
            <NormalText my={5}>{moment(item.created_at).fromNow()}</NormalText>
          </FdbView>
          {!!item.adresse && (
            <FdbView row ai="center" jc="space-between">
              <BoldText semibold mt={5}>
                Adresse de livraison
              </BoldText>
              <NormalText ta="right" flex ml={10} my={5}>
                {item.adresse}
              </NormalText>
            </FdbView>
          )}
          {!!item.telephone && (
            <FdbView row ai="center" jc="space-between">
              <BoldText semibold mt={5}>
                N° Téléphone
              </BoldText>
              <NormalText ta="right" flex ml={10} my={5}>
                {item.telephone}
              </NormalText>
            </FdbView>
          )}
          <FdbView row ai="center" jc="space-between">
            <BoldText semibold mt={5}>
              Total
            </BoldText>
            <BoldText my={5}>
              {formatAmount(item.montant_total_apres_remise)}
            </BoldText>
          </FdbView>
        </FdbView>
        <BoldText semibold my={15} fz={15}>
          Paiement
        </BoldText>
        <FdbView mb={10} row ai="center" jc="space-between">
          {PAYMENT_METHODS.map((c) => {
            const checked = c.type === item.mode_de_paiement;
            return (
              <FdbView
                bg="#EEE"
                mx={2}
                style={{ borderRadius: 5 }}
                key={c.type}
                flex
              >
                <FdbView ai="center" my={5}>
                  <AnimatableOpacity visible={checked} hiddenOpacity={0.2}>
                    <MyIcon
                      name={checked ? "check-circle" : "minus-circle"}
                      color={colors.primary}
                      type="antdesign"
                      size={32}
                    />
                  </AnimatableOpacity>
                  <Image
                    source={c.icon}
                    style={{ width: 50, height: 50, marginTop: 3 }}
                    resizeMode="contain"
                  />
                </FdbView>
              </FdbView>
            );
          })}
        </FdbView>

        <BoldText semibold my={15} fz={15}>
          Produit{length > 1 ? "s" : ""}
        </BoldText>
        <DisplayProducts items={item.produits} />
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
      </ScrollView>
    </>
  );
};

export default () => {
  const colors = useTc();
  const { item } = useOrder();
  if (item) {
    return <DetailOrder item={item} />;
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
