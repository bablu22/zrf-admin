import { TQueryParam, TResponseRedux } from "@/types/api.types";
import { baseApi } from "../../api/baseApi";

const galleryApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllImages: builder.query({
      query: (args) => {
        const params = new URLSearchParams();

        if (args) {
          args.forEach((item: TQueryParam) => {
            params.append(item.name, item.value as string);
          });
        }

        return {
          url: "/gallery/all",
          method: "GET",
          params,
        };
      },
      transformResponse: (response: TResponseRedux<[]>) => {
        return {
          data: response.data,
          meta: response.meta,
        };
      },
      providesTags: ["gallery"],
    }),

    getFolders: builder.query({
      query: () => ({
        url: "/gallery/folders",
        method: "GET",
      }),
      providesTags: ["folder"],
    }),

    getImagesByFolder: builder.query({
      query: (args) => {
        const params = new URLSearchParams();
        const folder = args.find(
          (item: { name: string; value: string }) => item.name === "folder"
        );
        if (args) {
          args.forEach((item: TQueryParam) => {
            params.append(item.name, item.value as string);
          });
        }

        return {
          url: `/gallery/folder/${folder.value}`,
          method: "GET",
          params,
        };
      },
      transformResponse: (response: TResponseRedux<[]>) => {
        return {
          data: response.data,
        };
      },
      providesTags: ["gallery"],
    }),

    createFolder: builder.mutation({
      query: (data) => {
        return {
          url: "/gallery/folder",
          method: "POST",
          data
        };
      },
      invalidatesTags: ["folder"],
    }),

    deleteFolder: builder.mutation({
      query: (id) => {
        return {
          url: `/gallery/folder/${id}`,
          method: "DELETE",
        };
      },
      invalidatesTags: ["folder"],
    }),

    deleteImage: builder.mutation({
      query: (data) => {
        return {
          url: "/gallery/delete",
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: ["gallery"],
    }),

    uploadImage: builder.mutation({
      query: (data) => {
        return {
          url: "/gallery/upload",
          method: "POST",
          body: data,
          headers: {
            "Content-Type": "multipart/form-data",
          },
        };
      },
      invalidatesTags: ["gallery"],
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetAllImagesQuery,
  useGetFoldersQuery,
  useGetImagesByFolderQuery,
  useCreateFolderMutation,
  useDeleteFolderMutation,
  useDeleteImageMutation,
  useUploadImageMutation,
} = galleryApi;
