"use client";
import PageContainer from "@/app/(Dashboard)/components/container/PageContainer";
import DashboardCard from "@/app/(Dashboard)/components/shared/DashboardCard";
import Loading from "@/components/Loading/Loading";
import BNPTable from "@/components/Table/Table";
import {
  useDeleteEbookMutation,
  useGetAllEbookQuery,
} from "@/redux/api/ebookApi";
import { TEbook } from "@/types/api.types";
import { Column, RowAction } from "@/types/table";
import {
  Add,
  CalendarToday,
  Delete,
  Download,
  Edit,
  Person,
  PostAdd,
} from "@mui/icons-material";
import { Box, Button, Typography } from "@mui/material";
import Image from "next/image";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import EbookModal from "./_components/EbookModal";

const EbookPage = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "update">("create");
  const [selectedEbookId, setSelectedEbookId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [searchTerm, setSearchTerm] = useState("");

  const {
    data: ebookData,
    isLoading,
    refetch,
  } = useGetAllEbookQuery({
    page: currentPage + 1,
    limit: rowsPerPage,
    searchTerm: searchTerm || undefined,
  });

  const [deleteEbook] = useDeleteEbookMutation();

  const handleOpenCreateModal = () => {
    setModalMode("create");
    setSelectedEbookId(null);
    setModalOpen(true);
  };

  const handleOpenUpdateModal = (id: string) => {
    setModalMode("update");
    setSelectedEbookId(id);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedEbookId(null);
  };

  const handleModalSuccess = () => {
    refetch();
  };

  const handleDelete = async (row: TEbook) => {
    Swal.fire({
      title: "Are you sure?",
      text: `You want to delete "${row.name}"!`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteEbook(row._id).unwrap();
          Swal.fire({
            title: "Deleted!",
            text: "Your ebook has been deleted.",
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
      id: "image",
      label: "Cover",
      align: "center",
      minWidth: 80,
      render: (row: TEbook) => (
        <Box sx={{ display: "flex", justifyContent: "center" }}>
          {row?.images?.slice(0, 1).map((img, index) => (
            <Box
              key={index}
              sx={{
                width: 50,
                height: 65,
                borderRadius: "4px",
                overflow: "hidden",
                position: "relative",
                border: "1px solid #e0e0e0",
                boxShadow: 1,
                "&:hover": {
                  boxShadow: 3,
                  transform: "scale(1.05)",
                  transition: "all 0.2s ease-in-out",
                },
              }}
            >
              <Image
                src={img}
                alt={row.name || "ebook cover"}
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
      id: "name",
      label: "Ebook Name",
      align: "center",
      minWidth: 150,
      filterable: true,
      sortable: true,
      render: (row: TEbook) => (
        <Typography
          variant="body2"
          sx={{
            fontWeight: 600,
            color: "text.primary",
            maxWidth: 180,
            mx: "auto",
          }}
        >
          {row.name || "Untitled Ebook"}
        </Typography>
      ),
    },
    {
      id: "ebook",
      label: "Download",
      align: "center",
      minWidth: 120,

      render: (row: TEbook) => (
        <Button
          component="a"
          href={row.ebook}
          download
          target="_blank"
          rel="noopener noreferrer"
          startIcon={<Download fontSize="small" />}
          variant="outlined"
          size="small"
          sx={{
            borderRadius: "6px",
            borderColor: "#1976d2",
            color: "#1976d2",
            "&:hover": {
              backgroundColor: "rgba(25, 118, 210, 0.04)",
              borderColor: "#1565c0",
            },
          }}
        >
          PDF
        </Button>
      ),
    },
    {
      id: "author",
      label: "Author",
      align: "center",
      minWidth: 120,
      filterable: true,
      sortable: true,
      render: (row: TEbook) => (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 0.5,
          }}
        >
          <Person fontSize="small" color="action" />
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {row.author || "Unknown"}
          </Typography>
        </Box>
      ),
    },

    {
      id: "post_by",
      label: "Posted By",
      align: "center",
      minWidth: 120,
      filterable: true,
      sortable: true,
      render: (row: TEbook) => (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 0.5,
          }}
        >
          <PostAdd fontSize="small" color="action" />
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {row.post_by || "Unknown"}
          </Typography>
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
      render: (row: TEbook) => {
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
      onClick: (row: TEbook) => handleOpenUpdateModal(row._id),
      tooltip: "Edit Ebook",
      inMenu: false,
    },
    {
      label: "Delete",
      icon: <Delete fontSize="small" />,
      color: "error",
      onClick: (row: TEbook) => handleDelete(row),
      tooltip: "Delete Ebook",
      inMenu: false,
    },
  ];

  const tableData = useMemo(() => {
    if (!ebookData?.data?.ebooks) return [];

    return ebookData.data.ebooks
      .map((ebook: TEbook) => ({
        id: ebook._id,
        ...ebook,
      }))
      .sort((a: TEbook, b: TEbook) => {
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();
        return dateB - dateA;
      });
  }, [ebookData]);

  const { meta } = ebookData?.data || { meta: {} };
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
    <PageContainer title="Create Ebook">
      <DashboardCard>
        <Box>
          <BNPTable
            title="Ebooks"
            subtitle={`Total ${totalCount} ebooks found`}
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
                ? `No ebooks found for "${searchTerm}"`
                : "No ebooks available. Create your first ebook!"
            }
            maxHeight="70vh"
            serverSideSorting={false}
            stickyHeader={true}
            striped={true}
            hover={true}
            dense={false}
            customToolbar={
              <Button
                onClick={handleOpenCreateModal}
                startIcon={<Add />}
                variant="contained"
                size="small"
                sx={{
                  borderRadius: "8px",
                  px: 2,
                  background:
                    "linear-gradient(135deg, #1976d2 0%, #1565c0 100%)",
                  "&:hover": {
                    transform: "translateY(-1px)",
                    boxShadow: "0 4px 12px rgba(25, 118, 210, 0.3)",
                  },
                  transition: "all 0.2s ease-in-out",
                }}
              >
                Create Ebook
              </Button>
            }
            cardSx={{
              border: "none",
              boxShadow: "none",
            }}
          />

          <EbookModal
            open={modalOpen}
            setOpen={handleCloseModal}
            mode={modalMode}
            ebookId={selectedEbookId}
            onSuccess={handleModalSuccess}
          />
        </Box>
      </DashboardCard>
    </PageContainer>
  );
};

export default EbookPage;