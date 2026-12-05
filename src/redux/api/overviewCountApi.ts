import { baseApi } from "./baseApi";

const overviewCountApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createOverviewCount: builder.mutation({
      query: (data) => ({
        url: "/overview",
        method: "POST",
        data,
      }),
      invalidatesTags: ["overview"],
    }),

    deleteOverviewCount: builder.mutation({
      query: (id) => ({
        url: `/overview/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["overview"],
    }),
    getAllOverviewCount: builder.query({
      query: ({ page, limit }) => ({
        url: "/overview",
        method: "GET",
        params: { page, limit },
      }),
      providesTags: ["overview"],
    }),
    getSingleOverviewCount: builder.query({
      query: (id) => ({
        url: `/overview/${id}`,
        method: "GET",
      }),
      providesTags: ["overview"],
    }),
    updateOverviewCount: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/overview/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["overview"],
    }),
  }),
});

export const {
  useGetAllOverviewCountQuery,
  useCreateOverviewCountMutation,
  useDeleteOverviewCountMutation,
  useGetSingleOverviewCountQuery,
  useUpdateOverviewCountMutation,
} = overviewCountApi;

