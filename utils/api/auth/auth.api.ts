// Need to use the React-specific entry point to import createApi
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { getItem } from "../../userStorage";
import { ApiUrl } from "../URL";
import {
  AuthFormData,
  ChangePasswordFromData,
  ForgetPasswordFormData,
  LoginResult,
  ResetPasswordFormData,
} from "./auth.type";

const prepareHeaders = async (headers: Headers) => {
  const auth = await getItem("auth");
  if (auth?.token) {
    headers.set("Authorization", `Bearer ${auth?.token}`);
  }
  return headers;
};
// Define a service using a base URL and expected endpoints
export const AuthApi = createApi({
  tagTypes: ["auth"],
  reducerPath: "auth",
  baseQuery: fetchBaseQuery({
    baseUrl: `${ApiUrl}/api`,
    prepareHeaders,
  }),
  endpoints: (builder) => ({
    login: builder.mutation<LoginResult, AuthFormData>({
      query: (data) => ({
        url: `/login/`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: [],
    }),
    forgetPassword: builder.mutation<void, ForgetPasswordFormData>({
      query: (data) => ({
        url: `/auth/request-password-reset/`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: [],
    }),
    resetPassword: builder.mutation<void, ResetPasswordFormData>({
      query: (data) => ({
        url: `/auth/reset-password/`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: [],
    }),
    changePassword: builder.mutation<void, ChangePasswordFromData>({
      query: (data) => ({
        url: `/auth/change-password/`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: [],
    }),
  }),
});

export const {
  useLoginMutation,
  useForgetPasswordMutation,
  useResetPasswordMutation,
  useChangePasswordMutation,
} = AuthApi;
