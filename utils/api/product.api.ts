// Need to use the React-specific entry point to import createApi
import { useIsFocused } from "@react-navigation/native";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { Product, ProductFormData, Variation } from "../../types";
import { ApiUrl } from "./URL";
import { PaginationResults, QueryUrl, prepareHeaders } from "./common.api";
import { OrderApi } from "./order.api";

export type ProductQuery = {
  categorie?: string;
  sous_categorie?: string;
  q?: string;
  slug: string;
  stock?: "1" | "0";
};

export const ProductApi = createApi({
  tagTypes: ["products"],
  refetchOnFocus: true,
  reducerPath: "ProductApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${ApiUrl}/api`,
    prepareHeaders,
  }),
  //  Optimisations du cache ultra-agressives pour les produits
  keepUnusedDataFor: 600, // Garde les données 10 minutes
  refetchOnMountOrArgChange: 300, // Refetch si les données ont plus de 5 minutes
  endpoints: (builder) => ({
    products: builder.query<PaginationResults<Product>, ProductQuery>({
      query: ({ slug, ...query }) =>
        QueryUrl(`/vendeur/${slug}/produits/`, query),
      providesTags: ["products"],
      //  Optimisations de cache ultra-agressives pour les produits
      keepUnusedDataFor: 600, // 10 minutes
    }),
    product: builder.query<Product, string>({
      query: (slug) => `/produits/${slug}/`,
      providesTags: (a, b, slug) => [{ type: "products", id: slug }],
      // Optimisations de cache pour les détails de produit
      keepUnusedDataFor: 300, // 5 minutes
    }),
    maj: builder.mutation<
      Product,
      { slug?: string; data: FormData | ProductFormData }
    >({
      query: ({ slug, data }) => {
        // 🔍 LOGS DE DEBUG POUR LES IMAGES
        console.log("🔍 ProductApi.maj - Debug des données:");
        console.log("📊 Slug:", slug);
        console.log("📊 Data type:", typeof data);
        
        if (data instanceof FormData) {
          console.log("📊 FormData détecté");
          // Afficher le contenu du FormData
          for (let [key, value] of data.entries()) {
            if (key === 'images') {
              console.log(`📊 ${key}:`, value);
              console.log("📊 Image type:", typeof value);
              if (typeof value === 'object' && value !== null) {
                console.log("📊 Image name:", (value as any).name);
                console.log("📊 Image size:", (value as any).size);
                console.log("📊 Image uri:", (value as any).uri);
              }
            } else {
              console.log(`📊 ${key}:`, value);
            }
          }
        } else {
          console.log("📊 Objet JSON:", data);
        }
        
        if (slug) {
          console.log("📡 Requête PUT vers:", `/produits/${slug}/`);
          return {
            url: `/produits/${slug}/`,
            method: "PUT",
            body: data,
          };
        }
        console.log("📡 Requête POST vers:", `/vendeur/produit/create/`);
        return {
          url: `/vendeur/produit/create/`,
          method: "POST",
          body: data,
        };
      },
      onCacheEntryAdded: (a, { dispatch }) => {
        dispatch(OrderApi.util.invalidateTags(["dashboard"]));
      },
      invalidatesTags: (a, b, { slug }) => [
        "products",
        { type: "products", id: slug },
      ],
    }),
    updateCat: builder.mutation<
      Product,
      { slug: string; data: ProductFormData }
    >({
      query: ({ slug, data }) => {
        return {
          url: `/produits/${slug}/`,
          method: "PUT",
          body: data,
        };
      },

      invalidatesTags: [],
    }),
    import: builder.mutation<any, FormData>({
      query: (data) => {
        return {
          url: `/import_produits/`,
          method: "POST",
          body: data,
        };
      },
      onCacheEntryAdded: (a, { dispatch }) => {
        dispatch(OrderApi.util.invalidateTags(["dashboard"]));
      },
      invalidatesTags: ["products"],
    }),
    majVariation: builder.mutation<
      Variation,
      { slug?: string; data: FormData }
    >({
      query: ({ slug, data }) => {
        if (slug) {
          return {
            url: `/variations/${slug}/`,
            method: "PUT",
            body: data,
          };
        }
        return {
          url: `/variations/`,
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: [],
    }),
    delete: builder.mutation<Product, string>({
      query: (slug) => {
        return {
          url: `/produits/${slug}/`,
          method: "DELETE",
        };
      },
      invalidatesTags: (a, b, slug) => [
        "products",
        { type: "products", id: slug },
      ],
      onCacheEntryAdded: (a, { dispatch }) => {
        dispatch(OrderApi.util.invalidateTags(["dashboard"]));
      },
    }),
    deleteVariation: builder.mutation<Variation, string>({
      query: (slug) => {
        return {
          url: `/variations/${slug}/`,
          method: "DELETE",
        };
      },
      invalidatesTags: [],
    }),
    deleteImage: builder.mutation<Variation, number>({
      query: (id) => {
        return {
          url: `/images/${id}/`,
          method: "DELETE",
        };
      },
      invalidatesTags: [],
    }),
  }),
});

export const useProduct = () => {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data, isLoading, error, refetch } = ProductApi.useProductQuery(
    slug as string,
    {
      skip: !slug, // Skip la requête si pas de slug
    }
  );
  const isFocused = useIsFocused();
  
  // Ne refetch que si on a déjà des données et qu'on revient sur l'écran
  useEffect(() => {
    if (isFocused && slug && data) {
      refetch();
    }
  }, [isFocused, slug, refetch, data]);

  return {
    item: data,
    isLoading: isLoading || !slug, // Afficher le loading si pas de slug
    error,
  };
};
