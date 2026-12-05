"use client";
import PageContainer from "@/app/(Dashboard)/components/container/PageContainer";
import DashboardCard from "@/app/(Dashboard)/components/shared/DashboardCard";
import Loader from "@/components/Loading/Loading";
import BNPTable from "@/components/Table/Table";
import { useDeletlSubscribeMutation, useGetAllSubscribeQuery } from "@/redux/api/subscribeApi";
import { TSubscribe } from "@/types";
import { ContentCopy, Delete, Email } from "@mui/icons-material";
import { useState } from "react";
import { toast } from "sonner";
import Swal from "sweetalert2";

const SubscribePage = () => {
    const [currentPage, setCurrentPage] = useState(1);
    const { data: subscribeData, isLoading } = useGetAllSubscribeQuery({ page: currentPage, limit: 10 });
    const [deleteSubscribe] = useDeletlSubscribeMutation();

    if (isLoading) {
        return <Loader />;
    }

    const handleDelete = async (id: string) => {
        Swal.fire({
            title: "Are you sure?",
            text: "You want to delete this subscriber?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!"
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await deleteSubscribe(id).unwrap();
                    Swal.fire({
                        title: "Deleted!",
                        text: "Subscriber has been deleted.",
                        icon: "success"
                    });
                } catch (err: any) {
                    toast.error(err.message);
                }
            }
        });
    };

    const handleCopyEmail = (email: string) => {
        navigator.clipboard.writeText(email);
        toast.success("Email copied to clipboard!");
    };

    const formatDate = (dateString: string | number | Date) => {
        const date = new Date(dateString);
        return date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const columns: any = [
        {
            id: "email",
            label: "Email Address",
            align: "left" as const,
            type: "text",
            sortable: true,
            filterable: true,
            render: (row: TSubscribe) => (
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <Email fontSize="small" color="action" />
                    <span>{row.email}</span>
                </div>
            )
        },
        {
            id: "createdAt",
            label: "Subscription Date",
            align: "center" as const,
            type: "date",
            sortable: true,
            render: (row: TSubscribe) => formatDate(row.createdAt)
        }
    ];

    const rowActions = [
        {
            label: "Copy Email",
            icon: <ContentCopy fontSize="small" />,
            onClick: (row: TSubscribe) => handleCopyEmail(row.email),
            color: "primary" as const,
            tooltip: "Copy email address"
        },
        {
            label: "Delete",
            icon: <Delete fontSize="small" />,
            onClick: (row: TSubscribe) => handleDelete(row._id),
            color: "error" as const,
            tooltip: "Delete subscriber",
            alwaysShow: true
        }
    ];

    const { meta } = subscribeData?.data || { meta: {}, subscribes: [] };
    const { totalPage = 1, limit = 10 } = meta || {};

    return (
        <PageContainer title="Subscribers Management">
            <DashboardCard>
                <BNPTable
                    title="Email Subscribers"
                    subtitle={`Total ${subscribeData?.data?.subscribes?.length || 0} subscribers`}
                    columns={columns}
                    data={subscribeData?.data?.subscribes || []}
                    loading={isLoading}
                    rowActions={rowActions}
                    selectable={true}
                    showToolbar={true}
                    searchable={true}
                    filterable={true}
                    pagination={true}
                    page={currentPage - 1}
                    rowsPerPage={limit}
                    onPageChange={(newPage) => setCurrentPage(newPage + 1)}
                    onRefresh={() => window.location.reload()}
                    emptyStateMessage="No subscribers found"
                    showRowNumbers={true}
                    actionMenuLabel="Actions"
                    maxHeight="65vh"
                />
            </DashboardCard>
        </PageContainer>
    );
};

export default SubscribePage;