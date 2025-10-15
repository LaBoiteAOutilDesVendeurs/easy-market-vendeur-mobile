import { Button, ButtonProps, Image } from "@rneui/themed";
import { router } from "expo-router";
import moment from "moment";
import * as React from "react";
import {
    ActivityIndicator,
    ScrollView,
    TouchableOpacity,
} from "react-native";
import StackScreen from "../../../components/StackScreen";
import { FdbView } from "../../../components/Utils";
import { DIMENSIONS } from "../../../constants/constants";
import { CustomModal, useCustomModal } from "../../../shared/CustomModal";
import Loader from "../../../shared/Loader";
import {
    ErrorIcon,
    isSeuilVariationReached,
    SeuilAlert,
} from "../../../shared/Modals";
import { ProductDetailSkeleton } from "../../../shared/Skeletons";
import { Slides } from "../../../shared/Slides";
import SwitchOnline from "../../../shared/SwitchOnline";
import { BoldText, NormalText } from "../../../shared/Texts";
import { LeftHeaderIcon } from "../../../shared/header";
import { useTc, useThemeColors } from "../../../theme/theme";
import { Picture, Product } from "../../../types";
import { ApiUrl } from "../../../utils/api/URL";
import { ProductApi, useProduct } from "../../../utils/api/product.api";
import { formatDecial, useFormatAmount } from "../../../utils/formatter";
import {
    getPromoPrice,
    getPromotionFormProduct,
    isTablet,
    isVarSize,
    useHasAccess,
} from "../../../utils/hooks";

const DetailProduct = ({
  item,
  fromCat,
}: {
  item: Product;
  fromCat?: boolean;
}) => {
  const { stock_management } = useHasAccess();
  const isDesktop = isTablet();
  const formatAmount = useFormatAmount();
  const [updateProduct, { isLoading: updating }] = ProductApi.useMajMutation();
  const [confirm, setConfirm] = React.useState(false);
  const [confirmUnarchive, setConfirmUnarchive] = React.useState(false);
  const [update, { isLoading: isLoading1 }] = ProductApi.useMajMutation();
  
  // Optimisation des performances : mémorisation des calculs coûteux
  const promo = React.useMemo(() => getPromotionFormProduct(item), [item]);
  const oldPrice = React.useMemo(() => parseFloat(String(item.prix)), [item.prix]);
  const newPrice = React.useMemo(() => 
    promo ? getPromoPrice(oldPrice, promo.taux) : oldPrice,
    [promo, oldPrice]
  );
  const [deleteProduct, { isLoading }] = ProductApi.useDeleteMutation();

  // Modals custom
  const { showSuccess, showError, renderModal } = useCustomModal();

  let images = (
    item.type === "taille_unique"
      ? item.images
      : item.variations.reduce(
          (acc, cur) => [...acc, ...(cur.images ?? [])],
          [] as Picture[]
        )
  ).map((i) => ApiUrl + i.image);

  if (images.length === 0) {
    images = [require("../../../assets/icon.png")];
  }

  return (
    <>
      <StackScreen />
      <FdbView flex>
        {item.is_archived && (
          <HeaderButtons
            cancelButtonText="Déarchiver"
            confirmButtonText="Supprimer"
            onPressCancel={() => setConfirmUnarchive(true)}
            onPressConfirm={() => setConfirm(true)}
            leftTitle="Détail"
          />
        )}
        {!item.is_archived && (
          <HeaderButtons
            cancelButtonText="Archiver"
            confirmButtonText="Modifier"
            onPressCancel={() => setConfirm(true)}
            onPressConfirm={() => {
              if (fromCat) {
                router.navigate(
                  `/(tabs)/(categories)/update-product-category?slug=${item.slug}`
                );
              } else {
                router.navigate(
                  `/(tabs)/(products)/update-product?slug=${item.slug}`
                );
              }
            }}
            leftTitle="Détail"
          />
        )}

        <FdbView
          style={{ flex: 1, flexDirection: isDesktop ? "row" : "column" }}
        >
          {stock_management && <SeuilAlert small={false} item={item} />}

          <Loader visible={updating} title="Mise à jour en cours..." />
          <Loader visible={isLoading || isLoading1} />
          {renderModal()}

          {/* Suppression (quand archivé) */}
          {item.is_archived && (
            <>
              <CustomModal
                visible={confirm}
                onHide={() => setConfirm(false)}
                title="Confirmation"
                type="confirmation"
                message="Êtes-vous sûr de vouloir supprimer ce produit ?"
                onConfirm={async () => {
                  setConfirm(false);
                  try {
                    setTimeout(async () => {
                      try {
                        const res = await deleteProduct(item.slug);
                        if ("data" in res) {
                          setTimeout(() => {
                            showSuccess(
                              "Produit supprimé avec succès",
                              "Félicitation🎉",
                              true
                            );
                            setTimeout(() => {
                              try {
                                router.back();
                              } catch (error) {
                                console.log("Navigation après suppression:", error);
                              }
                            }, 1000);
                          }, 500);
                        } else {
                          const { data } = res.error as any;
                          let message =
                            "Une erreur est survenue lors de la suppression";
                          if (data?.message) message = data.message;
                          showError(message, "Erreur");
                        }
                      } catch (error) {
                        showError(
                          "Une erreur est survenue lors de la suppression",
                          "Erreur"
                        );
                      }
                    }, 300);
                  } catch (error) {
                    showError(
                      "Une erreur est survenue lors de la suppression",
                      "Erreur"
                    );
                  }
                }}
              />

              <CustomModal
                visible={confirmUnarchive}
                onHide={() => setConfirmUnarchive(false)}
                type="confirmation"
                title="Confirmation"
                message="Êtes-vous sûr de vouloir déarchiver ce produit ?"
                onConfirm={async () => {
                  setConfirmUnarchive(false);
                  setTimeout(async () => {
                    try {
                      const res = await update({
                        slug: item.slug,
                        data: { is_archived: false },
                      });
                      if ("data" in res) {
                        showSuccess(
                          "Produit déarchivé avec succès",
                          "Félicitation🎉",
                          true
                        );
                      } else {
                        showError("Erreur lors du déarchivage", "Erreur");
                      }
                    } catch (error) {
                      showError("Erreur lors du déarchivage", "Erreur");
                    }
                  }, 1000);
                }}
              />
            </>
          )}

          {/* Archivage (quand actif) */}
          {!item.is_archived && (
            <CustomModal
              visible={confirm}
              onHide={() => setConfirm(false)}
              type="confirmation"
              title="Confirmation"
              message="Êtes-vous sûr de vouloir archiver ce produit ?"
              onConfirm={async () => {
                setConfirm(false);
                setTimeout(async () => {
                  try {
                    const res = await update({
                      slug: item.slug,
                      data: { is_archived: true },
                    });
                    if ("data" in res) {
                      showSuccess(
                        "Produit archivé avec succès",
                        "Félicitation🎉",
                        true
                      );
                    } else {
                      showError("Erreur lors de l'archivage", "Erreur");
                    }
                  } catch (error) {
                    showError("Erreur lors de l'archivage", "Erreur");
                  }
                }, 1000);
              }}
            />
          )}

          {isDesktop && (
            <FdbView style={{ width: DIMENSIONS.width / 2.5 }}>
              <Slides images={images} />
            </FdbView>
          )}

          {/* Infos produit */}
          <FdbView flex bg="#FBF9F9">
            <ScrollView
              contentContainerStyle={{
                paddingVertical: 15,
                paddingHorizontal: 10,
              }}
            >
              {!isDesktop && <Slides images={images} />}

              <BoldText flex my={10} fz={18}>
                {item.nom}
              </BoldText>

              <Section title="Prix">
                <SectionRow title="Prix" value={formatAmount(item.prix)} />
                {!!promo && (
                  <>
                    <SectionRow
                      title="Promotion"
                      value={`${promo.titre} | (-${promo.taux}%)`}
                    />
                    <SectionRow
                      title="Prix promotion"
                      value={formatAmount(getPromoPrice(item.prix, promo.taux))}
                    />
                  </>
                )}
                <SectionRow
                  title="Coût de revient"
                  isLast
                  value={formatAmount(item.cout_de_revient)}
                />
              </Section>

              <Section title="Détails Stock">
                {item.type === "taille_unique" && stock_management && (
                  <RowStock
                    stock={formatDecial(item.stock)}
                    seuil={item.seuil}
                    isLast
                    stock_management
                  />
                )}

                {isVarSize(item.type) &&
                  item.variations.map((size, index) => (
                    <RowStock
                      key={size.id}
                      seuil={size.seuil}
                      stock={formatDecial(size.quantite)}
                      taille={size.taille}
                      color={size.couleur}
                      isLast={item.variations.length === index + 1}
                      hasError={isSeuilVariationReached(size)}
                      stock_management={stock_management}
                    />
                  ))}
              </Section>

              <Section title="STATUT">
                <SectionRow
                  title="Nouvelle commande"
                  value={formatDecial(item.nb_nouvelle_commande ?? 0)}
                />
                <SectionRow
                  title="En cours de traitement"
                  value={formatDecial(item.nb_en_cours_de_traitement ?? 0)}
                />
                <SectionRow
                  title="En cours de livraison"
                  value={formatDecial(item.nb_en_cours_de_livraison ?? 0)}
                />
                <SectionRow
                  title="Livré"
                  value={formatDecial(item.nb_livree ?? 0)}
                />
                <SectionRow
                  title="Nombre de ventes (payées)"
                  isLast
                  value={formatDecial(item.nbfoisvendu)}
                />
              </Section>

              <FdbView mt={5} mb={15} row ai="center" jc="space-between">
                <SwitchOnline
                  value={item.est_en_avant}
                  onValueChange={(value) =>
                    updateProduct({
                      slug: item.slug,
                      data: { est_en_avant: value },
                    })
                  }
                />
              </FdbView>

              <Section title="Catégorie">
                <SectionRow
                  isLast={!item.sous_categorie}
                  title="Catégorie"
                  value={
                    typeof item.categorie === "object"
                      ? item.categorie?.nom
                      : (item as any)?.categorie_nom ?? "—"
                  }
                />
                {!!item.sous_categorie && (
                  <SectionRow
                    isLast
                    title="Sous catégorie"
                    value={
                      typeof item.sous_categorie === "object"
                        ? item.sous_categorie?.nom
                        : (item as any)?.sous_categorie_nom ?? "—"
                    }
                  />
                )}
              </Section>

              <Section title="Description">
                <NormalText>{item.description}</NormalText>
              </Section>

              <FdbView pt={20} pb={10}>
                <SectionRow
                  title="Date de création"
                  value={moment(item.created_at).format("DD MMMM YYYY")}
                  isLast
                />
                <SectionRow
                  title="Date de dernière modification"
                  value={
                    moment(item.updated_at).isSame(moment(item.created_at))
                      ? "Aucune modification"
                      : moment(item.updated_at).format("DD MMMM YYYY")
                  }
                  isLast
                />
              </FdbView>
            </ScrollView>
          </FdbView>
        </FdbView>
      </FdbView>
    </>
  );
};

function Section({
  title,
  children,
}: React.PropsWithChildren & { title: string }) {
  return (
    <FdbView
      style={{
        padding: 10,
        borderRadius: 5,
        backgroundColor: "#FFF",
        marginBottom: 15,
      }}
    >
      <NormalText
        style={{
          fontStyle: "italic",
          textTransform: "uppercase",
          marginBottom: 15,
          color: "#999999",
          fontWeight: "300",
          fontSize: 15,
          fontFamily: "Montserrat",
        }}
      >
        {title}
      </NormalText>
      {children}
    </FdbView>
  );
}

function SectionRow({
  title,
  value,
  isLast,
}: {
  title: string;
  value: string | number;
  isLast?: boolean;
}) {
  return (
    <>
      <FdbView
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <NormalText>{title}</NormalText>
        <BoldText style={{ fontSize: 18 }}>{value}</BoldText>
      </FdbView>
      <FdbView my={15}>
        {!isLast && (
          <FdbView
            style={{ height: 0.5, backgroundColor: "#B1B1B1", width: "100%" }}
          />
        )}
      </FdbView>
    </>
  );
}

export default ({ fromCat }: { fromCat?: boolean }) => {
  const colors = useTc();
  const { item, isLoading, error } = useProduct();
  
  console.log("🔍 ProductDetail - isLoading:", isLoading, "item:", !!item, "error:", !!error);
  
  // Afficher le skeleton pendant le chargement
  if (isLoading) {
    console.log("🔍 ProductDetail - Affichage du skeleton");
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
            <ProductDetailSkeleton />
          </ScrollView>
        </FdbView>
      </>
    );
  }
  
  // Afficher l'erreur si pas de slug ou erreur de chargement
  if (error || !item) {
    console.log("🔍 ProductDetail - Affichage de l'erreur");
    return (
      <>
        <StackScreen />
        <FdbView flex ai="center" jc="center" bg="#FFF">
          <BoldText ta="center" color={colors.error}>
            {error ? "Erreur lors du chargement du produit" : "Produit introuvable"}
          </BoldText>
        </FdbView>
      </>
    );
  }
  
  console.log("🔍 ProductDetail - Affichage du contenu");
  return <DetailProduct fromCat={fromCat} item={item} />;
};

type HeaderButtonsProps = {
  cancelButtonBackground?: string;
  cancelButtonText?: string;
  onPressCancel: () => void;
  onPressConfirm: () => void;
  confirmButtonBackground?: string;
  confirmButtonText?: string;
  saveButtonBackground?: string;
  leftTitle: string;
  confirmButtonProps?: ButtonProps;
  cancelButtonProps?: ButtonProps;
  hideConfirmButton?: boolean;
  showBackButton?: boolean;
  showDupliquerButton?: boolean;
  onPressDupliquer?: () => void;
  buttonOrder?: "normal" | "reverse";
};

export function HeaderButtons({
  leftTitle,
  cancelButtonBackground = "#FFF",
  cancelButtonText = "Annuler",
  confirmButtonBackground = "#05365F",
  saveButtonBackground = "#20DF7F",
  confirmButtonText = "Confirmer",
  hideConfirmButton,
  onPressCancel,
  onPressConfirm,
  confirmButtonProps,
  cancelButtonProps,
  showBackButton = true,
  showDupliquerButton = false,
  onPressDupliquer,
  buttonOrder = "normal", // Par défaut, ordre normal
}: HeaderButtonsProps) {
  confirmButtonBackground = "#05365F";
  saveButtonBackground = "#20DF7F";
  const colors = useThemeColors();
  return (
    <FdbView
      row
      ai="center"
      jc="space-between"
      px={10}
      py={12}
      bg="#FFF"
      style={{ borderBottomLeftRadius: 10, borderBottomRightRadius: 10 }}
    >
      {showBackButton && (
        <TouchableOpacity
          style={{ flexDirection: "row", alignItems: "center", flex: 1 }}
          onPress={() => {
            router.back();
          }}
        >
          <LeftHeaderIcon color="#000" onPress={undefined} size={20} />
          <BoldText numberOfLines={1} flex ml={10} fz={14} semibold={false}>
            {leftTitle}
          </BoldText>
        </TouchableOpacity>
      )}

      <FdbView
        row
        ai="center"
        jc={showBackButton ? undefined : "flex-start"}
        flex={showBackButton ? undefined : 1}
      >
        {/* Bouton Annuler/Retour */}
        <Button
          onPress={onPressCancel}
          buttonStyle={{
            backgroundColor: cancelButtonBackground,
            height: undefined,
            paddingHorizontal: 20,
            paddingVertical: 8,
          }}
          containerStyle={{
            borderRadius: 10,
            borderWidth: 1,
            borderColor: colors.error,
          }}
          titleStyle={{
            color: colors.error,
            fontSize: 12,
            fontFamily: "Montserrat",
          }}
          title={cancelButtonText}
          {...cancelButtonProps}
        />

        {showDupliquerButton && onPressDupliquer && (
          <>
            <FdbView mx={2.5} />
            <Button
              onPress={onPressDupliquer}
              titleStyle={{
                color: "#FFF",
                fontSize: 12,
                fontFamily: "Montserrat",
              }}
              buttonStyle={{
                backgroundColor: "#20DF7F",
                height: undefined,
                paddingHorizontal: 20,
                paddingVertical: 8,
              }}
              containerStyle={{
                borderRadius: 10,
                borderColor: "#20DF7F",
                borderWidth: 1,
              }}
              title="Dupliquer"
            />
          </>
        )}

        {!hideConfirmButton && (
          <>
            <FdbView mx={2.5} />
            <Button
              onPress={onPressConfirm}
              titleStyle={{
                color: confirmButtonProps?.disabled ? "#999" : "#FFF",
                fontSize: 12,
                fontFamily: "Montserrat",
              }}
              buttonStyle={{
                backgroundColor: confirmButtonProps?.disabled
                  ? "#E0E0E0"
                  : confirmButtonBackground || saveButtonBackground,
                height: undefined,
                paddingHorizontal: 25,
                paddingVertical: 8,
                opacity: confirmButtonProps?.disabled ? 0.6 : 1,
              }}
              containerStyle={{
                borderRadius: 10,
                borderColor: confirmButtonProps?.disabled
                  ? "#E0E0E0"
                  : confirmButtonBackground || saveButtonBackground,
                borderWidth: 1,
              }}
              title={confirmButtonText}
              {...confirmButtonProps}
            />
          </>
        )}
      </FdbView>
    </FdbView>
  );
}

function RowStock({
  taille,
  stock,
  color,
  seuil,
  stock_management,
  isLast,
  hasError,
}: {
  taille?: string;
  seuil: string;
  color?: string;
  stock: string | number;
  stock_management?: boolean;
  isLast?: boolean;
  hasError?: boolean;
}) {
  const colorItem = color ? (
    <FdbView
      ml={5}
      style={{
        width: 20,
        height: 12,
        borderWidth: 1,
        borderColor: "#000",
        marginRight: 5,
      }}
      bg={color}
    />
  ) : null;

  const hasTaille = taille || color;

  return (
    <>
      <FdbView row ai="center" jc="space-between">
        {hasTaille && (
          <FdbView style={{ flexDirection: "row", alignItems: "center" }}>
            {colorItem}
            {!!taille && <NormalText>{taille}</NormalText>}
          </FdbView>
        )}

        {stock_management && (
          <FdbView
            row
            ai="center"
            flex
            jc={hasTaille ? "center" : "flex-start"}
          >
            <Image
              source={require("../../../assets/icons/stock.png")}
              style={{ width: 18, height: 18 }}
              resizeMode="contain"
            />
            <NormalText ml={5}>Stock </NormalText>
            <BoldText style={{ fontSize: 18 }}>{stock}</BoldText>
          </FdbView>
        )}

        <FdbView row ai="center">
          <Image
            source={require("../../../assets/icons/seuil _2.png")}
            style={{ width: 18, height: 18 }}
            resizeMode="contain"
          />
          <NormalText ml={5}>Seuil </NormalText>
          <BoldText style={{ fontSize: 18 }}>{seuil}</BoldText>
          {stock_management && hasError && <ErrorIcon />}
        </FdbView>
      </FdbView>

      <FdbView my={15}>
        {!isLast && (
          <FdbView
            style={{ height: 0.5, backgroundColor: "#B1B1B1", width: "100%" }}
          />
        )}
      </FdbView>
    </>
  );
}
