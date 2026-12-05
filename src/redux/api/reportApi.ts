import { baseApi } from "./baseApi";

const reportApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createReport: builder.mutation({
      query: (data) => ({
        url: "/report",
        method: "POST",
        data,
      }),
      invalidatesTags: ["report"],
    }),

    deleteReport: builder.mutation({
      query: (id) => ({
        url: `/report/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["report"],
    }),
    getAllReport: builder.query({
      query: () => ({
        url: "/report",
        method: "GET",
      }),
      providesTags: ["report"],
    }),
    getSingleReport: builder.query({
      query: (id) => ({
        url: `/report/${id}`,
        method: "GET",
      }),
      providesTags: ["report"],
    }),
    updateReport: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/report/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["report"],
    }),
  }),
});

export const {
  useGetAllReportQuery,
  useCreateReportMutation,
  useDeleteReportMutation,
  useUpdateReportMutation,
  useGetSingleReportQuery,
} = reportApi;
