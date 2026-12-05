import { baseApi } from "./baseApi";

const contactApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createContact: builder.mutation({
      query: (data) => ({
        url: "/contact",
        method: "POST",
        data,
      }),
      invalidatesTags: ["contact"],
    }),


    deleteContact: builder.mutation({
      query: (id) => ({
        url: `/contact/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["contact"],
    }),
    getAllContact: builder.query({
      query: ({ page = 1, limit = 10, sort, searchTerm }) => ({
        url: "/contact",
        method: "GET",
        params: {
          page,
          limit,
          ...(sort ? { sort } : {}),
          ...(searchTerm ? { searchTerm } : {}),
        },
      }),
      providesTags: ["contact"],
    }),
    
  }),
});
export const {
 useGetAllContactQuery,
 useCreateContactMutation,
 useDeleteContactMutation,
} = contactApi;
