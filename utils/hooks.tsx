import axios from "axios";
import moment from "moment";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Dimensions, Platform } from "react-native";
import { FdbView } from "../components/Utils";
import { useAppSelector, useUser } from "../redux/root";
import { MyIconProps } from "../shared/MyIcon";
import { AppColors } from "../theme/theme";
import {
  Category,
  Order,
  PaymentType,
  Product,
  Promotion,
  SubCategory,
} from "../types";
import { CategoryApi } from "./api/category.api";
import { OrderApi } from "./api/order.api";
import { PromotionApi } from "./api/promotion.api";
import { ApiUrl } from "./api/URL";
import { getExpenseTypeImage, getSafeImage } from "./imageConfig";
export { isTablet, isVarSize } from "./api/common.api";

// Fonction pour obtenir l'icône "Autre" standardisée (même que les types de dépense)
export const getAutreCanalIcon = () => {
  return { name: "link", type: "antdesign" };
};

export function useGreeting() {
  const [greeting, setGreeting] = useState("");

  useEffect(() => {
    const currentHour = new Date().getHours();
    if (currentHour >= 5 && currentHour < 12) {
      setGreeting("Bonjour");
    } else if (currentHour >= 12 && currentHour < 18) {
      setGreeting("Bon après midi");
    } else {
      setGreeting("Bonsoir");
    }
  }, []);

  return greeting;
}

export function getDisplayHour(hour: string) {
  if (!hour) return "";
  return moment(hour, "HH:mm:ss").format("HH:mm");
}

export type ProductFilter = {
  search?: string;
  category?: number;
};

export const useAllCategories = () => {
  const { sellerSlug } = useHasAccess();
  const [filtred, setFiltred] = useState<Category[]>([]);
  const { data, isLoading, isFetching, refetch } =
    CategoryApi.useCategoriesQuery(sellerSlug || "");

  useEffect(() => {
    if (data) {
      setFiltred(data);
    }
  }, [data]);

  return {
    data: filtred,
    loading: isLoading || isFetching,
    refetch,
  };
};

import { normalizeString } from "./string-utils";

export function useFilterCategories(data: Category[], search: string) {
  const [filtred, setFiltred] = useState<Category[]>([]);
  useEffect(() => {
    const s = normalizeString(search.trim().toLowerCase());
    if (!s) {
      setFiltred(data);
    } else {
      setFiltred(
        data.filter((p) => {
          const normalizedNom = normalizeString(p.nom.toLowerCase());
          return !s || normalizedNom.includes(s);
        })
      );
    }
  }, [data, search]);

  return filtred;
}

export const useSubCategoriesByCategory = (slug: string) => {
  const [filtred, setFiltred] = useState<SubCategory[]>([]);
  const { data, isLoading, isFetching, refetch } =
    CategoryApi.useSubCategoriesQuery(slug);

  useEffect(() => {
    if (data) {
      setFiltred(data);
    }
  }, [data]);

  return {
    data: filtred,
    count: filtred.length,
    loading: isLoading || isFetching,
    refetch,
  };
};

export const useLazySubCategoriesByCategory = (slug: string) => {
  const [filtred, setFiltred] = useState<SubCategory[]>([]);
  const [findBySLug, { isLoading, isFetching, data }] =
    CategoryApi.useLazySubCategoriesQuery();

  useEffect(() => {
    if (data) {
      setFiltred(data);
    }
  }, [data]);

  useEffect(() => {
    if (slug) {
      findBySLug(slug);
    }
  }, [slug]);

  return {
    data: filtred,
    count: filtred.length,
    loading: isLoading || isFetching,
  };
};

export function useFilterSubCategories(data: SubCategory[], search: string) {
  const [filtred, setFiltred] = useState<SubCategory[]>([]);
  useEffect(() => {
    const s = normalizeString(search.trim().toLowerCase());
    if (!s) {
      setFiltred(data);
    } else {
      setFiltred(
        data.filter((p) => {
          const normalizedNom = normalizeString(p.nom.toLowerCase());
          return !s || normalizedNom.includes(s);
        })
      );
    }
  }, [data, search]);

  return filtred;
}

const MIN = 1000 * 60;

export const TIMEOUT = 2.5 * MIN;

export const useOldOrders = () => {
  const { sellerSlug } = useHasAccess();
  const [all, setAll] = useState<Order[]>([]);

  const { data, isLoading, isFetching, refetch } = OrderApi.useOldOrdersQuery(
    sellerSlug || ""
  );

  useEffect(() => {
    if (data) {
      console.log("🔄 useOldOrders: nouvelles données reçues:", data.length, "commandes");
      console.log("📋 Slugs reçus:", data.map(order => order.slug));
      setAll(data);
    }
  }, [data]);

  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
    }, TIMEOUT);
    return () => clearInterval(interval);
  }, []);

  return {
    all: all,
    loading: isLoading || isFetching,
    refetch,
  };
};

export function getId<T extends { id: number }>(item?: T | number) {
  if (typeof item === "number") return item;
  return item?.id;
}

export function waitAndExec(cb: () => void) {
  setTimeout(cb, 600);
}

export const useAllPromotions = (activeOnly?: boolean) => {
  const { sellerSlug } = useHasAccess();
  const [filtred, setFiltred] = useState<Promotion[]>([]);
  const { data, isLoading, isFetching, refetch } =
    PromotionApi.usePromotionsQuery(sellerSlug || "");

  useEffect(() => {
    if (data) {
      if (activeOnly) {
        setFiltred(data.filter((i) => i.is_active));
      } else {
        setFiltred(data);
      }
    }
  }, [data, activeOnly]);

  return {
    data: filtred,
    loading: isLoading || isFetching,
    refetch,
  };
};

export function useFilterPromotions(data: Promotion[], search: string) {
  const [filtred, setFiltred] = useState<Promotion[]>([]);
  useEffect(() => {
    const s = search.trim().toLowerCase();
    if (!s) {
      setFiltred(data);
    } else {
      setFiltred(
        data.filter((p) => {
          return !s || `${p.titre}`.toLowerCase().includes(s);
        })
      );
    }
  }, [data, search]);

  return filtred;
}

export function getPromotionFormProduct(item: Product): Promotion | null {
  if (!item) return null;
  
  if (item.promotion?.is_active) return item.promotion;
  // @ts-ignore
  if (item?.sous_categorie?.promotion?.is_active)
    // @ts-ignore
    return item?.sous_categorie?.promotion;
  if (item.categorie?.promotion?.is_active) return item.categorie?.promotion;
  return null;
}

export function getPromotionId(item?: Product | Category | SubCategory) {
  return getId(item?.promotion);
}

export function getPromoPrice(prix: string | number, taux: number) {
  const pr = typeof prix === "string" ? parseFloat(prix) : prix;
  return pr * (1 - taux / 100);
}

export type Canal = {
  label: string;
  value: string;
  icon: MyIconProps;
};

export const CANAL: Canal[] = [
  {
    label: "Boutique",
    value: "Boutique",
    icon: { name: "shop", type: "entypo", color: "#feb21f" },
  },
  {
    label: "Site web",
    value: "Site web",
    icon: { name: "web", type: "material-community", color: "#1cc9cd" },
  },
  {
    label: "Application mobile",
    value: "Application mobile",
    icon: { name: "mobile", type: "entypo", color: "#3699ff" },
  },
  {
    label: "Instagram",
    value: "Instagram",
    icon: { name: "instagram", type: "entypo", color: "#fa5147" },
  },
  {
    label: "Evénement",
    value: "Evénement",
    icon: { name: "event", type: "material", color: "#f64e60" },
  },
  {
    label: "Recommandation",
    value: "Recommandation",
    icon: { name: "recommend", type: "material", color: "#feb21f" },
  },
  {
    label: "Facebook",
    value: "Facebook",
    icon: { name: "facebook", type: "entypo", color: "#1a76d2" },
  },
  {
    label: "Tiktok",
    value: "Tiktok",
    icon: { name: "tiktok", type: "font-awesome-5", color: "#000" },
  },
  {
    label: "WhatsApp",
    value: "WhatsApp",
    icon: { name: "whatsapp", type: "font-awesome-5", color: "#4caf50" },
  },
  { label: "Autre", value: "Autre", icon: { name: "link", type: "antdesign" } },
];

export function useCanals() {
  const [canals, setCanals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { sellerSlug } = useHasAccess();

  // Ajout d'un canal personnalisé via l'API
  const addCustomCanal = async (canal: {
    label: string;
    value: string;
    icon?: any;
  }) => {
    if (!sellerSlug) {
      console.error("Slug du vendeur non disponible");
      return;
    }

    try {
      const response = await fetch(
        `${ApiUrl}/api/vendeur/${sellerSlug}/canaux-acquisition/create/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            label: canal.label,
            value: canal.value,
            icon: canal.icon ? JSON.stringify(canal.icon) : "",
          }),
        }
      );

      if (response.ok) {
        const newCanal = await response.json();
        setCanals((prev) => {
          // On fusionne sans doublon
          const exist = prev.filter((c) => c.value !== canal.value);
          return [...exist, newCanal];
        });
        return true;
      } else {
        const error = await response.json();
        console.error("Erreur lors de l'ajout du canal:", error);
        return false;
      }
    } catch (error) {
      console.error("Erreur lors de l'ajout du canal:", error);
      return false;
    }
  };

  const fetchCanals = useCallback(async () => {
    if (!sellerSlug) {
      setCanals([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        `${ApiUrl}/api/vendeur/${sellerSlug}/canaux-acquisition/`
      );
      if (res.ok) {
        const data = await res.json();
        const canalsData = Array.isArray(data) ? data : data.results || [];
        const processedCanals = canalsData.map((c: any) => {
          let icon;
          try {
            icon = c.icon
              ? typeof c.icon === "string"
                ? JSON.parse(c.icon)
                : c.icon
              : undefined;
          } catch (e) {
            icon = undefined;
          }
          return {
            label: c.label || "",
            value: c.value || "",
            icon,
          };
        });
        setCanals(processedCanals);
      } else {
        console.error("Erreur lors de la récupération des canaux:", res.status);
        setCanals([]);
      }
    } catch (e) {
      console.error("Erreur lors de la récupération des canaux:", e);
      setCanals([]);
    } finally {
      setLoading(false);
    }
  }, [sellerSlug]);

  useEffect(() => {
    fetchCanals();
  }, [fetchCanals]);

  // S'assurer que canals est toujours un tableau
  const safeCanals = Array.isArray(canals) ? canals : [];

  return { canals: safeCanals, loading, refetch: fetchCanals, addCustomCanal };
}

export type CA = {
  label: string;
  value: string;
  image: string;
};

export const ChiffreDaffaire: CA[] = [
  {
    value: "20 000 X0F",
    label: "WhatsApp",
    image: require("../assets/images/watsapp.png"),
  },
  {
    value: "20 000 X0F",
    label: "Instagram",
    image: require("../assets/images/instagram.png"),
  },
  {
    value: "20 000 X0F",
    label: "Facebook",
    image: require("../assets/images/facebook.png"),
  },
  {
    value: "20 000 X0F",
    label: "Tiktok",
    image: require("../assets/images/tiktok.png"),
  },
];

export function getCommonFdbCommonProps(items: {
  data: any;
  fetching: boolean;
  loading?: boolean;
  fetchMore: () => any;
}) {
  const load = items.fetching || items.loading;
  return {
    onEndReached: () => {
      items.fetchMore();
    },
    ListFooterComponent: !load ? null : (
      <FdbView
        style={{
          alignContent: "center",
          justifyContent: "center",
          height: 30,
        }}
        px={15}
      >
        <ActivityIndicator size={"small"} color={AppColors.primary} />
      </FdbView>
    ),
  };
}

export function useHasAccess() {
  const user = useUser();

  // Pour un gérant, utiliser ses propres permissions, pas celles du propriétaire
  const pro = user?.proprietaire || user;
  let sellerId = user?.id;
  let sellerSlug = user?.slug;

  if (user?.proprietaire) {
    if (typeof user?.proprietaire === "number") {
      sellerId = user?.proprietaire;
    } else {
      sellerId = user?.proprietaire?.id;
      sellerSlug = user?.proprietaire?.slug;
    }
  }

  const [permissions, setPermissions] = useState({
    stock_management: user?.stock_management,
    add_seller: user?.add_seller,
    add_order: user?.add_order,
    best_seller: user?.best_seller,
  });

  useEffect(() => {
    if (user) {
      setPermissions({
        stock_management: user?.stock_management,
        add_seller: user?.add_seller,
        add_order: user?.add_order,
        best_seller: user?.best_seller,
      });
    }
  }, [user]);

  return { seller: pro, sellerId, sellerSlug, ...permissions };
}

type PAYMENT_METHODS_TYPE = {
  type: PaymentType | "";
  title: string;
  icon: number;
};
export const PAYMENT_METHODS: PAYMENT_METHODS_TYPE[] = [
  {
    icon: require("../assets/images/wave.png"),
    title: "Wave",
    type: "WAVE",
  },
  {
    icon: require("../assets/images/om.png"),
    title: "Orange Money",
    type: "ORANGE_SN_API_CASH_OUT",
  },
  // {
  //   icon: require("../assets/images/visa.png"),
  //   title: "Carte Bancaire",
  //   type: "BANK_TRANSFER_SN_API_CASH_OUT",
  // },
  {
    icon: require("../assets/images/paypal.png"),
    title: "PAYPAL",
    type: "paypal",
  },
  {
    icon: require("../assets/images/espece.png"),
    title: "CHÈQUE",
    type: "chèque",
  },
  {
    icon: require("../assets/images/espece.png"),
    title: "Espèce",
    type: "CASH",
  },
  {
    icon: require("../assets/images/visa.png"),
    title: "Stripe",
    type: "STRIPE",
  },
  {
    icon: require("../assets/images/money_flooz.png"),
    title: "moov Money Flooz",
    type: "money_flooz",
  },
  {
    icon: require("../assets/images/tm_money.png"),
    title: "TMoney",
    type: "tmoney",
  },
  {
    icon: require("../assets/images/paygate.png"),
    title: "Paygate",
    type: "paygate",
  },
  {
    icon: require("../assets/images/paytech.png"),
    title: "Paytech",
    type: "paytech",
  },
];

export const UnpiadStatus: PAYMENT_METHODS_TYPE = {
  icon: require("../assets/images/unpaid.png"),
  title: "Impayée",
  type: "",
};

export type DEPENSE = {
  label: string;
  value: number;
  image: any;
  type: string;
};

export const TypeDepense: DEPENSE[] = [
  {
    label: "Salaire",
    value: 0,
    type: "salaire",
    image: getExpenseTypeImage("salaire"),
  },
  {
    label: "Électricité",
    value: 0,
    type: "electricite",
    image: getExpenseTypeImage("electricite"),
  },
  {
    label: "Eau",
    value: 0,
    type: "eau",
    image: getExpenseTypeImage("eau"),
  },
  {
    label: "Transport",
    value: 0,
    type: "transport",
    image: getExpenseTypeImage("transport"),
  },
  {
    label: "Approvisionnement",
    value: 0,
    type: "approvisionement",
    image: getExpenseTypeImage("approvisionement"),
  },
  {
    label: "Publicité",
    value: 0,
    type: "publicite",
    image: getExpenseTypeImage("publicite"),
  },
  {
    label: "Impôts & Taxes",
    value: 0,
    type: "impots_et_taxes",
    image: getExpenseTypeImage("impots_et_taxes"),
  },
  {
    label: "Loyer",
    value: 0,
    type: "loyer",
    image: getExpenseTypeImage("loyer"),
  },
  {
    label: "Autre",
    value: 0,
    type: "autre",
    image: { name: "link", type: "antdesign", color: "#666" },
  },
];

export function useExpenseTypes() {
  const [expenseTypes, setExpenseTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { sellerSlug } = useHasAccess();

  // Types par défaut correspondant aux types du backend
  const defaultExpenseTypes = [
    {
      label: "Approvisionnement",
      value: "approvisionement",
      icon: getExpenseTypeImage("approvisionement"),
      isDefault: true,
    },
    {
      label: "Salaire",
      value: "salaire",
      icon: getExpenseTypeImage("salaire"),
      isDefault: true,
    },
    {
      label: "Loyer",
      value: "loyer",
      icon: getExpenseTypeImage("loyer"),
      isDefault: true,
    },
    {
      label: "Transport",
      value: "transport",
      icon: getExpenseTypeImage("transport"),
      isDefault: true,
    },
    {
      label: "Électricité",
      value: "electricite",
      icon: getExpenseTypeImage("electricite"),
      isDefault: true,
    },
    {
      label: "Eau",
      value: "eau",
      icon: getExpenseTypeImage("eau"),
      isDefault: true,
    },
    {
      label: "Publicité",
      value: "publicite",
      icon: getExpenseTypeImage("publicite"),
      isDefault: true,
    },
    {
      label: "Impôts et taxes",
      value: "impots_et_taxes",
      icon: getExpenseTypeImage("impots_et_taxes"),
      isDefault: true,
    },
    {
      label: "Autre",
      value: "autre",
      icon: { name: "link", type: "antdesign", color: "#666" },
      isDefault: true,
    },
  ];

  // Ajout d'un type de dépense personnalisé via l'API
  const addCustomExpenseType = async (expenseType: {
    label: string;
    value: string;
    icon?: any;
  }) => {
    if (!sellerSlug) {
      console.error("Slug du vendeur non disponible");
      return { success: false };
    }

    // Vérifier si le type correspond à un type par défaut
    const isDefaultType = defaultExpenseTypes.some(
      (t) => t.value === expenseType.value
    );
    if (isDefaultType) {
      console.log(
        "Type par défaut détecté, pas besoin d'ajouter comme personnalisé"
      );
      return { success: true, data: null, isDefault: true };
    }

    // Vérifier si le type existe déjà dans la liste actuelle
    const existingType = expenseTypes.find(
      (t) => t.value === expenseType.value
    );
    if (existingType) {
      console.log("Type déjà existant dans la liste");
      return { success: true, data: existingType, alreadyExists: true };
    }

    try {
      const response = await fetch(
        `${ApiUrl}/api/vendeur/${sellerSlug}/types_depenses/create/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            label: expenseType.label,
            value: expenseType.value,
            icon: expenseType.icon ? JSON.stringify(expenseType.icon) : "",
          }),
        }
      );

      if (response.ok) {
        const newExpenseType = await response.json();
        setExpenseTypes((prev) => [...prev, newExpenseType]);
        return { success: true, data: newExpenseType };
      } else {
        const error = await response.json();
        console.error("Erreur lors de l'ajout du type de dépense:", error);

        // Si l'erreur indique que le type existe déjà, on considère que c'est un succès
        if (
          error &&
          typeof error === "object" &&
          "value" in error &&
          error.value &&
          error.value.includes("existe déjà")
        ) {
          return { success: true, data: null, alreadyExists: true };
        }

        return { success: false, error };
      }
    } catch (error) {
      console.error("Erreur réseau lors de l'ajout du type de dépense:", error);
      return { success: false, error };
    }
  };

  // Récupération des types de dépenses depuis l'API
  const fetchExpenseTypes = async () => {
    if (!sellerSlug) {
      setExpenseTypes(defaultExpenseTypes);
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `${ApiUrl}/api/vendeur/${sellerSlug}/types_depenses/`
      );
      if (response.ok) {
        const data = await response.json();

        // Combiner les types par défaut avec les types personnalisés
        const allTypes = [...defaultExpenseTypes];

        // Ajouter les types personnalisés qui ne sont pas déjà dans les types par défaut
        data.forEach((customType: any) => {
          const isDefault = defaultExpenseTypes.some(
            (t) => t.value === customType.value
          );
          if (!isDefault) {
            allTypes.push({
              label: customType.label,
              value: customType.value,
              icon: getSafeImage(
                customType.icon,
                // require("../assets/icons/autre.png")
                getAutreCanalIcon()
              ),
              isDefault: false, // Marquer comme type personnalisé
            });
          }
        });

        setExpenseTypes(allTypes);
      } else {
        console.error("Erreur lors de la récupération des types de dépenses");
        // En cas d'erreur, utiliser les types par défaut
        setExpenseTypes(defaultExpenseTypes);
      }
    } catch (error) {
      console.error("Erreur réseau:", error);
      // En cas d'erreur, utiliser les types par défaut
      setExpenseTypes(defaultExpenseTypes);
    } finally {
      setLoading(false);
    }
  };

  // Charger les types au montage
  useEffect(() => {
    fetchExpenseTypes();
  }, [sellerSlug]);

  return {
    expenseTypes,
    loading,
    refetch: fetchExpenseTypes,
    addCustomExpenseType,
  };
}

// Fonction pour calculer les tailles responsives
export const getResponsiveSize = (
  desktopSize: number,
  mobileSize: number,
  tabletSize?: number
) => {
  const { width } = Dimensions.get("window");

  if (width >= 1024) {
    return desktopSize; // Desktop (1024px+)
  } else if (width >= 768) {
    return tabletSize || desktopSize; // Tablet (768px-1023px)
  } else {
    return mobileSize; // Mobile (<768px)
  }
};

// Fonction pour calculer le gap responsive
export const getResponsiveGap = () => {
  return getResponsiveSize(300, 20, 50);
};

// // Fonction pour calculer la largeur d'élément responsive
// export const getResponsiveItemWidth = (
//   itemsPerRow: number = 4,
//   padding: number = 60
// ) => {
//   const { width } = Dimensions.get("window");
//   return (width - padding) / itemsPerRow;
// };

// Fonction pour détecter le type d'écran
// export const getScreenType = () => {
//   const { width } = Dimensions.get("window");

//   if (width >= 1024) return "desktop";
//   if (width >= 768) return "tablet";
//   return "mobile";
// };

// Hook personnalisé pour la responsivité
// export const useResponsive = () => {
//   const { width, height } = Dimensions.get("window");

//   const isDesktop = width >= 1024;
//   const isTablet = width >= 768 && width < 1024;
//   const isMobile = width < 768;
//   const isWeb = Platform.OS === "web";

//   const getGap = () => getResponsiveGap();
//   const getItemWidth = (itemsPerRow: number = 4, padding: number = 60) =>
//     getResponsiveItemWidth(itemsPerRow, padding);

//   return {
//     width,
//     height,
//     isDesktop,
//     isTablet,
//     isMobile,
//     isWeb,
//     getGap,
//     getItemWidth,
//     screenType: getScreenType(),
//   };
// };
