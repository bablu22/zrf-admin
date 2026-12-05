import { baseApi } from "./baseApi";

const committeeApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createCommittee: builder.mutation({
      query: (data) => ({
        url: "/committee",
        method: "POST",
        data,
      }),
      invalidatesTags: ["committee"],
    }),

    deleteCommittee: builder.mutation({
      query: (id) => ({
        url: `/committee/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["committee"],
    }),
    getAllCommittee: builder.query({
      query: (params) => ({
        url: "/committee",
        method: "GET",
        params,
      }),
      providesTags: ["committee"],
    }),
    getSingleCommittee: builder.query({
      query: (id) => ({
        url: `/committee/${id}`,
        method: "GET",
      }),
      providesTags: (result, error, id) => [{ type: "committee", id }],
    }),
    updateCommittee: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/committee/${id}`,
        method: "PATCH",
        data,
      }),
      invalidatesTags: (result, error, { id }) => [
        "committee",
        { type: "committee", id },
      ],
    }),
  }),
});

export const {
  useGetAllCommitteeQuery,
  useCreateCommitteeMutation,
  useDeleteCommitteeMutation,
  useGetSingleCommitteeQuery,
  useUpdateCommitteeMutation,
} = committeeApi;
