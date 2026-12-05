import { baseApi } from "./baseApi";

const subscribeApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    deletlSubscribe: builder.mutation({
      query: (id) => ({
        url: `/subscribe/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["subscribe"],
    }),
    getAllSubscribe: builder.query({
      query: ({ page = 1, limit = 5 }) => ({
        url: "/subscribe",
        method: "GET",
        params: { page, limit },
      }),
      providesTags: ["subscribe"],
    }),
  }),
});

export const { useGetAllSubscribeQuery, useDeletlSubscribeMutation } =
  subscribeApi;
