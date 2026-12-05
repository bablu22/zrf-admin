"use client";
import React, { useEffect, useState } from "react";
import { TContact } from "@/types";
import { useDeleteContactMutation, useGetAllContactQuery } from "@/redux/api/contactApi";
import Loading from "@/components/Loading/Loading";
import PageContainer from "@/app/(Dashboard)/components/container/PageContainer";
import DashboardCard from "@/app/(Dashboard)/components/shared/DashboardCard";
import { toast } from "sonner";
import Swal from "sweetalert2";
import { Delete, Visibility } from "@mui/icons-material";
import BNPTable from "@/components/Table/Table";
import ContactDetailsModal from "./__components/ContactDetailsModal";

const ContactsPage = () => {
    const [currentPage, setCurrentPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [searchTerm, setSearchTerm] = useState("");
    const [sortConfig, setSortConfig] = useState<{ column: string; direction: "asc" | "desc" }>({
        column: "createdAt",
        direction: "desc",
    });

    const { data: contactData, isLoading, refetch } = useGetAllContactQuery({
        page: currentPage + 1,
        limit: rowsPerPage,
        sort: `${sortConfig.direction === "desc" ? "-" : ""}${sortConfig.column}`,
        searchTerm,
    });
    const totalPage: number = contactData?.data?.meta?.totalPage ?? 0;
    useEffect(() => {
        if (contactData && currentPage > 0 && currentPage >= totalPage) {
            setCurrentPage(Math.max(totalPage - 1, 0));
        }
    }, [contactData, currentPage, totalPage]);

    const [deleteContact] = useDeleteContactMutation();
    const [selectedContact, setSelectedContact] = useState<TContact | null>(null);
    const [viewModalOpen, setViewModalOpen] = useState(false);

    if (isLoading) {
        return <Loading />;
    }

    const handleDelete = async (id: string) => {
        Swal.fire({
            title: "Are you sure?",
            text: "You want to delete this contact?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!"
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await deleteContact(id).unwrap();
                    Swal.fire({
                        title: "Deleted!",
                        text: "Contact has been deleted.",
                        icon: "success"
                    });
                } catch (err: any) {
                    toast.error(err.message);
                }
            }
        });
    };

    const handleView = (contact: TContact) => {
        setSelectedContact(contact);
        setViewModalOpen(true);
    };

    const formatDate = (dateString: string | number | Date) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB');
    };

    const handleReply = (email: string) => {
        window.open(`mailto:${email}`, '_blank');
    };

    const columns: any = [
        {
            id: "name",
            label: "Name",
            align: "center" as const,
            type: "text",
            sortable: true,
            filterable: true
        },
        {
            id: "email",
            label: "Email",
            align: "center" as const,
            type: "text",
            sortable: true,
            filterable: true
        },
        {
            id: "phone",
            label: "Phone",
            align: "center" as const,
            type: "text",
            filterable: true
        },
        {
            id: "subject",
            label: "Subject",
            align: "center" as const,
            type: "text",
            sortable: true,
            filterable: true
        },

        {
            id: "createdAt",
            label: "Date",
            align: "center" as const,
            type: "date",
            sortable: true,
            render: (row: TContact) => formatDate(row.createdAt)
        }
    ];

    const rowActions = [
        {
            label: "View Details",
            icon: <Visibility fontSize="small" />,
            onClick: (row: TContact) => handleView(row),
            color: "primary" as const,
            tooltip: "View full message"
        },
        {
            label: "Delete",
            icon: <Delete fontSize="small" />,
            onClick: (row: TContact) => handleDelete(row._id),
            color: "error" as const,
            tooltip: "Delete contact",
            alwaysShow: true
        }
    ];

    const contacts: TContact[] = contactData?.data?.contacts || [];
    const totalCount: number = contactData?.data?.meta?.total || 0;

    return (
        <PageContainer title="Contact Users">
            <DashboardCard>
                <BNPTable
                    title="Contact Users"
                    subtitle={`Total ${totalCount} contacts`}
                    columns={columns}
                    data={contacts}
                    loading={isLoading}
                    rowActions={rowActions}
                    selectable={true}
                    showToolbar={true}
                    searchable={true}
                    filterable={false}
                    pagination={true}
                    serverSideSorting={true}
                    rowCount={totalCount}
                    idField="_id"
                    page={currentPage}
                    rowsPerPage={rowsPerPage}
                    onPageChange={(newPage) => setCurrentPage(newPage)}
                    onRowsPerPageChange={(newLimit) => {
                        setRowsPerPage(newLimit);
                        setCurrentPage(0);
                    }}
                    onSearchChange={(term) => {
                        setSearchTerm(term);
                        setCurrentPage(0);
                    }}
                    onSortChange={(column, direction) => {
                        setSortConfig({ column, direction });
                        setCurrentPage(0);
                    }}
                    onRefresh={refetch}
                    emptyStateMessage="No contact messages found"
                    showRowNumbers={true}
                    actionMenuLabel="Actions"
                    maxHeight="65vh"
                />
            </DashboardCard>

            <ContactDetailsModal
                open={viewModalOpen}
                onClose={() => setViewModalOpen(false)}
                contact={selectedContact}
                onDelete={handleDelete}
                onReply={handleReply}
            />
        </PageContainer>
    );
};

export default ContactsPage;