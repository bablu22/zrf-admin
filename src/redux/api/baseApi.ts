import { axiosBaseQuery } from "@/axios/axiosBaseQuery";
import { getPublicApiUrl } from "@/config/env";
import { createApi } from "@reduxjs/toolkit/query/react";
import { tagTypesList } from "./tag-types";

export const baseApi = createApi({
  reducerPath: "baseApi",
  baseQuery: axiosBaseQuery({
    baseUrl: getPublicApiUrl(),
  }),
  endpoints: () => ({}),
  tagTypes: tagTypesList,
});

export const {} = baseApi;
