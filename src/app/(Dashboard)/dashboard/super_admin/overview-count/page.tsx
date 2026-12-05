"use client";
import PageContainer from "@/app/(Dashboard)/components/container/PageContainer";
import DashboardCard from "@/app/(Dashboard)/components/shared/DashboardCard";
import Loading from "@/components/Loading/Loading";
import BNPTable from "@/components/Table/Table";
import {
    useDeleteOverviewCountMutation,
    useGetAllOverviewCountQuery,
} from "@/redux/api/overviewCountApi";
import { TOverview } from "@/types";
import { Column, RowAction } from "@/types/table";
import { formatNumber } from "@/utils/formateNumber";
import {
    AttachMoney,
    CalendarToday,
    CheckCircle,
    Delete,
    Edit,
    People
} from "@mui/icons-material";
import { Box, Typography } from "@mui/material";
import Image from "next/image";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import OverviewModal from "./_components/OverviewModal";

const OverviewPage = () => {
    const [modalOpen, setModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<"create" | "update">("create");
    const [selectedOverviewId, setSelectedOverviewId] = useState<string | null>(
        null,
    );
    const [currentPage, setCurrentPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [searchTerm, setSearchTerm] = useState("");

    const {
        data: overViewCountData,
        isLoading,
        refetch,
    } = useGetAllOverviewCountQuery({
        page: currentPage + 1,
        limit: rowsPerPage,
        searchTerm: searchTerm || undefined,
        sort: "createdAt,-1",
    });

    const [deleteOverviewCount] = useDeleteOverviewCountMutation();

    const handleOpenCreateModal = () => {
        setModalMode("create");
        setSelectedOverviewId(null);
        setModalOpen(true);
    };

    const handleOpenUpdateModal = (id: string) => {
        setModalMode("update");
        setSelectedOverviewId(id);
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setModalOpen(false);
        setSelectedOverviewId(null);
    };

    const handleModalSuccess = () => {
        refetch();
    };

    const handleDelete = async (row: TOverview) => {
        Swal.fire({
            title: "Are you sure?",
            text: `You want to delete overview data for year "${row.year_count_english}"!`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!",
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await deleteOverviewCount(row._id).unwrap();
                    Swal.fire({
                        title: "Deleted!",
                        text: "Your overview data has been deleted.",
                        icon: "success",
                    });
                    refetch();
                } catch (err: any) {
                    toast.error(err.message);
                }
            }
        });
    };

    // columns for the table
    const columns: Column[] = [
        {
            id: "image",
            label: "Image",
            align: "center",
            minWidth: 80,
            render: (row: TOverview) => (
                <Box sx={{ display: "flex", justifyContent: "center" }}>
                    {row?.images?.slice(0, 1).map((img, index) => (
                        <Box
                            key={index}
                            sx={{
                                width: 50,
                                height: 50,
                                borderRadius: "8px",
                                overflow: "hidden",
                                position: "relative",
                                border: "1px solid #e0e0e0",
                                boxShadow: 1,
                            }}
                        >
                            <Image
                                src={img}
                                alt={`Year ${row.year_count_english}`}
                                fill
                                style={{
                                    objectFit: "cover",
                                }}
                                sizes="50px"
                            />
                        </Box>
                    ))}
                </Box>
            ),
        },
        {
            id: "year_count_english",
            label: "Year",
            align: "center",
            minWidth: 100,
            filterable: true,
            sortable: true,
            render: (row: TOverview) => (
                <Box sx={{ textAlign: "center" }}>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 0.5,
                        }}
                    >
                        <CalendarToday fontSize="small" color="action" />
                        <Typography
                            variant="body2"
                            sx={{ fontWeight: 700, color: "primary.main" }}
                        >
                            {row.year_count_english || row.year_count_bangla || "N/A"}
                        </Typography>
                    </Box>
                    <Typography
                        variant="caption"
                        sx={{ color: "text.secondary", display: "block" }}
                    >
                        Fiscal Year
                    </Typography>
                </Box>
            ),
        },
        {
            id: "volunteer_count_english",
            label: "Volunteers",
            align: "center",
            minWidth: 120,
            filterable: true,
            sortable: true,
            render: (row: TOverview) => (
                <Box sx={{ textAlign: "center" }}>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 0.5,
                        }}
                    >
                        <People fontSize="small" color="success" />
                        <Typography
                            variant="body2"
                            sx={{ fontWeight: 600, color: "success.main" }}
                        >
                            {formatNumber(
                                row.volunteer_count_english ||
                                row.volunteer_count_bangla ||
                                "0",
                            )}
                        </Typography>
                    </Box>
                    <Typography
                        variant="caption"
                        sx={{ color: "text.secondary", display: "block" }}
                    >
                        Active Volunteers
                    </Typography>
                </Box>
            ),
        },
        {
            id: "donation_count_english",
            label: "Donations",
            align: "center",
            minWidth: 140,
            filterable: true,
            sortable: true,
            render: (row: TOverview) => (
                <Box sx={{ textAlign: "center" }}>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 0.5,
                        }}
                    >
                        <AttachMoney fontSize="small" color="warning" />
                        <Typography
                            variant="body2"
                            sx={{ fontWeight: 600, color: "warning.main" }}
                        >
                            {formatNumber(
                                row.donation_count_english || row.donation_count_bangla || "0",
                            )}
                        </Typography>
                    </Box>
                    <Typography
                        variant="caption"
                        sx={{ color: "text.secondary", display: "block" }}
                    >
                        Total Donations
                    </Typography>
                </Box>
            ),
        },
        {
            id: "complete_project_count_english",
            label: "Projects",
            align: "center",
            minWidth: 120,
            filterable: true,
            sortable: true,
            render: (row: TOverview) => (
                <Box sx={{ textAlign: "center" }}>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 0.5,
                        }}
                    >
                        <CheckCircle fontSize="small" color="success" />
                        <Typography
                            variant="body2"
                            sx={{ fontWeight: 600, color: "success.dark" }}
                        >
                            {formatNumber(
                                row.complete_project_count_english ||
                                row.complete_project_count_bangla ||
                                "0",
                            )}
                        </Typography>
                    </Box>
                    <Typography
                        variant="caption"
                        sx={{ color: "text.secondary", display: "block" }}
                    >
                        Completed Projects
                    </Typography>
                </Box>
            ),
        },
    ];

    // row actions
    const rowActions: RowAction[] = [
        {
            label: "Edit",
            icon: <Edit fontSize="small" />,
            color: "primary",
            onClick: (row: TOverview) => handleOpenUpdateModal(row._id),
            tooltip: "Edit Overview Data",
            inMenu: false,
        },
        {
            label: "Delete",
            icon: <Delete fontSize="small" />,
            color: "error",
            onClick: (row: TOverview) => handleDelete(row),
            tooltip: "Delete Overview Data",
            inMenu: false,
        },
    ];

    // Prepare data for the table
    const tableData = useMemo(() => {
        if (!overViewCountData?.data?.overviews) return [];

        return overViewCountData.data.overviews.map((overview: TOverview) => ({
            id: overview._id,
            ...overview,
        }));
    }, [overViewCountData]);

    const { meta } = overViewCountData?.data || { meta: {} };
    const totalCount = meta?.total || 0;

    // Handle page change
    const handlePageChange = (page: number) => {
        setCurrentPage(page);
    };

    // Handle rows per page change
    const handleRowsPerPageChange = (rowsPerPage: number) => {
        setRowsPerPage(rowsPerPage);
        setCurrentPage(0);
    };

    // Handle search
    const handleSearch = (term: string) => {
        setSearchTerm(term);
        setCurrentPage(0);
    };

    // Handle sort change
    const handleSortChange = (columnId: string, direction: "asc" | "desc") => {
        // Handle sort logic here
    };

    if (isLoading) {
        return <Loading />;
    }

    return (
        <PageContainer title="Overview Count">
            <DashboardCard>
                <Box>
                    <BNPTable
                        title="Overview Count"
                        subtitle={`Statistical overview data for ${totalCount} years`}
                        columns={columns}
                        data={tableData}
                        loading={isLoading}
                        rowActions={rowActions}
                        selectable={false}
                        searchable={true}
                        filterable={true}
                        sortable={true}
                        pagination={true}
                        page={currentPage}
                        rowsPerPage={rowsPerPage}
                        onPageChange={handlePageChange}
                        onRowsPerPageChange={handleRowsPerPageChange}
                        onRefresh={refetch}
                        onAdd={handleOpenCreateModal}
                        onSearchChange={handleSearch}
                        onSortChange={handleSortChange}
                        idField="id"
                        showRowNumbers={true}
                        rowNumberHeader="SL"
                        emptyStateMessage={
                            searchTerm
                                ? `No overview data found for "${searchTerm}"`
                                : "No overview data available. Create your first overview!"
                        }
                        maxHeight="65vh"
                        serverSideSorting={false}
                        stickyHeader={true}
                        striped={true}
                        hover={true}
                        dense={false}
                        cardSx={{
                            border: "none",
                            boxShadow: "none",
                        }}
                    />

                    <OverviewModal
                        open={modalOpen}
                        setOpen={handleCloseModal}
                        mode={modalMode}
                        overviewId={selectedOverviewId}
                        onSuccess={handleModalSuccess}
                    />
                </Box>
            </DashboardCard>
        </PageContainer>
    );
};

export default OverviewPage;
