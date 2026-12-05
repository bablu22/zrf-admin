// app/(Dashboard)/whatwedo/page.tsx
"use client";
import PageContainer from "@/app/(Dashboard)/components/container/PageContainer";
import DashboardCard from "@/app/(Dashboard)/components/shared/DashboardCard";
import Loading from "@/components/Loading/Loading";
import BNPTable from "@/components/Table/Table";
import {
  useDeleteWhatwedoMutation,
  useGetAllWhatwedoQuery,
} from "@/redux/api/whatwedoApi";
import { TWhatWeDo } from "@/types";
import { Column, RowAction } from "@/types/table";
import { Add, Delete, Edit } from "@mui/icons-material";
import { Box, Button, Typography } from "@mui/material";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import WhatWeDoModal from "./_components/WhatWeDoModal";



const WhatWeDoPage = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "update">("create");
  const [selectedWhatWeDoId, setSelectedWhatWeDoId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [searchTerm, setSearchTerm] = useState("");

  const {
    data: whatwedoData,
    isLoading,
    refetch,
  } = useGetAllWhatwedoQuery({
    page: currentPage + 1,
    limit: rowsPerPage,
    searchTerm: searchTerm || undefined,
  });

  const [deleteWhatwedo] = useDeleteWhatwedoMutation();

  const handleCreateOpen = () => {
    setModalMode("create");
    setSelectedWhatWeDoId(null);
    setModalOpen(true);
  };

  const handleUpdateOpen = (id: string) => {
    setModalMode("update");
    setSelectedWhatWeDoId(id);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedWhatWeDoId(null);
  };

  const handleDelete = async (row: TWhatWeDo) => {
    Swal.fire({
      title: "Are you sure?",
      text: `You want to delete "${row.english_title}"!`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteWhatwedo(row._id).unwrap();
          Swal.fire({
            title: "Deleted!",
            text: "Your what we do has been deleted.",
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
      minWidth: 100,
      render: (row: TWhatWeDo) => (
        <Box sx={{ display: "flex", justifyContent: "center" }}>
          {row?.bng_Images?.slice(0, 1).map((img, index) => (
            <Box
              key={index}
              sx={{
                width: 60,
                height: 60,
                borderRadius: "8px",
                overflow: "hidden",
                position: "relative",
                border: "1px solid #e0e0e0",
                boxShadow: 1,
              }}
            >
              <Image
                src={img}
                alt={row.english_title || "what we do"}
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
      id: "english_title",
      label: "Title",
      align: "center",
      minWidth: 150,
      filterable: true,
      sortable: true,
      render: (row: TWhatWeDo) => (
        <Typography
          variant="body2"
          noWrap
          sx={{
            fontWeight: 600,
            color: "text.primary",
            maxWidth: 200,
            mx: "auto",
          }}
        >
          {row.english_title?.slice(0, 20) || "No Title"}...
        </Typography>
      ),
    },
    {
      id: "english_short_description",
      label: "Description",
      align: "center",
      minWidth: 200,
      filterable: true,
      sortable: true,
      render: (row: TWhatWeDo) => (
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
          {row.english_short_description?.slice(0, 30) || "No description"}...
        </Typography>
      ),
    },
    {
      id: "category",
      label: "Category",
      align: "center",
      minWidth: 120,
      filterable: true,
      sortable: true,
      filterOptions: [
        { value: "education", label: "Education" },
        { value: "health", label: "Health" },
        { value: "development", label: "Development" },
        { value: "welfare", label: "Welfare" },
        { value: "awareness", label: "Awareness" },
        { value: "training", label: "Training" },
      ],
    },
    {
      id: "date",
      label: "Date",
      align: "center",
      minWidth: 130,
      type: "date",
      sortable: true,
      render: (row: TWhatWeDo) => {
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

  // row actions
  const rowActions: RowAction[] = [
    {
      label: "Edit",
      icon: <Edit fontSize="small" />,
      color: "primary",
      onClick: (row: TWhatWeDo) => handleUpdateOpen(row._id),
      tooltip: "Edit What We Do",
      inMenu: false,
    },
    {
      label: "Delete",
      icon: <Delete fontSize="small" />,
      color: "error",
      onClick: (row: TWhatWeDo) => handleDelete(row),
      tooltip: "Delete What We Do",
      inMenu: false,
    },
  ];

  const tableData = useMemo(() => {
    if (!whatwedoData?.data?.whatwedoes) return [];

    return whatwedoData.data.whatwedoes
      .map((whatwedo: TWhatWeDo) => ({
        id: whatwedo._id,
        ...whatwedo,
      }))
      .sort((a: TWhatWeDo, b: TWhatWeDo) => {
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();
        return dateB - dateA;
      });
  }, [whatwedoData]);

  const { meta } = whatwedoData?.data || { meta: {} };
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
    <PageContainer title="Manage What We Do">
      <DashboardCard>
        <Box>
          <BNPTable
            title="What We Do"
            subtitle={`Total ${totalCount} items found`}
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
            onAdd={handleCreateOpen}
            onSearchChange={handleSearch}
            onSortChange={handleSortChange}
            idField="id"
            showRowNumbers={true}
            rowNumberHeader="SL"
            emptyStateMessage={
              searchTerm
                ? `No items found for "${searchTerm}"`
                : "No what we do items available. Create your first item!"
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

          <WhatWeDoModal
            open={modalOpen}
            setOpen={handleCloseModal}
            mode={modalMode}
            whatWeDoId={selectedWhatWeDoId}
            refetch={refetch}
          />
        </Box>
      </DashboardCard>
    </PageContainer>
  );
};

export default WhatWeDoPage;