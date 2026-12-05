"use client";
import PageContainer from "@/app/(Dashboard)/components/container/PageContainer";
import DashboardCard from "@/app/(Dashboard)/components/shared/DashboardCard";
import Loading from "@/components/Loading/Loading";
import BNPTable from "@/components/Table/Table";
import {
  useDeleteAboutMutation,
  useGetAllAboutQuery,
} from "@/redux/api/aboutApi";
import { TAbout } from "@/types";
import { Column, RowAction } from "@/types/table";
import { SafeHtmlRenderer } from "@/utils/htmlRender";
import { Add, CalendarToday, Delete, Edit } from "@mui/icons-material";
import { Box, Button, Chip, Typography } from "@mui/material";
import dynamic from "next/dynamic";
import Image from "next/image";
import React, { useMemo, useState } from "react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import AboutModal from "./_components/AboutModal";

const AboutPage = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "update">("create");
  const [selectedAboutId, setSelectedAboutId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [searchTerm, setSearchTerm] = useState("");

  const {
    data: aboutData,
    isLoading,
    refetch,
  } = useGetAllAboutQuery({
    page: currentPage + 1,
    limit: rowsPerPage,
    searchTerm: searchTerm || undefined,
  });

  const [deleteAbout] = useDeleteAboutMutation();

  const handleOpenCreateModal = () => {
    setModalMode("create");
    setSelectedAboutId(null);
    setModalOpen(true);
  };

  const handleOpenUpdateModal = (id: string) => {
    setModalMode("update");
    setSelectedAboutId(id);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedAboutId(null);
  };

  const handleModalSuccess = () => {
    refetch();
  };

  const handleDelete = async (row: TAbout) => {
    Swal.fire({
      title: "Are you sure?",
      text: `You want to delete "${row.title_bangla}"!`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteAbout(row._id).unwrap();
          Swal.fire({
            title: "Deleted!",
            text: "Your about/history has been deleted.",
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
      label: "Image",
      align: "center",
      minWidth: 100,

      render: (row: TAbout) => (
        <Box sx={{ display: "flex", justifyContent: "center" }}>
          {row?.images?.slice(0, 1).map((img, index) => (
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
                alt={row.title_bangla || "about"}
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
      id: "title_bangla",
      label: "Title",
      align: "center",
      minWidth: 150,
      filterable: true,
      sortable: true,
      render: (row: TAbout) => (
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
          {row.title_bangla || row.title_english || "No Title"}
        </Typography>
      ),
    },

    {
      id: "description_banlga",
      label: "Description",
      align: "center",
      minWidth: 250,
      filterable: true,
      sortable: true,
      render: (row: TAbout) => (
        <SafeHtmlRenderer
          content={row.description_banlga || row.description_english}
          maxLength={60}
        />
      ),
    },
    {
      id: "date",
      label: "Date",
      align: "center",
      minWidth: 130,
      type: "date",
      sortable: true,
      render: (row: TAbout) => {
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
      onClick: (row: TAbout) => handleOpenUpdateModal(row._id),
      tooltip: "Edit About/History",
      inMenu: false,
    },
    {
      label: "Delete",
      icon: <Delete fontSize="small" />,
      color: "error",
      onClick: (row: TAbout) => handleDelete(row),
      tooltip: "Delete About/History",
      inMenu: false,
    },
  ];
  const tableData = useMemo(() => {
    if (!aboutData?.data?.abouts) return [];

    return aboutData.data.abouts
      .map((about: TAbout) => ({
        id: about._id,
        ...about,
      }))
      .sort((a: TAbout, b: TAbout) => {
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();
        return dateB - dateA;
      });
  }, [aboutData]);

  const { meta } = aboutData?.data || { meta: {} };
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
    <PageContainer title="Create About">
      <DashboardCard>
        <Box>
          <BNPTable
            title="About & History"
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
            onAdd={handleOpenCreateModal}
            onSearchChange={handleSearch}
            onSortChange={handleSortChange}
            idField="id"
            showRowNumbers={true}
            rowNumberHeader="SL"
            emptyStateMessage={
              searchTerm
                ? `No about/history items found for "${searchTerm}"`
                : "No about/history items available. Create your first item!"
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

          <AboutModal
            open={modalOpen}
            setOpen={handleCloseModal}
            mode={modalMode}
            aboutId={selectedAboutId}
            onSuccess={handleModalSuccess}
          />
        </Box>
      </DashboardCard>
    </PageContainer>
  );
};

export default AboutPage;