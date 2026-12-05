import { baseApi } from "./baseApi";

const programmApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createProgramm: builder.mutation({
      query: (data) => ({
        url: "/programm",
        method: "POST",
        data,
      }),
      invalidatesTags: ["programm"],
    }),


    deleteProgramm: builder.mutation({
      query: (id) => ({
        url: `/programm/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["programm"],
    }),
    getAllProgramm: builder.query({
      query: ({ page = 1, limit = 5 }) => ({
        url: "/programm",
        method: "GET",
        params: { page, limit },
      }),
      providesTags: ["programm"],
    }),
    getSingleProgramm: builder.query({
      query: (id) => ({
        url: `/programm/${id}`,
        method: "GET",
      }),
      providesTags: ["programm"],
    }),
    updateProgramm: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/programm/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags:['programm']
    }),
  }),
});
export const {
 useGetAllProgrammQuery,
 useCreateProgrammMutation,
 useDeleteProgrammMutation,
 useUpdateProgrammMutation,
 useGetSingleProgrammQuery
} = programmApi;
