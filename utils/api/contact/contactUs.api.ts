// import { fetchBaseQuery } from "@reduxjs/toolkit/dist/query"
// import { createApi } from "@reduxjs/toolkit/query/react"
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { prepareHeaders } from "./../common.api"
import { ApiUrl } from "../URL"
import { MessageContactFormData } from "../../../types"

export const ContactUsApi = createApi({
  tagTypes: ["contact"],
  reducerPath: "ContactUsApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${ApiUrl}/api`,
    prepareHeaders,
  }),

  endpoints: (builder) => ({
    sendContactMessage: builder.mutation<void, MessageContactFormData>({
      query: (data) => ({
        url: `/contacts/`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: [],
    }),
    sendSignalement: builder.mutation<void, MessageContactFormData>({
      query: (data) => ({
        url: `/signaler_problemes/`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: [],
    }),
  }),
})
