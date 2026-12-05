import { baseApi } from "./baseApi";

const programmApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createWhatwedo: builder.mutation({
      query: (data) => ({
        url: "/whatwedo",
        method: "POST",
        data,
      }),
      invalidatesTags: ["whatwedo"],
    }),


    deleteWhatwedo: builder.mutation({
      query: (id) => ({
        url: `/whatwedo/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["whatwedo"],
    }),
    getAllWhatwedo: builder.query({
      query: ({ page = 1, limit = 5 }) => ({
        url: "/whatwedo",
        method: "GET",
        params: { page, limit },
      }),
      providesTags: ["whatwedo"],
    }),
    getSingleWhatwedo: builder.query({
      query: (id) => ({
        url: `/whatwedo/${id}`,
        method: "GET",
      }),
      providesTags: ["whatwedo"],
    }),
    updateWhatwedo: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/whatwedo/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags:['whatwedo']
    }),
  }),
});
export const {
 useGetAllWhatwedoQuery,
 useCreateWhatwedoMutation,
 useDeleteWhatwedoMutation,
 useUpdateWhatwedoMutation,
 useGetSingleWhatwedoQuery
} = programmApi;
