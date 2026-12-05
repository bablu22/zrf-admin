import { baseApi } from "./baseApi";

const donationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createDonation: builder.mutation({
      query: (data) => ({
        url: "/donation",
        method: "POST",
        data,
      }),
      invalidatesTags: ["donation"],
    }),


    deleteDonation: builder.mutation({
      query: (id) => ({
        url: `/donation/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["donation"],
    }),
    getAllDonation: builder.query({
      query: ({ page = 1, limit = 5 }) => ({
        url: "/donation",
        method: "GET",
        params: { page, limit },
      }),
      providesTags: ["donation"],
    }),
    
  }),
});
export const {
 useGetAllDonationQuery,
 useCreateDonationMutation,
 useDeleteDonationMutation,
} = donationApi;
