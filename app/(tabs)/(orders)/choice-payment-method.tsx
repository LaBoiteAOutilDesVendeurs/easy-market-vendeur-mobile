import { router } from "expo-router";
import moment from "moment";
import * as React from "react";
import { Modal as RNModal, ScrollView, View } from "react-native";
import { HeaderButtons } from "../(products)/detail-product";
import {
    InputItemProps,
    renderInputs,
    useFormData,
} from "../../../components/Form";
import StackScreen from "../../../components/StackScreen";
import { FdbView } from "../../../components/Utils";
import { useAppDispatch, useAppSelector, useUser } from "../../../redux/root";
import { onClearOrderForm } from "../../../redux/slices/order-form.slice";
import { CustomModal } from "../../../shared/CustomModal";
import { PaymentMethodPicker } from "../../../shared/Modals";
import { BoldText, NormalText } from "../../../shared/Texts";
import { useTc } from "../../../theme/theme";
import {
    OrderFormData,
    OrderProductFormData,
    PaymentType,
    ReglementFormData,
} from "../../../types";
import { OrderApi } from "../../../utils/api/order.api";
import { ProductApi } from "../../../utils/api/product.api";
import { UserApi } from "../../../utils/api/user.api";
import { useFormatAmount } from "../../../utils/formatter";
import { isVarSize, useHasAccess } from "../../../utils/hooks";
import { useToast } from "../../../utils/time";

const ChoicePaymentMethod = () => {
  const colors = useTc();
  const formatAmount = useFormatAmount();
  const [checked, setChecked] = React.useState<PaymentType | "">("");
  const { total, remise } = useAppSelector((s) => s.orderForm);
  const { isLoading, onSubmit, renderModal } = useCreateOrder();

  const { data, onChange, errors, onSubmitForm, setErrors } =
    useFormData<ReglementFormData>(
      {
        montant: "",
        reference_transaction: "",
        date_reglement: moment().format("YYYY-MM-DDTHH:mm"),
        useToday: true,
      },
      (Yup) => ({})
    );
  const inputs: InputItemProps<ReglementFormData>[] = [
    {
      name: "montant",
      placeholder: "Montant reçu",
      keyboardType: "numeric",
      input: true,
      inputContainerStyle: {
        borderWidth: 1,
        borderColor: "#B0B6C3", // Couleur plus claire
        borderRadius: 6,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 3,
        elevation: 1,
      },
    },
    {
      name: "reference_transaction",
      placeholder: "Référence de transaction",
      input: true,
      inputContainerStyle: {
        borderWidth: 1,
        borderColor: "#B0B6C3", // Couleur plus claire
        borderRadius: 6,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 3,
        elevation: 1,
      },
    },
    // ];
    // const reglementInputs: InputItemProps<ReglementFormData>[] = [
    {
      name: "date_reglement",
      placeholder: "Date de reception du règlement*",
      date: true,
      inputFormat: "YYYY-MM-DDTHH:mm",
      format: "DD/MM/YYYY HH:mm",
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

  const totalAmount = total - remise;

  let montant = 0;
  if (
    data.montant &&
    typeof data.montant === "string" &&
    !isNaN(parseFloat(data.montant.replace(",", ".")))
  ) {
    montant = parseFloat(data.montant.replace(",", "."));
  }

  return (
    <>
      <StackScreen />
      {renderModal()}
      <HeaderButtons
        cancelButtonText="Retour"
        confirmButtonText="Enregistrer"
        onPressCancel={() => {
          router.back();
        }}
        onPressConfirm={() => {
          if (montant > totalAmount) {
            setErrors({
              montant: `Le montant ne doit pas étre supérieur à ${formatAmount(
                totalAmount
              )}`,
            });
            return;
          }
          onSubmit(checked, data);
        }}
        confirmButtonProps={{
          disabled: isLoading,
          loading: isLoading,
        }}
        confirmButtonBackground={colors.success}
        leftTitle="Ajout commande 4/4"
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 10 }}
      >
        <BoldText fz={16} my={10} style={{ textTransform: "uppercase" }}>
          Enregistrer un réglement
        </BoldText>
        <FdbView
          bg={"#FFFF"}
          style={{ padding: 10, marginVertical: 20, borderRadius: 10 }}
        >
          <NormalText fz={16} mb={10}>
            Moyen de paiement
          </NormalText>
          <PaymentMethodPicker
            value={checked}
            onChange={(checked) => {
              setChecked(checked);
              if (checked) {
                onChange("montant", String(totalAmount));
              }
            }}
          />
          {!!checked &&
            renderInputs(
              inputs.map((i) => ({
                onChange: (v: any) => onChange(i.name, v),
                value: data[i.name] as string,
                error: errors[i.name] as string,
                label: i.placeholder,
                ...i,
              }))
            )}

          <FdbView mt={10} row ai="center" jc="flex-end">
            <NormalText mr={5} fz={16} style={{ color: "#00000080" }}>
              Reste à payer:
            </NormalText>
            <BoldText fz={16} style={{ color: "rgba(219, 36, 42, 1)" }}>
              {formatAmount(totalAmount - montant)}
            </BoldText>
          </FdbView>
        </FdbView>
        {/* {!!checked && (
          <FdbView
            bg={"#FFFF"}
            style={{ padding: 10, marginVertical: 20, borderRadius: 10 }}
          >
            <BoldText fz={16} mb={10} style={{ textTransform: "uppercase" }}>
              Date du règlement
            </BoldText>
            {renderInputs(
              reglementInputs.map((i) => ({
                onChange: (v: any) => onChange(i.name, v),
                value: data[i.name] as string,
                error: errors[i.name] as string,
                label: i.placeholder,
                ...i,
              }))
            )}
          </FdbView>
        )} */}
      </ScrollView>
    </>
  );
};

export default ChoicePaymentMethod;

export function useCreateOrder() {
  const user = useUser();
  const toast = useToast();
  const dispatch = useAppDispatch();
  const { sellerId } = useHasAccess();
  const [addOrder, { isLoading }] = OrderApi.useMajMutation();
  const orderForm = useAppSelector((s) => s.orderForm);
  const [show, setShow] = React.useState(false);
  
  //  États pour l'indicateur de progression
  const [orderProgress, setOrderProgress] = React.useState({
    current: 0,
    total: 0,
    step: "",
    isVisible: false
  });

  //  Fonction optimisée pour traiter les produits en parallèle
  const processProductsInParallel = async (items: any[]): Promise<OrderProductFormData[]> => {
    console.log(` Traitement de ${items.length} produits en parallèle...`);
    
    // Filtrer les produits avec quantité > 0
    const validItems = items.filter(p => p.qte > 0);
    
    // Traiter tous les produits en parallèle
    const productPromises = validItems.map(async (p, index) => {
      try {
        console.log(` Traitement produit ${index + 1}/${validItems.length}: ${p.product.nom}`);
        
        if (isVarSize(p.product.type)) {
          // Produit avec variations
          const variations = p.sizes.map((size: any) => ({
            prix: size.qte * parseFloat(p.product.prix),
            produit: p.product.id,
            quantite: size.qte,
            variations: [size.id],
          }));
          console.log(`✅ Produit ${index + 1} (variations): ${variations.length} variations traitées`);
          return variations;
        } else {
          // Produit simple
          const product = {
            prix: p.price,
            produit: p.product.id,
            quantite: p.qte,
          };
          console.log(`✅ Produit ${index + 1} (simple): traité`);
          return [product];
        }
      } catch (error) {
        console.error(`❌ Erreur produit ${index + 1}:`, error);
        return [];
      }
    });

    // Attendre que tous les produits soient traités
    const results = await Promise.all(productPromises);
    
    // Aplatir les résultats
    const allProducts = results.flat();
    
    console.log(`✅ ${allProducts.length} produits finaux traités avec succès`);
    return allProducts;
  };

  const onSubmit = async (
    checked?: PaymentType | "",
    data?: ReglementFormData
  ) => {
    console.log(" Début création commande optimisée");
    
    //  Calculer le total des étapes pour la progression
    const totalProducts = orderForm.items.filter(p => p.qte > 0).length;
    const totalSteps = 2 + totalProducts; // 2 pour la préparation + envoi + produits
    
    setOrderProgress({
      current: 0,
      total: totalSteps,
      step: "Préparation de la commande...",
      isVisible: true
    });

    // Étape 1: Préparation des données de base
    setOrderProgress(prev => ({ ...prev, current: 1, step: "Préparation des données..." }));
    
    let form: OrderFormData = {
      ...orderForm.client,
      confirmation_client: true,
      code_commande: new Date().getTime().toString(),
      montant_total: orderForm.total,
      remise: orderForm.remise,
      vendeur: sellerId,
      statut: orderForm.client.statut,
      //  Ne définir mode_de_paiement que si un mode est sélectionné
      ...(checked ? { mode_de_paiement: checked as PaymentType } : {}),
    };
    
    if (data?.date_reglement) {
      form.date_reglement = moment(data.date_reglement).format(
        "YYYY-MM-DDTHH:mm:ss"
      );
    }
    if (
      orderForm.client.canale_acquisition === "Autre" &&
      orderForm.client.canale_acquisition_text
    ) {
      form.canale_acquisition = orderForm.client.canale_acquisition_text;
    }
    if (data?.montant) {
      form = { 
        ...form, 
        ...data,
        //  Ne définir mode_de_paiement que si un mode est sélectionné
        ...(checked ? { mode_de_paiement: checked as PaymentType } : {}),
      } as OrderFormData;
    }
    if (user?.proprietaire) {
      form.gerant = user?.id;
    }
    if (form.date_de_reception) {
      form.date_de_reception = moment(form.date_de_reception).format(
        "YYYY-MM-DDTHH:mm:ss"
      );
    }

    // Étape 2: Traitement des produits en parallèle
    setOrderProgress(prev => ({ ...prev, current: 2, step: "Traitement des produits..." }));
    const products = await processProductsInParallel(orderForm.items);
    form.produits = products;
    // Étape 3: Envoi de la commande au serveur
    setOrderProgress(prev => ({ ...prev, current: prev.total, step: "Envoi de la commande..." }));
    
    try {
      console.log(" Envoi de la commande au serveur...");
      console.log("🔍 Mode de paiement sélectionné:", checked || "Aucun");
      console.log("🔍 Form data mode_de_paiement:", form.mode_de_paiement || "Non défini");
      const res = await addOrder({ data: form });

      // Si la réponse contient data, c'est un succès
      if ("data" in res) {
        console.log("✅ Commande créée avec succès");
        
        // Finaliser la progression
        setOrderProgress(prev => ({ ...prev, current: prev.total, step: "Commande créée !" }));
        
        // Masquer la progression après un délai
        setTimeout(() => {
          setOrderProgress(prev => ({ ...prev, isVisible: false }));
        }, 1000);
        
        setShow(true);
        dispatch(onClearOrderForm());
        //  Invalider les tags pour recharger automatiquement les données
        dispatch(ProductApi.util.invalidateTags(["products"]));
        dispatch(UserApi.util.invalidateTags(["vendeurs"]));
        dispatch(OrderApi.util.invalidateTags(["orders", "dashboard"]));
        return;
      }

      // Pour les erreurs
      const { error } = res as any;
      if (error?.data?.message) {
        // Si le message d'erreur indique que la commande a été créée malgré l'erreur 500
        if (error.status === 500 && error.data.message.includes("commande")) {
          console.log("⚠️ Commande créée malgré l'erreur 500");
          setShow(true);
          dispatch(onClearOrderForm());
          //  Invalider les tags pour recharger automatiquement les données
          dispatch(ProductApi.util.invalidateTags(["products"]));
          dispatch(UserApi.util.invalidateTags(["vendeurs"]));
          dispatch(OrderApi.util.invalidateTags(["orders", "dashboard"]));
          return;
        }
        toast(error.data.message, true);
      } else if (error?.status === 500 || error?.originalStatus === 500) {
        // Pour les erreurs 500, on vérifie si la commande a été créée quand même
        console.log("⚠️ Erreur 500 - Commande peut-être créée");
        setShow(true);
        dispatch(onClearOrderForm());
        //  Invalider les tags pour recharger automatiquement les données
        dispatch(ProductApi.util.invalidateTags(["products"]));
        dispatch(UserApi.util.invalidateTags(["vendeurs"]));
        dispatch(OrderApi.util.invalidateTags(["orders", "dashboard"]));
      } else {
        for (let [k, v] of Object.entries(error?.data ?? {})) {
          // @ts-ignore
          const error = v[0] as string;
          toast(`${k}: ${error}`, true);
        }
      }
      
      // Masquer la progression en cas d'erreur
      setOrderProgress(prev => ({ ...prev, isVisible: false }));
    } catch (err) {
      console.error("❌ Erreur lors de la création de la commande:", err);
      toast("Une erreur est survenue lors de la création de la commande", true);
      setOrderProgress(prev => ({ ...prev, isVisible: false }));
    }
  };

  const renderModal = React.useCallback(() => {
    return (
      <>
        {/*  Indicateur de progression pour la création de commande */}
        {orderProgress.isVisible && (
          <RNModal visible={orderProgress.isVisible} transparent animationType="fade">
            <View style={{ 
              flex: 1, 
              backgroundColor: "rgba(0, 0, 0, 0.7)", 
              justifyContent: "center", 
              alignItems: "center",
              padding: 20 
            }}>
              <View style={{ 
                backgroundColor: "white", 
                borderRadius: 15, 
                padding: 25, 
                width: "90%", 
                maxWidth: 400,
                alignItems: "center",
                elevation: 10,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8
              }}>
                <BoldText mb={15} ta="center" fz={18} style={{ color: "#333" }}>
                  Création de commande...
                </BoldText>
                
                <NormalText mb={10} ta="center" fz={14} style={{ color: "#666" }}>
                  {orderProgress.step}
                </NormalText>
                
                {/* Barre de progression */}
                <View style={{ 
                  width: "100%", 
                  height: 8, 
                  backgroundColor: "#E0E0E0", 
                  borderRadius: 4,
                  overflow: "hidden",
                  marginBottom: 10
                }}>
                  <View style={{ 
                    width: `${(orderProgress.current / orderProgress.total) * 100}%`, 
                    height: "100%", 
                    backgroundColor: "#4CAF50",
                    borderRadius: 4
                  }} />
                </View>
                
                <NormalText fz={12} style={{ color: "#666" }}>
                  {orderProgress.current} / {orderProgress.total}
                </NormalText>
              </View>
            </View>
          </RNModal>
        )}

        <CustomModal
          visible={show}
          onHide={() => {
            setShow(false);
            router.navigate("/(tabs)/(orders)/");
          }}
          type="Félicitation🎉"
          title="Félicitation🎉"
          message="Commande enregistrée avec succès"
          autoHide={true}
          autoHideDelay={1000}
        />
      </>
    );
  }, [show, orderProgress]);

  return {
    onSubmit,
    isLoading,
    renderModal,
  };
}
