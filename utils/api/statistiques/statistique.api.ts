import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { StatPeriod } from "../../../types";
import { ApiUrl } from "../URL";
import { prepareHeaders } from "../common.api";

export const statistiquesApi = createApi({
  reducerPath: "statistiquesApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${ApiUrl}/api`,
    prepareHeaders,
  }),
  endpoints: (builder) => ({
    getStatsGlobales: builder.query<
      { data: StatPeriod[]; ca: number }[],
      { date_debut?: string; date_fin?: string } | void
    >({
      query: (params) => {
        if (
          params &&
          typeof params === "object" &&
          params.date_debut &&
          params.date_fin
        ) {
          return `statistiques/?date_debut=${params.date_debut}&date_fin=${params.date_fin}`;
        }
        return "statistiques/";
      },
    }),
    getStatsVendeur: builder.query<StatPeriod[], string>({
      query: (slug) => `mobile/vendeur/${slug}/statistiques/`,
    }),
  }),
});

export const { useGetStatsGlobalesQuery, useGetStatsVendeurQuery } =
  statistiquesApi;
