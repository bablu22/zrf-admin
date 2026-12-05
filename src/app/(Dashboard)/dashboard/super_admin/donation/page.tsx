"use client";
import PageContainer from "@/app/(Dashboard)/components/container/PageContainer";
import DashboardCard from "@/app/(Dashboard)/components/shared/DashboardCard";
import Loading from "@/components/Loading/Loading";
import BNPTable from "@/components/Table/Table";
import {
    useDeleteDonationMutation,
    useGetAllDonationQuery,
} from "@/redux/api/donationApi";
import { TContact } from "@/types";
import { Column, RowAction } from "@/types/table";
import { formatCurrency, getAmountColor } from "@/utils/formateCurrency";
import {
    AttachMoney,
    CalendarToday,
    Delete,
    Email,
    Person,
    Phone,
} from "@mui/icons-material";
import { Box, Chip, Typography } from "@mui/material";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import Swal from "sweetalert2";

const DonationPage = () => {
    const [currentPage, setCurrentPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [searchTerm, setSearchTerm] = useState("");

    const {
        data: donationData,
        isLoading,
        refetch,
    } = useGetAllDonationQuery({
        page: currentPage + 1,
        limit: rowsPerPage,
        searchTerm: searchTerm || undefined,
    });

    const [deleteDonation] = useDeleteDonationMutation();

    const handleDelete = async (row: TContact) => {
        Swal.fire({
            title: "Are you sure?",
            text: `You want to delete donation from "${row.name}"!`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!",
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await deleteDonation(row._id).unwrap();
                    Swal.fire({
                        title: "Deleted!",
                        text: "Donation has been deleted.",
                        icon: "success",
                    });
                    refetch();
                } catch (err: any) {
                    toast.error(err.message);
                }
            }
        });
    };

    //  columns for the table
    const columns: Column[] = [
        {
            id: "name",
            label: "Donor",
            align: "center",
            minWidth: 150,
            filterable: true,
            sortable: true,
            render: (row: TContact) => (
                <Box sx={{ textAlign: "center" }}>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 0.5,
                        }}
                    >
                        <Person fontSize="small" color="primary" />
                        <Typography
                            variant="body2"
                            sx={{ fontWeight: 600, color: "text.primary" }}
                        >
                            {row.name || "Anonymous"}
                        </Typography>
                    </Box>
                </Box>
            ),
        },
        {
            id: "email",
            label: "Email",
            align: "center",
            minWidth: 180,
            filterable: true,
            sortable: true,
            render: (row: TContact) => (
                <Box sx={{ textAlign: "center" }}>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 0.5,
                        }}
                    >
                        <Email fontSize="small" color="action" />
                        <Typography
                            variant="body2"
                            sx={{
                                color: "primary.main",
                                textDecoration: "none",
                                cursor: "pointer",
                                "&:hover": {
                                    textDecoration: "underline",
                                },
                            }}
                            onClick={() => (window.location.href = `mailto:${row.email}`)}
                        >
                            {row.email || "N/A"}
                        </Typography>
                    </Box>
                </Box>
            ),
        },
        {
            id: "phone",
            label: "Phone",
            align: "center",
            minWidth: 130,
            filterable: true,
            sortable: true,
            render: (row: TContact) => (
                <Box sx={{ textAlign: "center" }}>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 0.5,
                        }}
                    >
                        <Phone fontSize="small" color="action" />
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                            {row.phone || "N/A"}
                        </Typography>
                    </Box>
                </Box>
            ),
        },
        {
            id: "amount",
            label: "Amount",
            align: "center",
            minWidth: 120,
            filterable: true,
            sortable: true,
            render: (row: TContact) => {
                const amount = row.amount || "0";
                const color = getAmountColor(amount);

                return (
                    <Box sx={{ textAlign: "center" }}>
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: 0.5,
                            }}
                        >
                            <AttachMoney fontSize="small" color={color as any} />
                            <Chip
                                label={formatCurrency(amount)}
                                size="small"
                                color={color as any}
                                sx={{
                                    fontWeight: 700,
                                    borderRadius: "12px",
                                    px: 1.5,
                                }}
                            />
                        </Box>
                    </Box>
                );
            },
        },
        {
            id: "createdAt",
            label: "Date",
            align: "center",
            minWidth: 130,
            type: "date",
            sortable: true,
            render: (row: TContact) => {
                const date = new Date(row.createdAt);
                const today = new Date();
                const yesterday = new Date(today);
                yesterday.setDate(yesterday.getDate() - 1);

                let displayDate;
                if (date.toDateString() === today.toDateString()) {
                    displayDate = "Today";
                } else if (date.toDateString() === yesterday.toDateString()) {
                    displayDate = "Yesterday";
                } else {
                    displayDate = date.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                    });
                }

                return (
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
                                sx={{ fontWeight: 500, color: "text.primary" }}
                            >
                                {displayDate}
                            </Typography>
                        </Box>
                        <Typography
                            variant="caption"
                            sx={{ color: "text.secondary", display: "block" }}
                        >
                            {date.toLocaleTimeString("en-US", {
                                hour: "2-digit",
                                minute: "2-digit",
                            })}
                        </Typography>
                    </Box>
                );
            },
        },
    ];

    //  row actions - Only delete for donations
    const rowActions: RowAction[] = [
        {
            label: "Delete",
            icon: <Delete fontSize="small" />,
            color: "error",
            onClick: (row: TContact) => handleDelete(row),
            tooltip: "Delete Donation",
            inMenu: false,
        },
    ];
    const tableData = useMemo(() => {
        if (!donationData?.data?.donations) return [];

        return donationData.data.donations
            .map((donation: TContact) => ({
                id: donation._id,
                ...donation,
            }))
            .sort((a: TContact, b: TContact) => {
                const dateA = new Date(a.createdAt).getTime();
                const dateB = new Date(b.createdAt).getTime();
                return dateB - dateA;
            });
    }, [donationData]);

    const { meta } = donationData?.data || { meta: {} };
    const totalCount = meta?.total || 0;

    // Calculate total donations
    const totalDonations = useMemo(() => {
        if (!donationData?.data?.donations) return 0;

        return donationData.data.donations.reduce(
            (sum: number, donation: TContact) => {
                const amount =
                    typeof donation.amount === "string"
                        ? parseFloat(donation.amount)
                        : donation.amount;
                return sum + (isNaN(amount) ? 0 : amount);
            },
            0,
        );
    }, [donationData]);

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
        console.log(`Sort by ${columnId} ${direction}`);
    };

    if (isLoading) {
        return <Loading />;
    }

    return (
        <PageContainer title="Donations">
            <DashboardCard>
                <Box>
                    <BNPTable
                        title="All Donors"
                        subtitle={`Total ${totalCount} donations • ${formatCurrency(totalDonations)} collected`}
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
                        onSearchChange={handleSearch}
                        onSortChange={handleSortChange}
                        idField="id"
                        showRowNumbers={true}
                        rowNumberHeader="SL"
                        emptyStateMessage={
                            searchTerm
                                ? `No donations found for "${searchTerm}"`
                                : "No donations available yet."
                        }
                        maxHeight="65vh"
                        serverSideSorting={false}
                        stickyHeader={true}
                        striped={true}
                        hover={true}
                        dense={false}
                        customToolbar={
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <Chip
                                    label={`Total: ${formatCurrency(totalDonations)}`}
                                    color="success"
                                    size="medium"
                                    sx={{ fontWeight: 600, px: 1.5 }}
                                />
                            </Box>
                        }
                        cardSx={{
                            border: "none",
                            boxShadow: "none",
                        }}
                    />
                </Box>
            </DashboardCard>
        </PageContainer>
    );
};

export default DonationPage;
