import { baseApi } from "./baseApi";

const introductionApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createIntroduction: builder.mutation({
      query: (data) => ({
        url: "/introduction",
        method: "POST",
        data,
      }),
      invalidatesTags: ["introduction"],
    }),

    deleteIntroduction: builder.mutation({
      query: (id) => ({
        url: `/introduction/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["introduction"],
    }),
    getAllIntroduction: builder.query({
      query: ({ page = 1, limit = 5 }) => ({
        url: `/introduction`,
        method: "GET",
        params: { page, limit },
      }),
      providesTags: ["introduction"],
    }),
    
    getSingleIntroduction: builder.query({
      query: (id) => ({
        url: `/introduction/${id}`,
        method: "GET",
      }),
      providesTags: ["introduction"],
    }),
    updateIntroduction: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/introduction/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["introduction"],
    }),
  }),
});

export const {
  useGetAllIntroductionQuery,
  useCreateIntroductionMutation,
  useDeleteIntroductionMutation,
  useUpdateIntroductionMutation,
  useGetSingleIntroductionQuery,
} = introductionApi;
