// Need to use the React-specific entry point to import createApi
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { useLocalSearchParams } from "expo-router";

import { Promotion, PromotionFormData } from "../../types";
import { ApiUrl } from "./URL";
import { prepareHeaders } from "./common.api";

export const PromotionApi = createApi({
  tagTypes: ["promotions"],
  reducerPath: "PromotionApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${ApiUrl}/api`,
    prepareHeaders,
  }),
  endpoints: (builder) => ({
    promotions: builder.query<Promotion[], string>({
      query: (slug) => `/mobile/vendeur/${slug}/promotions/`,
      providesTags: ["promotions"],
    }),
    promotion: builder.query<Promotion, string>({
      query: (slug) => `/promotions/${slug}/`,
      providesTags: (a, b, slug) => [{ type: "promotions", id: slug }],
    }),
    maj: builder.mutation<
      Promotion,
      { slug?: string; data: PromotionFormData }
    >({
      query: ({ slug, data }) => {
        if (slug) {
          return {
            url: `/promotions/${slug}/`,
            method: "PUT",
            body: data,
          };
        }
        return {
          url: `/promotions/`,
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: (a, b, { slug }) => [
        "promotions",
        { type: "promotions", id: slug },
      ],
    }),

    delete: builder.mutation<Promotion, string>({
      query: (slug) => {
        return {
          url: `/promotions/${slug}/`,
          method: "DELETE",
        };
      },
      invalidatesTags: (a, b, slug) => [
        "promotions",
        { type: "promotions", id: slug },
      ],
    }),
  }),
});

export const usePromotion = () => {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data, isLoading } = PromotionApi.usePromotionQuery(slug);

  return {
    item: data,
    isLoading,
  };
};
