// Need to use the React-specific entry point to import createApi
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { Href, useLocalSearchParams } from "expo-router";
import { useCallback } from "react";
import { useSelector } from "react-redux";
import {
  MessageContactFormData,
  Notification,
  User,
  UserFormData,
} from "../../types";
import { getItem } from "../userStorage";
import { ApiUrl } from "./URL";
import { PaginationResults, prepareHeaders, QueryUrl } from "./common.api";

type AddSellerProps = { slug?: string; data: UserFormData };

export const UserApi = createApi({
  tagTypes: [
    "me",
    "notifications_non_lues",
    "notifications",
    "clients",
    "vendeurs",
    "vendeur",
  ],
  reducerPath: "userApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${ApiUrl}/api`,
    prepareHeaders,
  }),
  endpoints: (builder) => ({
    update: builder.mutation<
      User,
      { slug: string; data: UserFormData | FormData }
    >({
      query: ({ slug, data }) => ({
        url: `/vendeur/update/${slug}/`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["me"],
    }),
    addSeller: builder.mutation<User, AddSellerProps>({
      query: ({ slug, data }) => {
        if (slug) {
          return {
            url: `/vendeur/update/${slug}/`,
            method: "PUT",
            body: data,
          };
        } else {
          return {
            url: `/vendeurs/register/gerant/`,
            method: "POST",
            body: data,
          };
        }
      },
      invalidatesTags: ["vendeurs", "vendeur"],
    }),
    addToken: builder.mutation<User, { slug: string; token: string }>({
      query: ({ slug, token }) => ({
        url: `/update/user/${slug}/token/`,
        method: "PUT",
        body: { token },
      }),
      invalidatesTags: [],
    }),
    deleteToken: builder.mutation<User, { slug: string; token: string }>({
      query: ({ slug, token }) => ({
        url: `/delete/user/${slug}/token/`,
        method: "PUT",
        body: { token },
      }),
      invalidatesTags: [],
    }),
    sendContactMessage: builder.mutation<void, MessageContactFormData>({
      query: (data) => ({
        url: `/contact/add/`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: [],
    }),
    notifications: builder.query<Notification[], string>({
      query: (slug) => `/mobile/user/${slug}/notifications/`,
      providesTags: ["notifications"],
    }),
    vendeur: builder.query<User, string>({
      query: (slug) => `/sous_vendeurs/${slug}/`,
      providesTags: (a, b, slug) => [{ type: "vendeur", id: slug }],
    }),
    vendeurs: builder.query<PaginationResults<User>, { slug: string }>({
      query: ({ slug, ...props }) =>
        QueryUrl(`/vendeur/${slug}/gerant/`, props),
      providesTags: ["vendeurs"],
    }),
    me: builder.query<User, string>({
      transformResponse: ({ data }) => data,
      query: () => `/auth/me/`,
      providesTags: (a, b, id) => [{ type: "me", id }],
    }),

    clients: builder.query<User[], void>({
      query: () => `/mobile/acheteurs/`,
      providesTags: ["clients"],
    }),
    ReadNotification: builder.mutation<any, string>({
      query: (slug) => {
        return {
          url: `/notification/${slug}/`,
          method: "PUT",
          body: { read: true },
        };
      },
      invalidatesTags: ["notifications", "notifications_non_lues"],
    }),
    deleteNotification: builder.mutation<any, string>({
      query: (slug) => {
        return {
          url: `/notification/${slug}/`,
          method: "DELETE",
        };
      },
      invalidatesTags: ["notifications", "notifications_non_lues"],
    }),
    readNotifs: builder.mutation<any, string>({
      query: (slug) => {
        return {
          url: `/notification/${slug}/`,
          method: "PUT",
          body: { read: true },
        };
      },
      invalidatesTags: [],
    }),
  }),
});

export function useDeleteToken() {
  const [deleteToken] = UserApi.useDeleteTokenMutation();
  const onDelete = async (slug: string) => {
    const token = await getItem("expo_token", null);
    if (token) {
      const res = await deleteToken({ slug, token });
      console.log("delete token res", res);
    }
  };

  return onDelete;
}

export function useUpdateUser() {
  const user = useSelector((s: any) => (s.user.user ?? {}) as User);
  const [update, { isLoading }] = UserApi.useUpdateMutation();

  const onUpdate = useCallback(
    (data: UserFormData) => {
      const fd = new FormData();
      for (let [k, v] of Object.entries(data)) {
        fd.append(k, v as string);
      }
      return update({ slug: user?.slug, data: fd });
    },
    [user?.slug]
  );

  return { onUpdate, isLoading };
}

export function getRedirectRoute(user?: User): Href<string> {
  if (user?.id) {
    return "/(tabs)/home";
  }
  return "/(auth)/login";
}

type AppVersion = { android_version: string; ios_version: string };

export const VersionApi = createApi({
  tagTypes: ["version"],
  reducerPath: "VersionApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${ApiUrl}/api`,
  }),
  endpoints: (builder) => ({
    version: builder.query<AppVersion, void>({
      query: () => `/mobile/version/`,
      providesTags: ["version"],
    }),
  }),
});

export const useVendeur = () => {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  console.log({ slug });
  const { data, isLoading } = UserApi.useVendeurQuery(slug as string);
  return {
    item: data,
    isLoading,
  };
};

export interface StatsVendeur {
  jour: {
    label: string;
    data: number[];
    labels: string[];
  };
  semaine: {
    label: string;
    data: number[]; 
    labels: string[];
  };
  mois: {
    label: string;
    data: number[];
    labels: string[];
  };
  année: {
    label: string;
    data: number[];
    labels: string[];
  };
}

// API des statistiques
export const statistiquesApi = createApi({
  reducerPath: "statistiquesApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${ApiUrl}/api`,
    prepareHeaders,
  }),
  endpoints: (builder) => ({
    getStatsVendeur: builder.query<StatsVendeur[], string>({
      query: (slug) => `/vendeur/${slug}/statistiques/`,
      transformResponse: (response: any) => {
        console.log("Response data:", response);
        // Vérification et transformation des données
        if (response && Array.isArray(response)) {
          return response;
        }
        return [response];
      },
    }),
  }),
});
