// Need to use the React-specific entry point to import createApi
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { useLocalSearchParams } from "expo-router";
import {
  Category,
  Dashboard,
  Invoice,
  Order,
  OrderFormData,
  Reglement,
  ReglementFormData,
} from "../../types";
import { ApiUrl } from "./URL";
import { PaginationResults, QueryUrl, prepareHeaders } from "./common.api";

export type DashboardQuery = {
  date_debut?: string;
  date_fin?: string;
  slug: string;
};

export type PaymentStatsQuery = {
  slug: string;
  paid_statut?: string;
  date_debut?: string;
  date_fin?: string;
};

export type PaymentStatsResponse = {
  paid: number;
  partially_paid: number;
  partially_paid_remaining: number;
  partially_paid_full_amount: number;
  unpaid: number;
};

type UpdateOrder = { slug?: string; data: OrderFormData };

type UpdateReglement = { slug?: string; data: ReglementFormData };

type DeleteReglement = { slug: string; orderSlug: string };

export const OrderApi = createApi({
  tagTypes: ["orders", "dashboard", "oldOrders", "statistics"],
  refetchOnFocus: true,
  reducerPath: "OrderApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${ApiUrl}/api`,
    prepareHeaders,
  }),
  //  Optimisations du cache ultra-agressives pour les commandes
  keepUnusedDataFor: 600, // Garde les données 10 minutes
  refetchOnMountOrArgChange: 300, // Refetch si les données ont plus de 5 minutes
  endpoints: (builder) => ({
    orders: builder.query<PaginationResults<Order>, any>({
      query: ({ slug, ...query }) =>
        QueryUrl(`/mobile/vendeur/${slug}/orders/`, query),
      providesTags: (a, b, { slug }) => [{ type: "orders", id: "slug" }],
      //  Optimisations de cache ultra-agressives pour les commandes
      keepUnusedDataFor: 600, // 10 minutes
    }),
    sellerOrders: builder.query<PaginationResults<Order>, any>({
      query: ({ slug, ...query }) =>
        QueryUrl(`/mobile/gerant/${slug}/orders/`, query),
      providesTags: (a, b, { slug }) => [{ type: "orders", id: "slug" }],
      //  Optimisations de cache ultra-agressives pour les commandes
      keepUnusedDataFor: 600, // 10 minutes
    }),
    oldOrders: builder.query<Order[], string>({
      query: (slug) => `/mobile/vendeur/${slug}/orders_not_completeds/`,
      providesTags: (result, error, slug) => [
        "oldOrders",
        { type: "oldOrders", id: slug },
      ],
    }),
    order: builder.query<Order, string>({
      query: (slug) => `/orders/${slug}/`,
      providesTags: (a, b, slug) => [{ type: "orders", id: slug }],
    }),
    dashboard: builder.query<Dashboard, DashboardQuery>({
      query: ({ slug, ...query }) =>
        QueryUrl(`/vendeur/${slug}/dashboard/`, query),
      providesTags: ["dashboard"],
      //  Optimisations de cache ultra-agressives pour le dashboard
      keepUnusedDataFor: 600, // 10 minutes
    }),
    dashboardSeller: builder.query<Dashboard, DashboardQuery>({
      query: ({ slug, ...query }) =>
        QueryUrl(`/gerant/${slug}/dashboard/`, query),
      providesTags: ["dashboard"],
      //  Optimisations de cache pour le dashboard gérant
      keepUnusedDataFor: 300, // 5 minutes
    }),
    paymentStats: builder.query<PaymentStatsResponse, PaymentStatsQuery>({
      query: ({ slug, ...query }) =>
        QueryUrl(`/mobile/vendeur/${slug}/orders/payment_stats/`, query),
      providesTags: ["statistics"],
      //  Cache court pour les statistiques (se mettent à jour rapidement)
      keepUnusedDataFor: 60, // 1 minute
    }),
    paymentStatsSeller: builder.query<PaymentStatsResponse, PaymentStatsQuery>({
      query: ({ slug, ...query }) =>
        QueryUrl(`/mobile/gerant/${slug}/orders/payment_stats/`, query),
      providesTags: ["statistics"],
      //  Cache court pour les statistiques
      keepUnusedDataFor: 60, // 1 minute
    }),
    maj: builder.mutation<Order, UpdateOrder>({
      query: ({ slug, data }) => {
        if (slug) {
          return {
            url: `/orders/${slug}/`,
            method: "PUT",
            body: data,
          };
        }
        return {
          url: `/mobile/vendeur/orders/`,
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: (a, b, { slug }) => [
        "orders",
        "dashboard",
        "oldOrders",
        "statistics",
        { type: "orders", id: slug },
      ],
    }),

    addFacture: builder.mutation<Invoice, Invoice>({
      query: (data) => {
        return {
          url: `/facturations/`,
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: [],
    }),
    majReglement: builder.mutation<Reglement, UpdateReglement>({
      query: ({ slug, data }) => {
        if (slug) {
          return {
            url: `/reglements/${slug}/`,
            method: "PUT",
            body: data,
          };
        }
        return {
          url: `/reglements/`,
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: (a, b, { data: { orderSlug } }) => [
        "orders",
        "dashboard",
        "oldOrders",
        "statistics",
        { type: "orders", id: orderSlug },
      ],
    }),
    deleteReglement: builder.mutation<Reglement, DeleteReglement>({
      query: ({ slug, orderSlug }) => {
        return {
          url: `/reglements/${slug}/`,
          method: "DELETE",
        };
      },
      invalidatesTags: (a, b, { orderSlug }) => [
        "orders",
        "dashboard",
        "oldOrders",
        "statistics",
        { type: "orders", id: orderSlug },
      ],
    }),
    delete: builder.mutation<Category, string>({
      query: (slug) => {
        return {
          url: `/orders/${slug}/`,
          method: "DELETE",
        };
      },
      invalidatesTags: (a, b, slug) => [
        "dashboard",
        "oldOrders",
        "orders",
        "statistics",
        { type: "orders", id: slug },
      ],
    }),
    deleteAbandonedOrder: builder.mutation<
      Category,
      { sellerSlug: string; orderSlug: string }
    >({
      query: ({ sellerSlug, orderSlug }) => {
        return {
          url: `/mobile/vendeur/${sellerSlug}/orders_not_completeds/${orderSlug}/`,
          method: "DELETE",
        };
      },
      invalidatesTags: (a, b, { sellerSlug, orderSlug }) => [
        "dashboard",
        "oldOrders",
        { type: "oldOrders", id: sellerSlug },
      ],
    }),
  }),
});

export const useOrder = () => {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data, isLoading, error } = OrderApi.useOrderQuery(slug, {
    skip: !slug, // Skip la requête si pas de slug
  });

  return {
    item: data,
    isLoading: isLoading || !slug, // Afficher le loading si pas de slug
    error,
  };
};
