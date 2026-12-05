"use client";
import PageContainer from "@/app/(Dashboard)/components/container/PageContainer";
import DashboardCard from "@/app/(Dashboard)/components/shared/DashboardCard";
import Loading from "@/components/Loading/Loading";
import BNPTable from "@/components/Table/Table";
import {
  useDeleteProgrammMutation,
  useGetAllProgrammQuery,
} from "@/redux/api/programmApi";
import { TProgramm as TProgramme } from "@/types/project";
import { Column, RowAction } from "@/types/table";
import { Add, Delete, Edit } from "@mui/icons-material";
import { Box, Button, Typography } from "@mui/material";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import ProgramModal from "./_components/ProgrammeModal";

const ProgrammPage = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "update">("create");
  const [selectedProgramId, setSelectedProgramId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [searchTerm, setSearchTerm] = useState("");

  const {
    data: programmData,
    isLoading,
    refetch,
  } = useGetAllProgrammQuery({
    page: currentPage + 1,
    limit: rowsPerPage,
    searchTerm: searchTerm || undefined,
  });

  const [deleteProgramm] = useDeleteProgrammMutation();

  const handleOpenCreateModal = () => {
    setModalMode("create");
    setSelectedProgramId(null);
    setModalOpen(true);
  };

  const handleOpenUpdateModal = (id: string) => {
    setModalMode("update");
    setSelectedProgramId(id);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedProgramId(null);
  };

  const handleModalSuccess = () => {
    refetch();
  };

  const handleDelete = async (row: TProgramme) => {
    Swal.fire({
      title: "Are you sure?",
      text: `You want to delete "${row.bangla_title}"!`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteProgramm(row._id).unwrap();
          Swal.fire({
            title: "Deleted!",
            text: "Your program has been deleted.",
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
      id: "bangla_title",
      label: "Title",
      align: "center",
      minWidth: 150,
      filterable: true,
      sortable: true,
      render: (row: TProgramme) => (
        <Box sx={{ textAlign: "center" }}>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              color: "text.primary",
              mb: 0.5,
            }}
          >
            {row.bangla_title || row.english_title || "No Title"}
          </Typography>
          {row.english_title && row.bangla_title && (
            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                fontStyle: "italic",
                display: "block",
              }}
            >
              {row.english_title !== row.bangla_title ? row.english_title : ""}
            </Typography>
          )}
        </Box>
      ),
    },
    {
      id: "bangla_short_description",
      label: "Description",
      align: "center",
      minWidth: 200,
      filterable: true,
      sortable: true,
      render: (row: TProgramme) => (
        <Typography
          variant="body2"
          noWrap
          sx={{
            color: "text.secondary",
            fontStyle: "italic",
            maxWidth: 250,
            mx: "auto",
          }}
        >
          {row.bangla_short_description?.slice(0, 40) ||
            row.english_short_description?.slice(0, 40) ||
            "No description"}
          ...
        </Typography>
      ),
    },
    {
      id: "date",
      label: "Date",
      align: "center",
      minWidth: 130,
      type: "date",
      sortable: true,
      render: (row: TProgramme) => {
        const date = new Date(row.date);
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
            <Typography
              variant="body2"
              sx={{ fontWeight: 500, color: "text.primary" }}
            >
              {displayDate}
            </Typography>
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

  // Define row actions
  const rowActions: RowAction[] = [
    {
      label: "Edit",
      icon: <Edit fontSize="small" />,
      color: "primary",
      onClick: (row: TProgramme) => handleOpenUpdateModal(row._id),
      tooltip: "Edit Program",
      inMenu: false,
    },
    {
      label: "Delete",
      icon: <Delete fontSize="small" />,
      color: "error",
      onClick: (row: TProgramme) => handleDelete(row),
      tooltip: "Delete Program",
      inMenu: false,
    },
  ];

  // Prepare data for the table
  const tableData = useMemo(() => {
    if (!programmData?.data?.programms) return [];

    return programmData.data.programms
      .map((programm: TProgramme) => ({
        id: programm._id,
        ...programm,
      }))
      .sort((a: TProgramme, b: TProgramme) => {
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();
        return dateB - dateA;
      });
  }, [programmData]);

  const { meta } = programmData?.data || { meta: {} };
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
    <PageContainer title="Manage Programs">
      <DashboardCard>
        <Box>
          <BNPTable
            title="Programs"
            subtitle={`Total ${totalCount} programs found`}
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
                ? `No programs found for "${searchTerm}"`
                : "No programs available. Create your first program!"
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

          <ProgramModal
            open={modalOpen}
            setOpen={handleCloseModal}
            mode={modalMode}
            programId={selectedProgramId}
            onSuccess={handleModalSuccess}
          />
        </Box>
      </DashboardCard>
    </PageContainer>
  );
};

export default ProgrammPage;