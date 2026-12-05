"use client";
import PageContainer from "@/app/(Dashboard)/components/container/PageContainer";
import DashboardCard from "@/app/(Dashboard)/components/shared/DashboardCard";
import Loading from "@/components/Loading/Loading";
import BNPTable from "@/components/Table/Table";
import {
  useDeleteCommitteeMutation,
  useGetAllCommitteeQuery,
} from "@/redux/api/committeeApi";
import { TCommitte as TCommittee } from "@/types";
import { Column, RowAction } from "@/types/table";
import {
  CalendarToday,
  Delete,
  Edit
} from "@mui/icons-material";
import { Box, Typography } from "@mui/material";
import Image from "next/image";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import CommitteeModal from "./_components/CommitteeModal";

const CommitteePage = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "update">("create");
  const [selectedCommitteeId, setSelectedCommitteeId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [searchTerm, setSearchTerm] = useState("");

  const {
    data: committeeData,
    isLoading,
    refetch,
  } = useGetAllCommitteeQuery({
    page: currentPage + 1,
    limit: rowsPerPage,
    searchTerm: searchTerm || undefined,
    sort: "serial_no,1",
  });

  const [deleteCommittee] = useDeleteCommitteeMutation();

  const handleOpenCreateModal = () => {
    setModalMode("create");
    setSelectedCommitteeId(null);
    setModalOpen(true);
  };

  const handleOpenUpdateModal = (id: string) => {
    setModalMode("update");
    setSelectedCommitteeId(id);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedCommitteeId(null);
  };

  const handleModalSuccess = () => {
    refetch();
  };

  const handleDelete = async (row: TCommittee) => {
    Swal.fire({
      title: "Are you sure?",
      text: `You want to delete "${row.bangla_name || row.english_name}"!`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteCommittee(row._id).unwrap();
          Swal.fire({
            title: "Deleted!",
            text: "Your committee/volunteer has been deleted.",
            icon: "success",
          });
          refetch();
        } catch (err: any) {
          toast.error(err.message);
        }
      }
    });
  };

  //  columns for the table - FIXED BASED ON YOUR DATA STRUCTURE
  const columns: Column[] = [
    {
      id: "serial_no",
      label: "Serial No",
      align: "center",
      minWidth: 80,
      sortable: true,
      render: (row: TCommittee) => (
        <Box sx={{ textAlign: "center" }}>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 700,
              color: "primary.main",
              display: "inline-block",
              px: 1.2,
              py: 0.3,
              borderRadius: 1,
              bgcolor: "rgba(33, 103, 64, 0.08)",
            }}
          >
            {row.serial_no !== undefined && row.serial_no !== null ? row.serial_no : "-"}
          </Typography>
        </Box>
      ),
    },
    {
      id: "name",
      label: "Name",
      align: "center",
      minWidth: 150,
      filterable: true,
      sortable: true,
      render: (row: TCommittee) => (
        <Box sx={{ textAlign: "center" }}>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              color: "text.primary",
              mb: 0.5,
            }}
          >
            {row.bangla_name || row.english_name || "Unnamed"}
          </Typography>
          {(row.designation_bangla || row.designation_english) && (
            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                fontStyle: "italic",
                display: "block",
              }}
            >
              {row.designation_bangla || row.designation_english}
            </Typography>
          )}
        </Box>
      ),
    },
    {
      id: "images",
      label: "Profile",
      align: "center",
      minWidth: 100,

      render: (row: TCommittee) => (
        <Box sx={{ display: "flex", justifyContent: "center" }}>
          {row?.images?.slice(0, 1).map((img, index) => (
            <Box
              key={index}
              sx={{
                width: 60,
                height: 60,
                borderRadius: "50%",
                overflow: "hidden",
                position: "relative",
                border: "2px solid #e0e0e0",
                boxShadow: 1,
              }}
            >
              <Image
                src={img}
                alt={row.bangla_name || row.english_name || "committee member"}
                fill
                style={{
                  objectFit: "cover",
                }}
                sizes="60px"
              />
            </Box>
          ))}
        </Box>
      ),
    },

    {
      id: "date",
      label: "Date",
      align: "center",
      minWidth: 130,
      type: "date",
      sortable: true,
      render: (row: TCommittee) => {
        const date = new Date(row.date || row.createdAt);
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
              {date.toLocaleDateString("en-US", {
                weekday: "short",
              })}
            </Typography>
          </Box>
        );
      },
    },
  ];

  //  row actions
  const rowActions: RowAction[] = [
    {
      label: "Edit",
      icon: <Edit fontSize="small" />,
      color: "primary",
      onClick: (row: TCommittee) => handleOpenUpdateModal(row._id),
      tooltip: "Edit Committee/Volunteer",
      inMenu: false,
    },
    {
      label: "Delete",
      icon: <Delete fontSize="small" />,
      color: "error",
      onClick: (row: TCommittee) => handleDelete(row),
      tooltip: "Delete Committee/Volunteer",
      inMenu: false,
    },
  ];

  const tableData = useMemo(() => {
    if (!committeeData?.data?.committees) return [];

    return committeeData.data.committees.map((committee: TCommittee) => ({
      id: committee._id,
      ...committee,
    }));
  }, [committeeData]);

  const { meta } = committeeData?.data || { meta: {} };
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
    <PageContainer title="Committee & Volunteer">
      <DashboardCard>
        <Box>
          <BNPTable
            title="Committee & Volunteer"
            subtitle={`Total ${totalCount} members found`}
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
                ? `No committee/volunteer members found for "${searchTerm}"`
                : "No committee/volunteer members available. Create your first member!"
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

          <CommitteeModal
            open={modalOpen}
            setOpen={handleCloseModal}
            mode={modalMode}
            committeeId={selectedCommitteeId}
            onSuccess={handleModalSuccess}
          />
        </Box>
      </DashboardCard>
    </PageContainer>
  );
};

export default CommitteePage;