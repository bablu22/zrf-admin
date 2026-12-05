import { baseApi } from "./baseApi";

const videoApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createVideo: builder.mutation({
      query: (data) => ({
        url: "/videos",
        method: "POST",
        data,
      }),
      invalidatesTags: ["video"],
    }),



    deleteVideo: builder.mutation({
      query: (id) => ({
        url: `/videos/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["video"],
    }),
    getAllVideo: builder.query({
      query: ({page, limit  }) => ({
        url: "/videos",
        method: "GET",
        params: { page, limit },
      }),
      providesTags: ["video"],
    }),
    getSingleVideo: builder.query({
      query: (id) => ({
        url: `/videos/${id}`,
        method: "GET",
      }),
      providesTags: ["video"],
    }),
    updateVideo: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/videos/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags:['video']
    }),
  }),
});

export const {
  useGetAllVideoQuery,
  useCreateVideoMutation,
  useDeleteVideoMutation,
  useGetSingleVideoQuery,
  useUpdateVideoMutation,
} = videoApi;
