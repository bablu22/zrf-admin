import { baseApi } from "./baseApi";

const activityApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createActivity: builder.mutation({
      query: (data) => ({
        url: "/activity",
        method: "POST",
        data,
      }),
      invalidatesTags: ["activity"],
    }),

    deleteActivity: builder.mutation({
      query: (id) => ({
        url: `/activity/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["activity"],
    }),
    getAllActivity: builder.query({
      query: ({ page = 1, limit = 5, sort }) => ({
        url: `/activity`,
        method: "GET",
        params: { page, limit, sort },
      }),
      providesTags: ["activity"],
    }),

    getSingleActivity: builder.query({
      query: (id) => ({
        url: `/activity/${id}`,
        method: "GET",
      }),
      providesTags: ["activity"],
    }),
    updateActivity: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/activity/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["activity"],
    }),
    ReorderActivities: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/activity/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["activity"],
    }),
  }),
});

export const {
  useGetAllActivityQuery,
  useCreateActivityMutation,
  useDeleteActivityMutation,
  useUpdateActivityMutation,
  useGetSingleActivityQuery,
  useReorderActivitiesMutation,
} = activityApi;
