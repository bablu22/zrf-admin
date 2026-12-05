import { baseApi } from "./baseApi";
import {
    TBulkActionResult,
    TEmailBatch,
    TEmailContent,
    TEmailLog,
    TEmailTemplatesResponse,
    TRegistrationStatus,
} from "@/types/registration";

const registrationApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        createRegistration: builder.mutation({
            query: (data) => ({
                url: "/registrations",
                method: "POST",
                data,
            }),
            invalidatesTags: ["registration"],
        }),

        deleteRegistration: builder.mutation({
            query: (id) => ({
                url: `/registrations/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["registration"],
        }),

        getAllRegistration: builder.query({
            query: ({ page = 1, limit = 5, sort, searchTerm, search, ...filters }) => ({
                url: `/registrations`,
                method: "GET",
                params: {
                    page,
                    limit,
                    sort,
                    searchTerm: searchTerm || search,
                    ...filters,
                },
            }),
            providesTags: ["registration"],
        }),

        getSingleRegistration: builder.query({
            query: (id) => ({
                url: `/registrations/${id}`,
                method: "GET",
            }),
            providesTags: ["registration"],
        }),

        updateRegistration: builder.mutation({
            query: ({ id, ...data }) => ({
                url: `/registrations/${id}`,
                method: "PATCH",
                data,
            }),
            invalidatesTags: ["registration", "registrationEmail"],
        }),

        getRegistrationStats: builder.query<TRegistrationStats, void>({
            query: () => ({ url: "/registrations/stats", method: "GET" }),
            transformResponse: (res: { data: TRegistrationStats }) => res.data,
            providesTags: ["registration"],
        }),

        bulkRegistrationAction: builder.mutation<
            TBulkActionResult,
            {
                ids: string[];
                status?: TRegistrationStatus;
                email?: TEmailContent & { send: boolean };
            }
        >({
            query: (data) => ({
                url: "/registrations/bulk-action",
                method: "POST",
                data,
            }),
            transformResponse: (res: { data: TBulkActionResult }) => res.data,
            invalidatesTags: ["registration", "registrationEmail"],
        }),

        getRegistrationEmailTemplates: builder.query<TEmailTemplatesResponse, void>({
            query: () => ({ url: "/registrations/email/templates", method: "GET" }),
            transformResponse: (res: { data: TEmailTemplatesResponse }) => res.data,
        }),

        previewRegistrationEmail: builder.mutation<
            { subject: string; html: string },
            TEmailContent & { stage?: TRegistrationStatus; registrationId?: string }
        >({
            query: (data) => ({
                url: "/registrations/email/preview",
                method: "POST",
                data,
            }),
            transformResponse: (res: { data: { subject: string; html: string } }) => res.data,
        }),

        getRegistrationEmailBatches: builder.query<
            { meta: { page: number; limit: number; total: number; totalPage: number }; batches: TEmailBatch[] },
            { page?: number; limit?: number }
        >({
            query: ({ page = 1, limit = 10 }) => ({
                url: "/registrations/email/batches",
                method: "GET",
                params: { page, limit },
            }),
            transformResponse: (res: any) => res.data,
            providesTags: ["registrationEmail"],
        }),

        getRegistrationEmailBatch: builder.query<{ batch: TEmailBatch; logs: TEmailLog[] }, string>({
            query: (batchId) => ({
                url: `/registrations/email/batches/${batchId}`,
                method: "GET",
            }),
            transformResponse: (res: any) => res.data,
            providesTags: ["registrationEmail"],
        }),

        retryFailedRegistrationEmails: builder.mutation<{ requeued: number }, string>({
            query: (batchId) => ({
                url: `/registrations/email/batches/${batchId}/retry`,
                method: "POST",
            }),
            transformResponse: (res: any) => res.data,
            invalidatesTags: ["registrationEmail"],
        }),

        getRegistrationEmailHistory: builder.query<TEmailLog[], string>({
            query: (id) => ({
                url: `/registrations/${id}/emails`,
                method: "GET",
            }),
            transformResponse: (res: any) => res.data,
            providesTags: ["registrationEmail"],
        }),

        getRegistrationEmailLog: builder.query<{ html: string; subject: string; to: string }, string>({
            query: (logId) => ({
                url: `/registrations/email/logs/${logId}`,
                method: "GET",
            }),
            transformResponse: (res: any) => res.data,
        }),
    }),
});

export type TRegistrationStats = {
    total: number;
    byDivision: { division: string; count: number }[];
    byStatus: { status: TRegistrationStatus; label: string; count: number }[];
};

export const {
    useGetAllRegistrationQuery,
    useCreateRegistrationMutation,
    useDeleteRegistrationMutation,
    useUpdateRegistrationMutation,
    useGetSingleRegistrationQuery,
    useGetRegistrationStatsQuery,
    useBulkRegistrationActionMutation,
    useGetRegistrationEmailTemplatesQuery,
    usePreviewRegistrationEmailMutation,
    useGetRegistrationEmailBatchesQuery,
    useGetRegistrationEmailBatchQuery,
    useRetryFailedRegistrationEmailsMutation,
    useGetRegistrationEmailHistoryQuery,
    useLazyGetRegistrationEmailLogQuery,
} = registrationApi;