import { baseApi } from "./baseApi";

const messageApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createMessage: builder.mutation({
      query: (data) => ({
        url: "/message",
        method: "POST",
        data,
      }),
      invalidatesTags: ["message"],
    }),

    deleteMessage: builder.mutation({
      query: (id) => ({
        url: `/message/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["message"],
    }),
    getAllMessage: builder.query({
      query: ({ page = 1, limit = 5 }) => ({
        url: "/message",
        method: "GET",
        params: { page, limit },
      }),
      providesTags: ["message"],
    }),
    getSingleMessage: builder.query({
      query: (id) => ({
        url: `/message/${id}`,
        method: "GET",
      }),
      providesTags: ["message"],
    }),
    updateMessage: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/message/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["message"],
    }),
  }),
});
export const {
  useGetAllMessageQuery,
  useCreateMessageMutation,
  useDeleteMessageMutation,
  useUpdateMessageMutation,
  useGetSingleMessageQuery,
} = messageApi;
