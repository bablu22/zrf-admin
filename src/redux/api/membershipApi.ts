import { baseApi } from "./baseApi";

const membershipApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createMembership: builder.mutation({
      query: (data) => ({
        url: "/membership",
        method: "POST",
        data,
      }),
      invalidatesTags: ["membership"],
    }),


    deleteMembership: builder.mutation({
      query: (id) => ({
        url: `/membership/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["membership"],
    }),
    getAllMembership: builder.query({
      query: ({ page = 1, limit = 5 }) => ({
        url: "/membership",
        method: "GET",
        params: { page, limit },
      }),
      providesTags: ["membership"],
    }),
    
  }),
});
export const {
 useGetAllMembershipQuery,
 useCreateMembershipMutation,
 useDeleteMembershipMutation,
} = membershipApi;
