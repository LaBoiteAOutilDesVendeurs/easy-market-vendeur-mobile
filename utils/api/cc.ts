import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { getItem } from "../userStorage";
import { ApiUrl } from "./URL";

export interface IExpenseAPI {
  id: number;
  slug: string;
  title: string;
  amount: string;
  type: string;
  custom_type?: string;
  effective_type?: string;
  payment_method: string;
  file: string | null;
  date_ajout_personnalise?: string;
  created_at: string;
  updated_at: string;
  deleted: string | null;
  vendeur_nom: string;
  vendeur_prenom: string;
}

export interface IExpenseCreate {
  title: string;
  amount: string;
  type: string;
  custom_type?: string;
  payment_method: string;
  file?: any;
  date_ajout_personnalise?: string;
}

const prepareHeaders = async (headers: Headers) => {
  const auth = await getItem("auth");
  if (auth?.token) {
    headers.set("Authorization", `Bearer ${auth.token}`);
  }
  headers.set("Accept", "application/json");
  return headers;
};

const formatFileUrl = (fileUrl: string | null): string | null => {
  if (!fileUrl) return null;
  if (fileUrl.startsWith("http")) {
    return fileUrl;
  }
  return `${ApiUrl}${fileUrl}`;
};

export const ExpenseApi = createApi({
  tagTypes: ["expenses", "dashboard"],
  reducerPath: "ExpenseApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${ApiUrl}/api`,
    prepareHeaders,
  }),
  endpoints: (builder) => ({
    getAllExpenses: builder.query<IExpenseAPI[], void>({
      query: () => "/depenses/",
      transformResponse: (response: IExpenseAPI[]) =>
        response.map((expense) => ({
          ...expense,
          file: formatFileUrl(expense.file),
        })),
      providesTags: ["expenses"],
    }),

    createExpense: builder.mutation<IExpenseAPI, IExpenseCreate>({
      query: (data) => {
        const formData = new FormData();

        formData.append("title", data.title);
        formData.append("amount", data.amount);
        formData.append("type", data.type);
        if (data.type === "autre" && data.custom_type) {
          formData.append("custom_type", data.custom_type);
        }
        formData.append("payment_method", data.payment_method);

        if (data.date_ajout_personnalise) {
          formData.append(
            "date_ajout_personnalise",
            data.date_ajout_personnalise
          );
        }

        if (data.file && "uri" in data.file) {
          const fileData = {
            uri: data.file.uri,
            type: "image/jpeg",
            name: data.file.name,
          };
          formData.append("file", fileData as any);
        }

        return {
          url: "/depenses/",
          method: "POST",
          body: formData,
        };
      },
      transformResponse: (response: IExpenseAPI) => ({
        ...response,
        file: formatFileUrl(response.file),
      }),
      invalidatesTags: ["expenses", "dashboard"],
    }),

    updateExpense: builder.mutation<
      IExpenseAPI,
      { slug: string; data: IExpenseCreate }
    >({
      query: ({ slug, data }) => {
        const formData = new FormData();

        formData.append("title", data.title);
        formData.append("amount", data.amount);
        formData.append("type", data.type);

        if (data.type === "autre" && data.custom_type) {
          formData.append("custom_type", data.custom_type);
        }
        formData.append("payment_method", data.payment_method);
        if (data.date_ajout_personnalise) {
          formData.append(
            "date_ajout_personnalise",
            data.date_ajout_personnalise
          );
        }

        if (data.file === null) {
          formData.append("remove_file", "true");
        } else if (data.file && typeof data.file === "object") {
          const fileData = {
            uri: data.file.uri,
            type: "image/jpeg",
            name: data.file.name,
          };
          formData.append("file", fileData as any);
          formData.append("remove_file", "false");
        }

        return {
          url: `/depenses/${slug}/`,
          method: "PUT",
          body: formData,
        };
      },
      transformResponse: (response: IExpenseAPI) => ({
        ...response,
        file: formatFileUrl(response.file),
      }),
      invalidatesTags: ["expenses", "dashboard"],
    }),

    deleteExpense: builder.mutation<void, string>({
      query: (slug) => ({
        url: `/depenses/${slug}/`,
        method: "DELETE",
      }),
      invalidatesTags: ["expenses", "dashboard"],
    }),
  }),
});

export const {
  useGetAllExpensesQuery,
  useCreateExpenseMutation,
  useUpdateExpenseMutation,
  useDeleteExpenseMutation,
} = ExpenseApi;
