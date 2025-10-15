import { Button } from "@rneui/themed";
import * as DocumentPicker from "expo-document-picker";
import * as ImageManipulator from "expo-image-manipulator";
import { router, useLocalSearchParams } from "expo-router";
import * as React from "react";
import {
  Image,
  LayoutAnimation,
  Linking,
  Modal,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useAddCatModal } from "../(categories)/add-category";
import { useAddSubCatModal } from "../(categories)/add-sub-category";
import { useAddPromotionModal } from "../(modules)/add-promotion";
import {
  InputItemProps,
  renderInputs,
  useFormData,
} from "../../../components/Form";
import StackScreen from "../../../components/StackScreen";
import { FdbView, OutlineButton } from "../../../components/Utils";
import { DIMENSIONS } from "../../../constants/constants";
import { useAppDispatch, useUser } from "../../../redux/root";
import Avoiding from "../../../shared/Avoiding";
import { CustomModal, useCustomModal } from "../../../shared/CustomModal";
import { TouchableComponent } from "../../../shared/Input";
import KeyboardAwareScrollView from "../../../shared/KeyboardAwareScrollView";
import Loader from "../../../shared/Loader";
import ManualKeyboardScrollView from "../../../shared/ManualKeyboardScrollView";
import {
  ErrorModal,
  useBackHandler,
} from "../../../shared/Modals";
import MyIcon from "../../../shared/MyIcon";
import { BoldText, NormalText } from "../../../shared/Texts";
import {
  launchCameraAsync,
  launchImageLibraryAsync,
  setWebFormatModalCallback,
  WebFormatModal,
} from "../../../shared/image-picker/utils";
import { useTc, useThemeColors } from "../../../theme/theme";
import {
  ImportProductsFormData,
  Picture,
  Product,
  ProductFormData,
  VariationFormData,
} from "../../../types";
import { ApiUrl } from "../../../utils/api/URL";
import { getFile } from "../../../utils/api/common.api";
import { ProductApi } from "../../../utils/api/product.api";
import {
  getId,
  getPromotionId,
  isVarSize,
  useAllCategories,
  useAllPromotions,
  useHasAccess,
  useLazySubCategoriesByCategory,
} from "../../../utils/hooks";
import { useToast } from "../../../utils/time";
import { HeaderButtons } from "./detail-product";

const useDeleteImage = (product?: Product) => {
  const dispatch = useAppDispatch();
  const [deleteting, setDeleting] = React.useState(false);
  const [deletePic] = ProductApi.useDeleteImageMutation();

  const deleteImage = async (item: string | Picture, cb: () => void) => {
    try {
      if (typeof item === "string") {
        // Image locale - suppression immédiate
        cb();
      } else {
        // Image serveur - suppression via API
        setDeleting(true);
        const res = await deletePic(item.id);
        if ("data" in res) {
          // Succès - exécuter le callback
          cb();
          if (product) {
            dispatch(
              ProductApi.util.invalidateTags([
                "products",
                { type: "products", id: product.slug },
              ])
            );
          }
        } else {
          // Erreur - ne pas exécuter le callback
          console.error("Erreur lors de la suppression de l'image:", res);
        }
      }
    } catch (error) {
      console.error("Erreur lors de la suppression de l'image:", error);
    } finally {
      setDeleting(false);
    }
  };
  const renderLoading = () => <Loader visible={deleteting} />;
  return { renderLoading, deleteImage };
};

const useDeleteVariation = (product?: Product) => {
  const dispatch = useAppDispatch();
  const [deleteting, setDeleting] = React.useState(false);
  const [deleteVar] = ProductApi.useDeleteVariationMutation();
  
  const deleteVariation = async (item: VariationFormData, cb: () => void) => {
    try {
      if (typeof item.id !== "string") {
        // Variation locale - suppression immédiate
        cb();
      } else {
        // Variation serveur - suppression via API
        setDeleting(true);
        const res = await deleteVar(item.id);
        if ("data" in res) {
          // Succès - exécuter le callback
          cb();
          if (product) {
            dispatch(
              ProductApi.util.invalidateTags([
                "products",
                { type: "products", id: product.slug },
              ])
            );
          }
        } else {
          // Erreur - ne pas exécuter le callback
          console.error("Erreur lors de la suppression de la variation:", res);
        }
      }
    } catch (error) {
      console.error("Erreur lors de la suppression de la variation:", error);
    } finally {
      setDeleting(false);
    }
  };
  const renderLoading = () => <Loader visible={deleteting} />;
  return { renderLoading, deleteVariation };
};

type ImagesTye = (Picture | string)[];

const AddProduct = ({
  product,
  onClose,
  onSuccess,
}: {
  product?: Product;
  onClose?: () => void;
  onSuccess?: (p: Product) => void;
}) => {
  const user = useUser();
  const { data: categories } = useAllCategories();

  // Tous les produits pour vérifier doublons
  const { data: allProducts } = ProductApi.useProductsQuery({
    categorie: "",
    q: "",
    slug: user?.slug || "",
    stock: undefined,
  });

  const initialFormValues = {
    nom: "",
    description: "",
    categorie: "",
    sous_categorie: "",
    type: "taille_unique" as
      | ""
      | "taille_unique"
      | "taille_variable"
      | "taille_unique_avec_couleur",
    stock: "",
    seuil: "0",
    prix: "",
    cout_de_revient: "0",
    promotion: "",
    vendeur: user?.id,
  };

  const [catSlug, setCatSlug] = React.useState("");
  const { data: subCats, loading: loadingSubCats } =
    useLazySubCategoriesByCategory(catSlug);
  const { data: promotions } = useAllPromotions(true);

  const { category, duplicate, productData } = useLocalSearchParams<{
    category: string;
    duplicate?: string;
    productData?: string;
  }>();

  const colors = useThemeColors();
  const dispatch = useAppDispatch();
  const toast = useToast();

  const [exec] = ProductApi.useMajMutation();
  const [addVariation] = ProductApi.useMajVariationMutation();

  const { showSuccess, showError, showQuit, renderModal: renderCustomModal } =
    useCustomModal();

  const [success, setSuccess] = React.useState(false);
  const [createdProduct, setCreatedProduct] = React.useState<Product | undefined>(
    undefined
  );
  const [showErrorModal, setShowErrorModal] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [similarProducts, setSimilarProducts] = React.useState<Product[]>([]);
  const [showWebFormatModal, setShowWebFormatModalState] = React.useState(false);
  
  //  États pour l'indicateur de progression
  const [uploadProgress, setUploadProgress] = React.useState({
    current: 0,
    total: 0,
    step: "",
    isVisible: false
  });

  const getNewSize = (productType?: string): VariationFormData => ({
      images: [],
      id: Math.random() * 1000,
      active: true,
      couleur: productType === "taille_variable" ? undefined : "",
      produit: "",
      quantite: "",
      seuil: "0",
      taille: "",
  });

  const { stock_management } = useHasAccess();
  const [sizes, setSizes] = React.useState<VariationFormData[]>([getNewSize()]);
  const [images, setImages] = React.useState<ImagesTye>([]);

  // Parse duplication
  const duplicateData = React.useMemo(() => {
    if (duplicate === "true" && productData) {
      try {
        return JSON.parse(productData);
      } catch (e) {
        console.error("Erreur parsing duplicateData:", e);
        return null;
      }
    }
    return null;
  }, [duplicate, productData]);

  const { data, onChange, errors, onSubmitForm, setErrors } =
    useFormData<ProductFormData>(
      {
        nom: duplicateData?.nom || product?.nom || "",
        description: duplicateData?.description || product?.description || "",
        categorie:
          duplicateData?.categorie || product?.categorie.id || category || "",
        sous_categorie:
          duplicateData?.sous_categorie || String(getId(product?.sous_categorie) || ""),
        type: duplicateData?.type || product?.type || "taille_unique",
        stock: duplicateData?.stock
          ? String(duplicateData.stock)
          : product
          ? String(product.stock ?? "")
          : "",
        seuil: duplicateData?.seuil
          ? String(duplicateData.seuil)
          : product
          ? String(product.seuil ?? "")
          : "0",
        prix: duplicateData?.prix
          ? String(duplicateData.prix)
          : product
          ? String(product.prix)
          : "",
        cout_de_revient: duplicateData?.cout_de_revient
          ? String(duplicateData.cout_de_revient)
          : product
          ? String(product.cout_de_revient ?? 0)
          : "0",
        promotion: getPromotionId(product) || "",
        vendeur: user?.id,
      },
      (Yup) => ({
        nom: Yup.string().required().label("Nom produit"),
        description: Yup.string().label("Description"),
        categorie: Yup.string().required().label("Catégorie"),
        prix: Yup.string().required().label("Prix de vente"),
        cout_de_revient: Yup.string().required().label("Cout de revient"),
        type: Yup.string().required().label("Type d’article"),
        stock: Yup.string().test("stock", "Ce champ est obligatoire", function (value) {
            if (!stock_management) return true;
            if (this.parent.type === "taille_unique") return !!value;
            return true;
        }),
        seuil: Yup.string().test("stock", "Ce champ est obligatoire", function (value) {
            if (!stock_management) return true;
            if (this.parent.type === "taille_unique") return !!value;
            return true;
        }),
      })
    );

  // Modals add cat/subcat/promo
  const { handleShow, renderModal } = useAddCatModal((id) => {
    onChange("categorie", String(id));
  });

  const { handleShow: handleShow1, renderModal: renderModal1 } =
    useAddSubCatModal((id, catId) => {
      onChange({ categorie: String(catId), sous_categorie: String(id) });
    }, data.categorie ? String(data.categorie) : undefined);

  const { handleShow: handleShow2, renderModal: renderModal2 } =
    useAddPromotionModal((id) => {
      onChange("promotion", String(id));
    });

  // Sync catSlug for lazy subcats
  React.useEffect(() => {
    if (data.categorie) {
      const finded = categories.find((d) => d.id == data.categorie);
      setCatSlug(finded ? finded.slug : "");
    } else setCatSlug("");
  }, [categories, data.categorie]);

  // Enregistrer le callback pour le modal de formats web
  React.useEffect(() => {
    setWebFormatModalCallback(setShowWebFormatModalState);
    return () => setWebFormatModalCallback(() => {});
  }, []);

  // Charger variations existantes (update) OU duplicate variations
  // Remplace ce useEffect dans add-product.tsx
  React.useEffect(() => {
    if (product) {
      // Charger les images du produit principal
      setImages(product.images || []);
      
      setSizes(
        product.variations.map((size) => {
          return {
            id: size.slug,
            active: size.active,
            couleur: size.couleur,
            images: size.images,
            produit: product.id,
            quantite: String(size.quantite ?? ""),
            taille: size.taille,
            seuil: String(size.seuil ?? "0"),
          } as VariationFormData;
        })
      );
    } else if (duplicateData) {
      if (duplicateData.variations && duplicateData.variations.length > 0) {
        // IMPORTANT: id numérique => ce sont de NOUVELLES variations -> POST côté API
        setSizes(
          duplicateData.variations.map((variation: any, index: number) => {
            return {
              id: Date.now() + index,        // <-- **numérique, pas string**
              active: variation.active !== undefined ? variation.active : true,
              couleur: variation.couleur || undefined,
              images: variation.images || [],
              produit: 0, // sera remplacé par item.id au moment de la sauvegarde
              quantite: String(variation.quantite ?? ""),
              taille: variation.taille || "",
              seuil: String(variation.seuil ?? "0"),
            } as VariationFormData;
          })
        );
      } else {
        setSizes([getNewSize("taille_unique")]);
      }
    } else {
      setSizes([getNewSize()]);
    }
  }, [duplicateData, product]);


  // GARANTIR au moins une variation visible quand on passe en type variable
  React.useEffect(() => {
    if (isVarSize(data.type || undefined)) {
      if (!sizes || sizes.length === 0) {
        setSizes([getNewSize(data.type)]);
      }
    }
  }, [data.type]);

  // Vérifier les noms similaires en temps réel (seulement pour les nouveaux produits)
  React.useEffect(() => {
    if (!product && data.nom && data.nom.length > 2) {
      const similar = checkSimilarProductNames(data.nom);
      setSimilarProducts(similar);
    } else {
      setSimilarProducts([]);
    }
  }, [data.nom, allProducts, product]);

  const isUnique = data.type === "taille_unique";
  const isVariable = isVarSize(data.type || undefined);

  const { deleteImage, renderLoading } = useDeleteImage();
  const { deleteVariation, renderLoading: renderLoadingDelVar } =
    useDeleteVariation();

  const addRequired = (label: string, required = true) =>
    required ? (
      <NormalText>
        {label}
        <Text style={{ color: "red", fontSize: 16, fontWeight: "bold" }}>
          {" "}
          ✱
        </Text>
      </NormalText>
    ) : (
      label
    );

  const inputs: InputItemProps<ProductFormData>[] = [
    {
      name: "nom",
      placeholder: "Nom produit",
      label: addRequired("Nom produit"),
      input: true,
      inputContainerStyle: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        borderColor: !product && similarProducts.length > 0 ? "#FF6B6B" : undefined,
        borderWidth: !product && similarProducts.length > 0 ? 0 : 0,
      },
      rightIcon: !product && similarProducts.length > 0 ? (
        <MyIcon
          name="warning"
          type="antdesign"
          color="#FF6B6B"
          size={20}
        />
      ) : undefined,
    },
    {
      name: "prix",
      placeholder: "Prix de vente",
      label: addRequired("Prix de vente"),
      input: true,
      keyboardType: "numeric",
      inputContainerStyle: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
      },
    },
    {
      name: "cout_de_revient",
      placeholder: "Cout de revient",
      label: "Cout de revient",
      input: true,
      keyboardType: "numeric",
      inputContainerStyle: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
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
        elevation: 3,
      },
    },
    {
      name: "categorie",
      placeholder:
        categories.filter((c) => !c.is_archived).length === 0
          ? "Ajouter une catégorie"
          : "Choisir une catégorie",
      label: addRequired("Catégorie"),
      all: false,
      rightIconInside: false,
      inputContainerStyle: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        borderWidth: 0,
        width: "100%",
      },
      items: [
        {
          label: "Ajouter une catégorie",
          value: "add_category",
          icon: {
            name: "plus-square",
            type: "antdesign",
            color: colors.primary,
            size: 24,
          },
          noCheckbox: true,
        },
        ...categories
          .filter((c) => !c.is_archived)
          .map((c) => ({ label: c.nom, value: String(c.id) }))
          .sort((a, b) => a.label.localeCompare(b.label)),
      ],
      onChange: (value) => {
        if (value === "add_category") {
          handleShow();
          return;
        }
        onChange("categorie", value);
      },
    },
    {
      name: "sous_categorie",
      placeholder:
        subCats.filter((c) => !c.is_archived).length === 0
          ? "Ajouter une sous-catégorie"
          : "Choisir une sous-catégorie",
      label: "Sous catégorie",
      all: false,
      rightIconInside: loadingSubCats,
      inputContainerStyle: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        borderWidth: 0,
        width: "100%",
      },
      items: [
        {
          label: "Ajouter une sous-catégorie",
          value: "add_subcategory",
          icon: {
            name: "plus-square",
            type: "antdesign",
            color: colors.primary,
            size: 24,
          },
          noCheckbox: true,
        },
        ...subCats
          .filter((c) => !c.is_archived)
          .map((c) => ({ label: c.nom, value: c.id })),
      ],
      onChange: (value) => {
        if (value === "add_subcategory") {
          handleShow1();
          return;
        }
        onChange("sous_categorie", value);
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
            color: colors.primary,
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
      name: "type",
      placeholder: "Type d’article",
      all: false,
      label: "Type d’article",
      inputContainerStyle: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        borderWidth: 0,
      },
      items: [
        { label: "Article à taille unique", value: "taille_unique" },
        { label: "Article à taille variable", value: "taille_variable" },
        {
          label: "Article avec différentes couleurs",
          value: "taille_unique_avec_couleur",
        },
      ],
      onChange: (v) => {
        // quand on bascule de type → s'assurer d'avoir au moins une variation
        onChange("type", v);
        if (isVarSize(v as any) && (!sizes || sizes.length === 0)) {
          setSizes([getNewSize(v)]);
        }
      },
    },
  ];

  if (isUnique && stock_management) {
    inputs.push(
      {
      name: "stock",
      placeholder: "Stock",
        label: addRequired("Stock"),
      input: true,
      keyboardType: "numeric",
      inputContainerStyle: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
      },
      },
      {
      name: "seuil",
      placeholder: "Seuil",
      label: "Seuil",
      input: true,
      keyboardType: "numeric",
      inputContainerStyle: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
      },
      }
    );
  }

  //  Cache pour éviter les conversions répétées des mêmes images
  const imageCache = React.useRef<Map<string, any>>(new Map());

  //  Fonction optimisée pour traiter les images en parallèle avec cache
  const processImagesInParallel = async (images: ImagesTye): Promise<any[]> => {
    if (!images || images.length === 0) return [];
    
    console.log(` Traitement de ${images.length} images en parallèle...`);
    
    // Traiter toutes les images en parallèle
    const imagePromises = images.map(async (img, index) => {
      try {
        if (typeof img === "string") {
          // Vérifier le cache d'abord
          if (imageCache.current.has(img)) {
            console.log(`📊 Image ${index + 1} trouvée dans le cache`);
            return imageCache.current.get(img);
          }
          
          console.log(`📊 Conversion image ${index + 1} (string) en fichier...`);
          const file = await getFile(img);
          if (file) {
            // Mettre en cache pour éviter les conversions répétées
            imageCache.current.set(img, file);
            console.log(`✅ Image ${index + 1} convertie et mise en cache`);
            return file;
          } else {
            console.log(`❌ Échec conversion image ${index + 1}`);
            return null;
          }
        } else if (typeof img === "object" && img !== null) {
          // ⚠️ Image existante (objet avec id, slug, etc.)
          // Ne PAS l'envoyer au backend lors d'une modification
          // Le backend conservera automatiquement les images existantes
          console.log(`📊 Image ${index + 1} (objet existant) - ignorée lors de l'envoi`);
          return null; // Retourner null pour filtrer cette image
        } else {
          console.log(`📊 Image ${index + 1} (autre type) prête`);
          return img;
        }
      } catch (error) {
        console.error(`❌ Erreur traitement image ${index + 1}:`, error);
        return null;
      }
    });

    // Attendre que toutes les images soient traitées
    const processedImages = await Promise.all(imagePromises);
    
    // Filtrer les images null (échecs de conversion + images existantes)
    const validImages = processedImages.filter(img => img !== null);
    
    console.log(`✅ ${validImages.length}/${images.length} nouvelles images traitées`);
    return validImages;
  };

  //  Fonction addProduct optimisée
  const addProduct = async (
    { promotion, ...data }: ProductFormData,
    images: ImagesTye
  ) => {
    console.log(" Début sauvegarde produit optimisée");
    console.log(`📊 Images: ${images?.length || 0}, Variations: ${sizes.length}`);

    // On clone pour pouvoir ajuster le payload
    const payload: any = { ...data };

    // IMPORTANT : si produit à variations, ne pas envoyer de stock/seuil au niveau "produit"
    if (isVarSize(payload.type as Product["type"])) {
      delete payload.stock;
      delete payload.seuil;
    }

    const nf = new FormData();

    // ⚠️ Envoyer explicitement promotion (même si null/vide) pour la modification
    if (product?.slug) {
      // Modification : toujours envoyer le champ promotion
      nf.append("promotion", promotion as any);
    } else {
      // Création : envoyer seulement si définie
      if (promotion) {
        nf.append("promotion", promotion as any);
      }
    }

    // Renseigner les champs (après nettoyage ci-dessus)
    for (let [k, v] of Object.entries(payload)) {
      // Exclure promotion (déjà géré) et images (géré séparément)
      if (k !== "promotion" && k !== "images") {
        nf.append(k, v as string);
      }
    }

    // Par défaut, description = nom si vide
    if (!payload.description) {
      nf.append("description", payload.nom as string);
    }

    // Images seulement pour "taille_unique" (les variations gèrent leurs images ensuite)
    if (payload.type === "taille_unique" && images && images.length > 0) {
      console.log(" Traitement des images pour taille_unique en parallèle...");
      const processedImages = await processImagesInParallel(images);
      
      // Ajouter toutes les images traitées au FormData
      processedImages.forEach((img, index) => {
        nf.append("images", img as any);
        console.log(`📎 Image ${index + 1} ajoutée au FormData`);
      });
    }

    // Création / mise à jour du produit
    console.log(" Envoi du produit au serveur...");
    const res = await exec({ data: nf, slug: product?.slug });

    console.log("✅ Produit sauvegardé avec succès");
    return res;
  };

  //  Fonction optimisée pour traiter les variations en parallèle
  const addProductVariation = async (variationData: VariationFormData) => {
    console.log(" Traitement variation optimisée:", variationData);
    
    // Extraire id et créer une copie pour éviter les mutations
    const { id, ...data } = variationData;
    
    // Déterminer si c'est une mise à jour (slug string) ou une création
    const slug = typeof id === "string" ? id : undefined; // POST si undefined
    const nf = new FormData();

    for (let [k, v] of Object.entries(data)) {
      if (k === "images") {
        const imgs = v as ImagesTye;
        if (imgs && imgs.length > 0) {
          console.log(` Traitement de ${imgs.length} images pour la variation en parallèle...`);
          
          // Traiter toutes les images de la variation en parallèle
          const processedImages = await processImagesInParallel(imgs);
          
          // Ajouter toutes les images traitées au FormData
          processedImages.forEach((img, index) => {
            nf.append("images", img as any);
            console.log(`📎 Image variation ${index + 1} ajoutée au FormData`);
          });
        }
      } else {
        if (k === "couleur") {
          const val = typeof v === "string" ? v.trim() : v;
          if (!slug) {
            // CRÉATION: ne pas envoyer couleur si vide
            if (!val) {
              continue;
            }
          } else {
            // MISE À JOUR: envoyer explicitement "" pour supprimer la couleur
            if (!val) {
              nf.append(k, "");
              continue;
            }
          }
          nf.append(k, val as string);
          continue;
        }
        nf.append(k, v as string);
      }
    }
    
    console.log(" Envoi variation au serveur...");
    const result = await addVariation({ data: nf, slug });
    console.log("✅ Variation sauvegardée avec succès");
    return result;
  };

  // Fonction pour vérifier les noms similaires
  const checkSimilarProductNames = (productName: string) => {
    if (!productName || !allProducts?.results) return [];
    
    const normalizedName = productName.toLowerCase().trim();
    return allProducts.results.filter((p: Product) => {
      if (p.id === product?.id || p.is_archived) return false;
      
      const existingName = p.nom.toLowerCase().trim();
      
      // Vérification exacte
      if (existingName === normalizedName) return true;
      
      // Vérification de similarité très stricte - seulement les noms identiques
      // On ne considère comme similaires que les noms exactement identiques
      return false;
    });
  };

  const onSubmit = React.useCallback(
    async (data: ProductFormData) => {
      // Vérifier les noms similaires seulement pour les nouveaux produits
      if (!product) {
        const similarProducts = checkSimilarProductNames(data.nom || "");
        if (similarProducts.length > 0) {
        setShowErrorModal(true);
        return;
        }
      }

      setLoading(true);
      
      //  Calculer le total des étapes pour la progression
      const totalImages = images.length;
      const totalVariations = isVarSize(data.type as Product["type"]) ? sizes.length : 0;
      const totalSteps = 1 + totalImages + totalVariations; // 1 pour le produit + images + variations
      
      setUploadProgress({
        current: 0,
        total: totalSteps,
        step: "Préparation...",
        isVisible: true
      });

      // Étape 1: Sauvegarde du produit principal
      setUploadProgress(prev => ({ ...prev, current: 1, step: "Sauvegarde du produit..." }));
      const res = await addProduct(data, images);
      
      console.log("📊 Résultat de addProduct:", res);
      console.log("📊 'data' in res:", "data" in res);
      console.log("📊 res.data:", res.data);
      console.log("📊 'error' in res:", "error" in res);
      console.log("📊 Type de res:", typeof res);
      console.log("📊 Clés de res:", Object.keys(res));
      
      // Vérifier s'il y a une erreur explicite
      if ("error" in res) {
        console.log("❌ Erreur détectée dans la réponse:", res.error);
      }
      
      if ("data" in res && res.data) {
        const item = res.data as Product;
        setCreatedProduct(item);

        // ➜ Enregistrer/mettre à jour les variations si type variable (EN PARALLÈLE)
        if (item && data.type && isVarSize(data.type as Product["type"])) {
          console.log(` Sauvegarde de ${sizes.length} variations en parallèle...`);
          setUploadProgress(prev => ({ ...prev, step: `Sauvegarde de ${sizes.length} variations...` }));
          
          // Traiter toutes les variations en parallèle
          const variationPromises = sizes.map(async (size, index) => {
            console.log(` Traitement variation ${index + 1}/${sizes.length}...`);
            try {
              const result = await addProductVariation({ ...size, produit: item.id });
              console.log(`✅ Variation ${index + 1} sauvegardée avec succès`);
              
              // Mettre à jour la progression
              setUploadProgress(prev => ({ 
                ...prev, 
                current: prev.current + 1,
                step: `Variation ${index + 1}/${sizes.length} sauvegardée`
              }));
              
              return result;
            } catch (error) {
              console.error(`❌ Erreur variation ${index + 1}:`, error);
              throw error;
            }
          });

          // Attendre que toutes les variations soient traitées
          try {
            await Promise.all(variationPromises);
            console.log("✅ Toutes les variations sauvegardées avec succès");
          } catch (error) {
            console.error("❌ Erreur lors de la sauvegarde des variations:", error);
            // On continue même si une variation échoue
          }
        }

        if (product) {
          dispatch(
            ProductApi.util.invalidateTags([
              "products",
              { type: "products", id: product.slug },
            ])
          );
        } else {
          dispatch(ProductApi.util.invalidateTags(["products"]));
          
          // Reset uniquement lors de la CRÉATION (pas lors de la modification)
          onChange(initialFormValues);
          setImages([]);
          setSizes([getNewSize(data.type)]);
          
          //  Nettoyer le cache des images
          imageCache.current.clear();
          console.log("🧹 Cache des images nettoyé");
        }
        
        // Finaliser la progression
        setUploadProgress(prev => ({ ...prev, current: prev.total, step: "Terminé !" }));
        
        console.log("✅ Produit sauvegardé avec succès");
        console.log("🎉 Affichage du modal de succès...");
        
        // Afficher le modal de succès AVANT de masquer la progression
        setSuccess(true);
        
        // Masquer la progression après un délai pour laisser le temps au modal de s'afficher
        setTimeout(() => {
          setUploadProgress(prev => ({ ...prev, isVisible: false }));
        }, 500);
      } else {
        const { error } = res as any;
        if (error?.data?.message) {
          toast(error.data.message, true);
        } else {
          if (error.status === 500 || error.originalStatus) {
            toast("Une erreur de serveur est survenue", true);
          } else {
            const errs: any = {};
            if (error?.data && typeof error.data === 'object') {
              for (let [k, v] of Object.entries(error.data)) {
                const eMsg = (v as any)[0] as string;
                if (inputs.map((i) => i.name).includes(k as any)) {
                  errs[k] = eMsg;
                } else {
                  toast(`${k}: ${eMsg}`, true);
                }
              }
            }
            setErrors(errs);
          }
        }
        setUploadProgress(prev => ({ ...prev, isVisible: false }));
      }
      setLoading(false);
    },
    [data, images, sizes, allProducts, product]
  );

  const onPressConfirm = () => {
    onSubmitForm((data) => {
      if (isVarSize(data.type || undefined)) {
        for (let s of sizes) {
          let cond = s.taille && s.seuil;
          if (stock_management) cond = cond && s.quantite;
          if (data.type === "taille_unique_avec_couleur") {
            cond = s.seuil && s.quantite && s.couleur;
          }
          if (!cond) {
            toast(
              `Vous devez impérativement fournir des variations de votre produit (Taille,${
                data.type === "taille_unique_avec_couleur" ? "Couleur" : ""
              }${stock_management ? ",Stock" : ""},Seuil)`,
              true
            );
            return;
          }
        }
      }
      onSubmit(data);
    });
  };

  const { render, setChanged } = useBackHandler((ok) => {
    if (ok) {
      onPressConfirm();
    } else {
      router.back();
    }
  });

  return (
    <>
      {!onClose && <StackScreen />}
      {renderModal()}
      {renderModal1()}
      {renderModal2()}
      {render()}
      {renderLoading()}
      {renderLoadingDelVar()}
      
      {/* Modal pour les formats web */}
      {WebFormatModal({ 
        visible: showWebFormatModal, 
        onClose: () => setShowWebFormatModalState(false) 
      })}
      
      {/*  Indicateur de progression pour les uploads */}
      {uploadProgress.isVisible && (
        <Modal visible={uploadProgress.isVisible} transparent animationType="fade">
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
                Sauvegarde en cours...
              </BoldText>
              
              <NormalText mb={10} ta="center" fz={14} style={{ color: "#666" }}>
                {uploadProgress.step}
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
                  width: `${(uploadProgress.current / uploadProgress.total) * 100}%`, 
                  height: "100%", 
                  backgroundColor: "#4CAF50",
                  borderRadius: 4
                }} />
              </View>
              
              <NormalText fz={12} style={{ color: "#666" }}>
                {uploadProgress.current} / {uploadProgress.total}
              </NormalText>
            </View>
          </View>
        </Modal>
      )}

      <CustomModal
        visible={success}
        onHide={() => {
          console.log("🔄 Modal fermé - Redirection en cours...");
          console.log("📊 product:", product ? "existe (modification)" : "n'existe pas (création)");
          console.log("📊 onSuccess:", onSuccess ? "existe" : "n'existe pas");
          console.log("📊 onClose:", onClose ? "existe" : "n'existe pas");
          
          setSuccess(false);
          
          if (onSuccess) {
            try {
              console.log("🔄 Appel de onSuccess avec:", createdProduct);
              onSuccess(createdProduct as Product);
            } catch (e) {
              console.error("❌ Erreur lors de l'appel de onSuccess:", e);
            }
          }
          
          if (onClose) {
            console.log("🔄 Appel onClose");
            onClose();
          } else {
            if (product) {
              console.log("🔄 Redirection vers l'écran détail du produit:", product.slug);
              // Remplacer l'écran de modification par la liste, puis naviguer vers le détail
              // Cela garantit que le bouton retour du détail revient à la liste
              router.replace("/(tabs)/(products)"); // Remplacer par la liste
              setTimeout(() => {
                router.push(`/(tabs)/(products)/detail-product?slug=${product.slug}`);
              }, 100); // Petit délai pour laisser le temps à la navigation de se terminer
            } else {
              console.log("🔄 Redirection vers l'écran liste des produits");
              router.replace("/(tabs)/(products)");
            }
          }
        }}
        type="Félicitation🎉"
        title="Félicitation🎉"
        message={`Produit ${product ? "modifié" : "ajouté"} avec succès`}
        autoHide={true}
        autoHideDelay={1000}
      />

      <CustomModal
        visible={showErrorModal}
        onHide={() => setShowErrorModal(false)}
        type="error"
        title="Attention!"
        message={`Un produit avec un nom similaire existe déjà. Veuillez choisir un nom différent pour éviter la confusion.`}
        autoHide={true}
        autoHideDelay={3000}
      />

      <HeaderButtons
        cancelButtonText="Annuler"
        confirmButtonText="Enregistrer"
        saveButtonBackground={colors.success}
        onPressCancel={() => {
          if (onClose) onClose();
          else router.back();
        }}
        onPressConfirm={() => {
          setChanged(false);
          onPressConfirm();
        }}
        confirmButtonProps={{ 
          loading: loading, 
          disabled: loading || (!product && similarProducts.length > 0)
        }}
        leftTitle={`${product ? "Modifier" : "Ajouter"} un produit`}
        // Intervertir les positions : Enregistrer à droite, Annuler à gauche
        buttonOrder="reverse"
      />

      <Avoiding behavior="height">
        <FdbView flex bg="#F2F2F2">
          <ManualKeyboardScrollView
            contentContainerStyle={{ padding: 15, paddingBottom: 30 }}
            enableAutoScroll={false}
          >
            {inputs.map((i, index) => {
              const inputProps = {
                onChange: (v: any) => {
                  if (i.name === "categorie") {
                    onChange({ categorie: v, sous_categorie: "" });
                  } else {
                    onChange(i.name, v);
                  }
                  setChanged(true);
                },
                value: data[i.name] as string,
                error: errors[i.name] as string,
                ...i,
              };

              return (
                <FdbView key={i.name}>
                  {renderInputs([inputProps])}
                </FdbView>
              );
            })}

            {isUnique && (
              <FdbView>
                <NormalText mt={5}>Ajouter des images</NormalText>
                <UniqueSizeImagePicker
                  {...{
                    images,
                    setImages: (images) => {
                      setImages(images);
                      setChanged(true);
                    },
                  }}
                />
                <Images
                  {...{ images }}
                  onDelete={(item) => {
                    deleteImage(item, () => {
                      setImages((old) => old.filter((f) => f !== item));
                    });
                  }}
                />
              </FdbView>
            )}

            {isVariable && (
              <FdbView mt={10}>
                {sizes.map((s) => (
                  <ProductSizeItem
                    key={s.id}
                    colors={sizes
                      .map((c) => c.couleur)
                      .filter((c) => !!c) as string[]}
                    item={s}
                    onDelete={() => {
                      deleteVariation(s, () => {
                        setSizes((old) => old.filter((i) => i !== s));
                      });
                    }}
                    type={data.type}
                    enableDelete={sizes.length > 1}
                    onChange={(key, val) => {
                      setChanged(true);
                      setSizes((old) => {
                        const newVal = [...old];
                        const index = old.indexOf(s);
                        newVal[index] = { ...newVal[index], [key]: val };
                        return newVal;
                      });
                    }}
                  />
                ))}

                <FdbView my={10} row ai="center" jc="space-between">
                  <TouchableComponent
                    onPress={() => {
                      const last = sizes[sizes.length - 1];
                      const newSize = {
                        ...last,
                        id: Math.random() * 1000,
                        images: [...(last.images || [])],
                        // Important: pas de couleur par défaut lors de la duplication
                        couleur: "" as string | undefined,
                      };
                      setSizes((old) => [...old, newSize]);
                      setChanged(true);
                    }}
                  >
                    <FdbView row ai="center">
                      <Image
                        source={require("../../../assets/icons/copie.png")}
                        resizeMode="cover"
                      />
                      <BoldText semibold ml={5}>Dupliquer</BoldText>
                    </FdbView>
                  </TouchableComponent>

                  <TouchableComponent
                    onPress={() => {
                      setSizes((old) => [...old, getNewSize(data.type)]);
                      setChanged(true);
                    }}
                  >
                    <FdbView row ai="center">
                      <Image
                        source={require("../../../assets/icons/add.png")}
                        resizeMode="cover"
                      />
                      <BoldText semibold ml={5}>
                        Ajouter une{" "}
                        {data.type === "taille_variable"
                          ? "Taille"
                          : "Couleur"}
                      </BoldText>
                    </FdbView>
                  </TouchableComponent>
                </FdbView>
              </FdbView>
            )}
          </ManualKeyboardScrollView>
        </FdbView>
      </Avoiding>
    </>
  );
};

export default AddProduct;

/** ------------------ Variations UI ------------------ */

type ProductSizeItemProps = {
  item: VariationFormData;
  onChange: (key: keyof VariationFormData, value: string) => void;
  enableDelete: boolean;
  onDelete: () => void;
  colors: string[];
  type?: Product["type"] | "";
};

export function ProductSizeItem({
  item,
  onChange,
  onDelete,
  enableDelete,
  colors: allColors,
  type,
}: ProductSizeItemProps) {
  const { stock_management } = useHasAccess();
  const { deleteImage, renderLoading } = useDeleteImage();
  const [confirm, setConfirm] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const colors = useTc();
  const [collapsed, setCollapsed] = React.useState(false);
  const images = item.images;
  const setImages = (images: ImagesTye) => onChange("images" as any, images as any);

  const addRequired = (label: string, required = true) =>
    required ? (
      <NormalText>
        {label}
        <Text style={{ color: "red", fontSize: 16, fontWeight: "bold" }}>
          {" "}
          ✱
        </Text>
      </NormalText>
    ) : (
      label
    );

  const handleConfirmDelete = React.useCallback(async () => {
    if (isDeleting) return;
    
    try {
      setIsDeleting(true);
      
      // Fermer le modal immédiatement
      setConfirm(false);
      
      // Attendre que le modal soit complètement fermé et le thread UI soit libre
      await new Promise(resolve => {
        if (Platform.OS === 'ios') {
          setTimeout(resolve, 300); // Plus de temps pour iOS
        } else {
          setTimeout(resolve, 150);
        }
      });
      
      // Exécuter la suppression de manière sécurisée
      onDelete();
    } catch (error) {
      console.error("Erreur lors de la suppression de la variation:", error);
    } finally {
      setIsDeleting(false);
    }
  }, [isDeleting, onDelete]);

  let inputs: InputItemProps<VariationFormData>[] = [
    { name: "taille", label: addRequired("Taille"), placeholder: "Taille", input: true },
    {
      name: "couleur",
      label: "Couleur",
      placeholder: "Couleur",
      color: true,
      colors: allColors,
      inputContainerStyle: { borderWidth: 0, borderColor: "transparent" },
    },
  ];

  if (stock_management) {
    inputs = [
      ...inputs,
      { name: "quantite", label: addRequired("Stock"), placeholder: "Stock", input: true, keyboardType: "numeric" },
      { name: "seuil", label: "Seuil", placeholder: "Seuil", input: true, keyboardType: "numeric" },
    ];
  }

  if (type === "taille_unique_avec_couleur") {
    inputs = inputs.filter((i) => i.name !== "taille");
  }

  return (
    <>
      {renderLoading()}
      <CustomModal
        visible={confirm && !isDeleting}
        onHide={() => {
          if (!isDeleting) {
            setConfirm(false);
          }
        }}
        title="Confirmation"
        message="Êtes-vous sûr de vouloir supprimer cette taille ? Cette action est irréversible."
        type="confirmation"
        onConfirm={handleConfirmDelete}
      />

      <FdbView
        my={5}
        bg={collapsed ? "#FFF" : "rgba(247, 143, 6, 0.06)"}
        px={10}
        py={10}
        style={{
          borderRadius: 5,
          borderWidth: 1,
          borderColor: "rgba(0, 0, 0, 0.22)",
        }}
      >
        <FdbView row ai="center">
          {renderInputs(
            inputs.map((i) => ({
              onChange: (v: any) => onChange(i.name, v),
              value: item[i.name] as string,
              label: i.placeholder,
              inputStyle: { fontSize: 12 },
              rightIcon: undefined,
              minHeight: 50,
              maxHeight: 50,
              inputContainerStyle: { paddingHorizontal: 5 },
              viewStyle: { flex: 1, marginHorizontal: 3 },
              ...i,
            }))
          )}

          <FdbView style={{ position: "absolute", top: 0, right: 0 }}>
            <MyIcon
              onPress={() => {
                setCollapsed((old) => !old);
                LayoutAnimation.configureNext(LayoutAnimation.Presets.linear);
              }}
              name={!collapsed ? "up" : "down"}
              type="antdesign"
            />
          </FdbView>
        </FdbView>

        {collapsed && <NormalText mt={5}>{images?.length} Photos</NormalText>}

        <FdbView style={{ overflow: "hidden" }}>
          {!collapsed && (
            <FdbView>
              <NormalText mt={5}>Ajouter des images</NormalText>
              <UniqueSizeImagePicker isVariable {...{ images, setImages }} />
              <Images
                {...{ images }}
                onDelete={(it) => {
                  deleteImage(it, () => {
                    if (images) setImages(images.filter((x) => x !== it));
                  });
                }}
              />
            </FdbView>
          )}
        </FdbView>

        {enableDelete && (
          <FdbView ai="center" my={5}>
            <MyIcon
              onPress={() => {
                if (!isDeleting) {
                  if (typeof item.id !== "string") onDelete();
                  else setConfirm(true);
                }
              }}
              name="trash-2"
              type="feather"
              color={colors.error}
            />
          </FdbView>
        )}
      </FdbView>
    </>
  );
}

export type UniqueSizeImagePickerProps = {
  images?: ImagesTye;
  setImages: (image: ImagesTye) => void;
  isVariable?: boolean;
};
export function UniqueSizeImagePicker({
  images = [],
  setImages,
  isVariable,
}: UniqueSizeImagePickerProps) {
  // Fonction pour sélectionner des fichiers HEIC
  const handleFilePicker = async () => {
    try {
      console.log('📁 Ouverture du sélecteur de fichiers (tous formats supportés)...');
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'image/*', 
          'image/heic', 
          'image/heif', 
          'image/jpeg', 
          'image/png',
          'image/tiff',
          'image/x-tiff',
          'image/bmp',
          'image/x-windows-bmp',
          'image/gif',
          'image/x-canon-cr2', // RAW Canon
          'image/x-nikon-nef',  // RAW Nikon
          'image/x-sony-arw',   // RAW Sony
          'image/x-adobe-dng',  // RAW Adobe
        ],
        copyToCacheDirectory: true,
        multiple: false,
      });

      console.log('📄 Résultat du sélecteur:', result);

      if (result.canceled || !result.assets || result.assets.length === 0) {
        console.log('❌ Sélection de fichier annulée ou aucun fichier sélectionné');
        return;
      }

      const file = result.assets[0];
      console.log('📄 Fichier sélectionné:', {
        name: file.name,
        mimeType: file.mimeType,
        size: file.size,
        uri: file.uri?.substring(0, 50) + '...'
      });

      // Vérifier si le format nécessite une conversion en JPEG
      const fileName = file.name?.toLowerCase() || '';
      const needsConversion = 
        fileName.includes('.heic') || 
        fileName.includes('.heif') ||
        fileName.includes('.tiff') ||
        fileName.includes('.tif') ||
        fileName.includes('.bmp') ||
        fileName.includes('.raw') ||
        fileName.includes('.cr2') ||
        fileName.includes('.nef') ||
        fileName.includes('.arw') ||
        fileName.includes('.dng') ||
        file.mimeType === 'image/heic' ||
        file.mimeType === 'image/heif' ||
        file.mimeType === 'image/tiff' ||
        file.mimeType === 'image/x-tiff' ||
        file.mimeType === 'image/bmp' ||
        file.mimeType === 'image/x-windows-bmp' ||
        file.mimeType?.includes('raw');

      console.log('🔍 Détection format:', { needsConversion, fileName: file.name, mimeType: file.mimeType });

      let finalUri = file.uri;
      if (needsConversion || Platform.OS === 'android') {
        console.log('🔄 Conversion de l\'image en JPEG...');
        try {
          const manipResult = await ImageManipulator.manipulateAsync(
            file.uri,
            [], // Pas de manipulation, juste conversion
            {
              compress: 0.9,
              format: ImageManipulator.SaveFormat.JPEG,
            }
          );
          finalUri = manipResult.uri;
          console.log('✅ Image convertie avec succès:', finalUri.substring(0, 50) + '...');
        } catch (error) {
          console.error('❌ Erreur lors de la conversion:', error);
          console.log('⚠️ Utilisation de l\'URI original sans conversion');
          // En cas d'erreur de conversion, utiliser l'URI original
          finalUri = file.uri;
        }
      } else {
        console.log('ℹ️ Pas de conversion nécessaire');
      }

      console.log('📸 Ajout de l\'image à la liste...');
      setImages([...images, finalUri]);
      console.log('✅ Image ajoutée avec succès!');
    } catch (error) {
      console.error('❌ Erreur lors de la sélection du fichier:', error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      const errorStack = error instanceof Error ? error.stack?.substring(0, 200) : undefined;
      console.error('❌ Détails de l\'erreur:', {
        message: errorMessage,
        stack: errorStack
      });
    }
  };

  return (
    <FdbView my={10} row ai="center">
      <CamIcon
        onPress={() =>
          launchImageLibraryAsync({
            allowsMultipleSelection: true,
            allowsEditing: false,
          }).then((res) => {
            if (!res?.canceled && res?.assets) {
              setImages([...images, ...res.assets.map((a) => a.uri)]);
            }
          })
        }
        isVariable={!!isVariable}
        title="Galerie"
        icon={require("../../../assets/icons/image.png")}
      />
      {Platform.OS !== "web" && (
        <>
          <FdbView mx={5} />
          <CamIcon
            onPress={() =>
              launchCameraAsync().then((res) => {
                if (!res?.canceled && res?.assets) {
                  setImages([...images, res.assets[0].uri]);
                }
              })
            }
            isVariable={!!isVariable}
            title="Camera"
            icon={require("../../../assets/icons/camera.png")}
          />
        </>
      )}
      {Platform.OS === "android" && (
        <>
          <FdbView mx={5} />
          <CamIcon
            onPress={handleFilePicker}
            isVariable={!!isVariable}
            title="Fichiers"
            icon={require("../../../assets/icons/file.png")}
          />
        </>
      )}
    </FdbView>
  );
}

function CamIcon({
  isVariable,
  icon,
  onPress,
  title,
}: {
  isVariable: boolean;
  icon: number;
  onPress: () => void;
  title: string;
}) {
  const ICON_SIZE = DIMENSIONS.width * 0.1;
  return (
    <FdbView style={{ borderRadius: 5 }} flex bg="#FFF" ai="center" jc="center" py={isVariable ? 10 : 20}>
      <TouchableComponent onPress={onPress}>
        <FdbView {...(isVariable ? { row: true, ai: "center" } : { ai: "center" })}>
          <Image source={icon} style={{ width: ICON_SIZE, height: ICON_SIZE }} resizeMode="contain" />
          <BoldText mt={isVariable ? 0 : 3} ml={!isVariable ? 0 : 5} fz={13} semibold>
            {title}
          </BoldText>
        </FdbView>
      </TouchableComponent>
    </FdbView>
  );
}

export type ImagesProps = {
  images?: ImagesTye;
  onDelete: (item: string | Picture) => void;
};
function Images({ images, onDelete }: ImagesProps) {
  const [confirm, setConfirm] = React.useState<Picture | string>();
  const [isDeleting, setIsDeleting] = React.useState(false);
  
  const handleConfirmDelete = React.useCallback(async () => {
    if (!confirm || isDeleting) return;
    
    try {
      setIsDeleting(true);
      const imageToDelete = confirm;
      
      // Fermer le modal immédiatement
      setConfirm(undefined);
      
      // Attendre que le modal soit complètement fermé et le thread UI soit libre
      await new Promise(resolve => {
        if (Platform.OS === 'ios') {
          setTimeout(resolve, 300); // Plus de temps pour iOS
        } else {
          setTimeout(resolve, 150);
        }
      });
      
      // Exécuter la suppression de manière sécurisée
      onDelete(imageToDelete);
    } catch (error) {
      console.error("Erreur lors de la suppression de l'image:", error);
    } finally {
      setIsDeleting(false);
    }
  }, [confirm, isDeleting, onDelete]);
  
  return (
    <>
      <CustomModal
        visible={!!confirm && !isDeleting}
        onHide={() => {
          if (!isDeleting) {
            setConfirm(undefined);
          }
        }}
        title="Confirmation"
        message="Êtes-vous sûr de vouloir supprimer cette image ? Cette action est irréversible."
        type="confirmation"
        onConfirm={handleConfirmDelete}
      />
      <FdbView row ai="center" style={{ flexWrap: "wrap" }}>
        {images?.map((i, index) => (
          <ImgItem
            onDelete={() => {
              if (!isDeleting) {
                if (typeof i === "string") {
                  onDelete(i);
                } else {
                  setConfirm(i);
                }
              }
            }}
            key={index}
            image={i}
          />
        ))}
      </FdbView>
    </>
  );
}

function ImgItem({
  image,
  onDelete,
}: {
  image: string | Picture;
  onDelete: () => void;
}) {
  const colors = useTc();
  const SIZE = DIMENSIONS.width * 0.2;
  return (
    <FdbView my={5} mx={SIZE * 0.07}>
      <FdbView
        style={{ width: SIZE, height: SIZE, borderRadius: 5, overflow: "hidden" }}
      >
        <Image
          source={{
            uri: typeof image === "string" ? image : ApiUrl + image.image,
          }}
          style={{ width: SIZE, height: SIZE }}
          resizeMode="cover"
        />
      </FdbView>
      <FdbView style={{ position: "absolute", top: 5, right: 5 }}>
        <MyIcon
          {...{
            name: "trash-2",
            type: "feather",
            color: colors.error,
            onPress: onDelete,
          }}
        />
      </FdbView>
    </FdbView>
  );
}

/** ------------------ Modal Import Produits (inchangé fonctionnel) ------------------ */

export function useImportProductsModal() {
  // … (garde ton implémentation existante — inchangé dans cette version)
  // NOTE: si tu veux que je te renvoie aussi ce hook au complet, dis-le moi
  // et je te renverrai la même version que tu as collée (elle était OK).
  // Fonction complète d'importation de produits
  const user = useUser();
  const [message, setMessage] = React.useState("Produits importés avec succès");
  const { data: categories } = useAllCategories();
  const [fileName, setFileName] = React.useState("");
  const [catSlug, setCatSlug] = React.useState("");
  const colors = useTc();
  const { data: subCats, loading: loadingSubCats } = useLazySubCategoriesByCategory(catSlug);
  const { data: promotions } = useAllPromotions(true);
  const dispatch = useAppDispatch();
  const toast = useToast();
  const [exec, { isLoading }] = ProductApi.useImportMutation();
  const [success, setSuccess] = React.useState(false);
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(false), Platform.OS === "ios" ? 2000 : 1500);
      return () => clearTimeout(timer);
    }
  }, [success]);

  const { data, onChange, errors, onSubmitForm, setErrors } = useFormData<ImportProductsFormData>(
    {
      categorie: "",
      fichier: "",
      promotion: "",
      sous_categorie: "",
      vendeur: user?.id as number,
    },
    (Yup) => ({
      fichier: Yup.string().required().label("Fichier"),
      categorie: Yup.string().required().label("Catégorie"),
    })
  );

  const { handleShow: handleShow0, renderModal: renderModal0 } = useAddCatModal(
    (id) => {
      onChange("categorie", String(id));
      setTimeout(() => handleShow(), Platform.OS === "ios" ? 200 : 50);
    },
    () => setTimeout(() => handleShow(), Platform.OS === "ios" ? 200 : 50),
    () => handleClose()
  );

  const { handleShow: handleShow1, renderModal: renderModal1 } = useAddSubCatModal(
    (id, catId) => {
      onChange({ categorie: String(catId), sous_categorie: String(id) });
      setTimeout(() => handleShow(), Platform.OS === "ios" ? 200 : 50);
    },
    data.categorie,
    () => setTimeout(() => handleShow(), Platform.OS === "ios" ? 200 : 50),
    () => handleClose()
  );

  React.useEffect(() => {
    if (data.categorie) {
      const finded = categories.find((d) => String(d.id) == data.categorie);
      setCatSlug(finded ? finded.slug : "");
    } else {
      setCatSlug("");
    }
  }, [categories, data.categorie]);

  const onSubmit = React.useCallback(async (data: ImportProductsFormData) => {
    try {
      const fd = new FormData();
      for (let [k, v] of Object.entries(data)) {
        if (k === "fichier") {
          const file = await getFile(v as any);
          fd.append(k, file as any);
        } else {
          fd.append(k, v as any);
        }
      }
      const res = await exec(fd);
      if ("data" in res) {
        dispatch(ProductApi.util.invalidateTags(["products"]));
        setMessage(res.data?.message || "Produits importés avec succès");
        setSuccess(true);
        handleClose();
      } else {
        const { error } = res as any;
        if (error?.data?.message) {
          toast(error.data.message, true);
        } else if (error.status === 500 || error.originalStatus) {
          toast("Une erreur de serveur est survenue", true);
        } else {
          const errors: any = {};
          for (let [k, v] of Object.entries(error?.data || {})) {
            const errorMessage = (v as any)[0] as string;
            if (inputs.some((i) => i.name === k)) {
              errors[k] = errorMessage;
            } else {
              toast(`${k}: ${errorMessage}`, true);
            }
          }
          setErrors(errors);
        }
      }
    } catch (catchError) {
      console.error("Exception:", catchError);
      if (catchError instanceof Error && catchError.message.includes('base64')) {
        toast("Erreur lors du traitement du fichier. Veuillez sélectionner un autre fichier.", true);
      } else {
        toast("Une erreur inattendue s'est produite", true);
      }
    }
  }, []);

  const inputs: InputItemProps<ImportProductsFormData>[] = [
    {
      name: "fichier",
      placeholder: "Fichier",
      label: "Fichier",
      input: false,
      value: fileName,
      onPress: () => {
        DocumentPicker.getDocumentAsync({
          type: ["application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
          copyToCacheDirectory: true,
        }).then((res) => {
          if (!res.canceled) {
            const { name, uri } = res.assets[0];
            setFileName(name);
            onChange("fichier", uri);
          }
        });
      },
    },
    {
      name: "categorie",
      placeholder: categories.filter((c) => !c.is_archived).length === 0 ? "Ajouter une catégorie" : "Choisir une catégorie",
      label: "Catégorie",
      all: false,
      rightIconInside: false,
      inputContainerStyle: { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 3, borderWidth: 0, width: "100%" },
      items: [
        { label: "Ajouter une catégorie", value: "add_category", icon: { name: "plus-square", type: "antdesign", color: colors.primary, size: 24 }, noCheckbox: true },
        ...categories.filter((c) => !c.is_archived).map((c) => ({ label: c.nom, value: String(c.id) })).sort((a, b) => a.label.localeCompare(b.label)),
      ],
      onChange: (value) => {
        if (value === "add_category") {
          handleClose();
          setTimeout(() => handleShow0(), Platform.OS === "ios" ? 200 : 50);
          return;
        }
        onChange("categorie", value);
      },
    },
    {
      name: "sous_categorie",
      placeholder: subCats.filter((c) => !c.is_archived).length === 0 ? "Ajouter une sous-catégorie" : "Choisir une sous-catégorie",
      label: "Sous catégorie",
      all: false,
      rightIconInside: loadingSubCats,
      inputContainerStyle: { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 3, borderWidth: 0, width: "100%" },
      items: [
        { label: "Ajouter une sous-catégorie", value: "add_subcategory", icon: { name: "plus-square", type: "antdesign", color: colors.primary, size: 24 }, noCheckbox: true },
        ...subCats.filter((c) => !c.is_archived).map((c) => ({ label: c.nom, value: c.id })),
      ],
      onChange: (value) => {
        if (value === "add_subcategory") {
          handleClose();
          setTimeout(() => handleShow1(), Platform.OS === "ios" ? 200 : 50);
          return;
        }
        onChange("sous_categorie", value);
      },
    },
    { name: "promotion", placeholder: "Promotion (optionel)", label: "Promotion", items: promotions.map((c) => ({ label: c.titre, value: c.id })) },
  ];

  const handleClose = React.useCallback(() => setIsVisible(false), []);
  const handleShow = React.useCallback(() => setIsVisible(true), []);
  const onShow = React.useCallback(() => handleShow(), []);

  const renderModal = () => (
    <>
      {renderModal0()}
      {renderModal1()}
      <Modal visible={success} transparent animationType="fade" onRequestClose={() => setSuccess(false)} statusBarTranslucent={false}>
        <View style={{ flex: 1, backgroundColor: "rgba(0, 0, 0, 0.5)", justifyContent: "center", alignItems: "center", padding: 20 }}>
          <View style={{ backgroundColor: "#ffffff", borderRadius: 20, padding: 30, width: "90%", maxWidth: 400, alignItems: "center", elevation: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 }}>
            <BoldText mb={15} ta="center" fz={28} style={{ color: "#333333" }}>Félicitation🎉</BoldText>
            <NormalText fz={18} ta="center" my={7.5} style={{ color: "#333333", lineHeight: 24 }}>{message}</NormalText>
          </View>
        </View>
      </Modal>
      <Modal visible={isVisible} transparent animationType="fade" onRequestClose={() => handleClose()} statusBarTranslucent={false}>
        <View style={{ flex: 1, backgroundColor: "rgba(0, 0, 0, 0.5)", justifyContent: "center", alignItems: "center", padding: 20 }}>
          <View style={{ backgroundColor: "white", borderRadius: 20, padding: 20, width: "90%", maxWidth: 500, maxHeight: "80%" }}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <BoldText mb={10} ta="center" fz={28}>Importer des produits</BoldText>
              <View>
                <View style={{ alignItems: "flex-end", marginBottom: 10 }}>
                  <TouchableComponent onPress={() => Linking.openURL(`https://docs.google.com/spreadsheets/d/1wwteh3zLQ3X36bTKkw97Yqym-wC9o78L/edit?gid=1508930167#gid=1508930167`)}>
                    <NormalText style={{ fontSize: 12, marginVertical: 7.5, color: colors.primary }}>Télécharger le model</NormalText>
                  </TouchableComponent>
                </View>
                {renderInputs(inputs.map((i) => ({ onChange: (v: any) => onChange(i.name, v), value: data[i.name] as string, error: errors[i.name] as string, label: i.placeholder, inputContainerStyle: { borderWidth: 1, borderColor: "rgba(0, 0, 0, 0.22)" }, ...i })))}
                <Button loading={isLoading} disabled={isLoading} buttonStyle={{ marginTop: 10 }} onPress={() => onSubmitForm(onSubmit)} title="Enregistrer" />
                <View style={{ marginVertical: 10 }} />
                <TouchableComponent onPress={() => handleClose()}>
                  <NormalText fz={16} ta="center">Annuler</NormalText>
                </TouchableComponent>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );

  return { renderModal, onShow };
}
