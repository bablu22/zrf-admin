"use client";
import React, { useMemo, useState } from "react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import {
    Delete,
    Person,
    Email,
    Phone,
    CalendarToday,
    Badge,
} from "@mui/icons-material";
import { Button, Card, Typography, Box, Chip, Avatar } from "@mui/material";
import { Column, RowAction } from "@/types/table";
import PageContainer from "@/app/(Dashboard)/components/container/PageContainer";
import DashboardCard from "@/app/(Dashboard)/components/shared/DashboardCard";
import {
    useDeleteMembershipMutation,
    useGetAllMembershipQuery,
} from "@/redux/api/membershipApi";
import { TMembership } from "@/types";
import Loading from "@/components/Loading/Loading";
import BNPTable from "@/components/Table/Table";
import { getInitials, getMemberColor } from "@/utils/formateColor";

const MembershipPage = () => {
    const [currentPage, setCurrentPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [searchTerm, setSearchTerm] = useState("");

    const {
        data: membershipData,
        isLoading,
        refetch,
    } = useGetAllMembershipQuery({
        page: currentPage + 1,
        limit: rowsPerPage,
        searchTerm: searchTerm || undefined,
    });

    const [deleteMembership] = useDeleteMembershipMutation();

    const handleDelete = async (row: TMembership) => {
        Swal.fire({
            title: "Are you sure?",
            text: `You want to delete membership for "${row.name}"!`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!",
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await deleteMembership(row._id).unwrap();
                    Swal.fire({
                        title: "Deleted!",
                        text: "Membership has been deleted.",
                        icon: "success",
                    });
                    refetch();
                } catch (err: any) {
                    toast.error(err.message);
                }
            }
        });
    };

    // Define columns for the table
    const columns: Column[] = [
        {
            id: "avatar",
            label: "Member",
            align: "center",
            minWidth: 80,
            render: (row: TMembership) => {
                const initials = getInitials(row.name);
                const color = getMemberColor(row.email);

                return (
                    <Box sx={{ display: "flex", justifyContent: "center" }}>
                        <Avatar
                            sx={{
                                width: 40,
                                height: 40,
                                bgcolor: `${color}.main`,
                                fontWeight: 600,
                                fontSize: "0.875rem",
                            }}
                        >
                            {initials}
                        </Avatar>
                    </Box>
                );
            },
        },
        {
            id: "name",
            label: "Name",
            align: "center",
            minWidth: 150,
            filterable: true,
            sortable: true,
            render: (row: TMembership) => (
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
            render: (row: TMembership) => {
                const color = getMemberColor(row.email);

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
                            <Email fontSize="small" color={color as any} />
                            <Typography
                                variant="body2"
                                sx={{
                                    color: `${color}.main`,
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
                );
            },
        },
        {
            id: "phone",
            label: "Phone",
            align: "center",
            minWidth: 130,
            filterable: true,
            sortable: true,
            render: (row: TMembership) => (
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
            id: "createdAt",
            label: "Joined Date",
            align: "center",
            minWidth: 130,
            type: "date",
            sortable: true,
            render: (row: TMembership) => {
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

    // Define row actions - Only delete for memberships
    const rowActions: RowAction[] = [
        {
            label: "Delete",
            icon: <Delete fontSize="small" />,
            color: "error",
            onClick: (row: TMembership) => handleDelete(row),
            tooltip: "Delete Membership",
            inMenu: false,
        },
    ];

    // Prepare data for the table
    const tableData = useMemo(() => {
        if (!membershipData?.data?.memberships) return [];

        return membershipData.data.memberships
            .map((membership: TMembership) => ({
                id: membership._id,
                ...membership,
            }))
            .sort((a: TMembership, b: TMembership) => {
                const dateA = new Date(a.createdAt).getTime();
                const dateB = new Date(b.createdAt).getTime();
                return dateB - dateA; // Sort by newest first
            });
    }, [membershipData]);

    const { meta } = membershipData?.data || { meta: {} };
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
        console.log(`Sort by ${columnId} ${direction}`);
    };

    if (isLoading) {
        return <Loading />;
    }

    return (
        <PageContainer title="Membership">
            <DashboardCard>
                <Box>
                    <BNPTable
                        title="All Memberships"
                        subtitle={`Total ${totalCount} members`}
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
                                ? `No members found for "${searchTerm}"`
                                : "No memberships available yet."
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
                                    label={`${totalCount} Members`}
                                    color="primary"
                                    size="medium"
                                    icon={<Badge />}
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

export default MembershipPage;
