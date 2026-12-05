import { baseApi } from "./baseApi";

const ebookApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createEbook: builder.mutation({
      query: (data) => ({
        url: "/ebook",
        method: "POST",
        data,
      }),
      invalidatesTags: ["ebook"],
    }),

    deleteEbook: builder.mutation({
      query: (id) => ({
        url: `/ebook/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["ebook"],
    }),
    getAllEbook: builder.query({
      query: ({ page = 1, limit = 5 }) => ({
        url: "/ebook",
        method: "GET",
        params: { page, limit },
      }),
      providesTags: ["ebook"],
    }),
    getSingleEbook: builder.query({
      query: (id) => ({
        url: `/ebook/${id}`,
        method: "GET",
      }),
      providesTags: ["ebook"],
    }),
    updateEbook: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/ebook/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["ebook"],
    }),
  }),
});
export const {
  useGetAllEbookQuery,
  useCreateEbookMutation,
  useDeleteEbookMutation,
  useUpdateEbookMutation,
  useGetSingleEbookQuery,
} = ebookApi;
