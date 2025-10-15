// Need to use the React-specific entry point to import createApi
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { useLocalSearchParams } from "expo-router";
import {
  Category,
  CategoryFormData,
  SubCategory,
  SubCategoryFormData,
} from "../../types";
import { ApiUrl } from "./URL";
import { prepareHeaders } from "./common.api";

export const CategoryApi = createApi({
  tagTypes: ["categories", "subCategories"],
  reducerPath: "CategoryApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${ApiUrl}/api`,
    prepareHeaders,
  }),
  endpoints: (builder) => ({
    categories: builder.query<Category[], string>({
      query: (slug) => `/mobile/vendeur/${slug}/categories/`,
      providesTags: ["categories"],
    }),
    category: builder.query<Category, string>({
      query: (slug) => `/categorie/${slug}/`,
      providesTags: (a, b, slug) => [{ type: "categories", id: slug }],
    }),
    maj: builder.mutation<
      Category,
      { slug?: string; data: FormData | CategoryFormData }
    >({
      query: ({ slug, data }) => {
        if (slug) {
          return {
            url: `/categorie/${slug}/`,
            method: "PUT",
            body: data,
          };
        }
        return {
          url: `/categories/`,
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: (a, b, { slug }) => [
        "categories",
        { type: "categories", id: slug },
      ],
    }),
    subCategories: builder.query<SubCategory[], string>({
      query: (slug) => `/mobile/sous_categories/${slug}/categorie/`,
      providesTags: (a, b, slug) => [{ type: "subCategories", id: slug }],
    }),
    subCategory: builder.query<SubCategory, string>({
      query: (slug) => `/sous_categorie/${slug}/`,
      providesTags: (a, b, slug) => [{ type: "subCategories", id: slug }],
    }),
    majSubCategory: builder.mutation<
      SubCategory,
      { slug?: string; data: FormData | SubCategoryFormData }
    >({
      query: ({ slug, data }) => {
        if (slug) {
          return {
            url: `/sous_categorie/${slug}/`,
            method: "PUT",
            body: data,
          };
        }
        return {
          url: `/sous_categories/`,
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: (a, b, { slug }) => [
        "subCategories",
        { type: "subCategories", id: slug },
      ],
    }),
    delete: builder.mutation<Category, string>({
      query: (slug) => {
        return {
          url: `/categorie/${slug}/`,
          method: "DELETE",
        };
      },
      invalidatesTags: (a, b, slug) => [
        "categories",
        { type: "categories", id: slug },
      ],
    }),
    deleteSubCategory: builder.mutation<SubCategory, string>({
      query: (slug) => {
        return {
          url: `/sous_categorie/${slug}/`,
          method: "DELETE",
        };
      },
      invalidatesTags: (a, b, slug) => [
        "subCategories",
        { type: "subCategories", id: slug },
      ],
    }),
  }),
});

export const useCategory = () => {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data, isLoading, error } = CategoryApi.useCategoryQuery(slug);
  return {
    item: data,
    isLoading,
  };
};

export const useSubCategory = () => {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data, isLoading } = CategoryApi.useSubCategoryQuery(slug);

  return {
    item: data,
    isLoading,
  };
};
