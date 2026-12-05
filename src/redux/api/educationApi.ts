import { baseApi } from "./baseApi";

const educationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createEducation: builder.mutation({
      query: (data) => ({
        url: "/education",
        method: "POST",
        data,
      }),
      invalidatesTags: ["education"],
    }),

    deleteEducation: builder.mutation({
      query: (id) => ({
        url: `/education/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["education"],
    }),
    getAllEducation: builder.query({
      query: ({ page = 1, limit = 5 }) => ({
        url: "/education",
        method: "GET",
        params: { page, limit },
      }),
      providesTags: ["education"],
    }),
    getSingleEducation: builder.query({
      query: (id) => ({
        url: `/education/${id}`,
        method: "GET",
      }),
      providesTags: ["education"],
    }),
    updateEducation: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/education/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: ["education"],
    }),
  }),
});
export const {
  useGetAllEducationQuery,
  useCreateEducationMutation,
  useDeleteEducationMutation,
  useUpdateEducationMutation,
  useGetSingleEducationQuery,
} = educationApi;
