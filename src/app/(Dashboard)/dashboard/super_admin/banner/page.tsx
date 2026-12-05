"use client";
import PageContainer from "@/app/(Dashboard)/components/container/PageContainer";
import DashboardCard from "@/app/(Dashboard)/components/shared/DashboardCard";
import Loading from "@/components/Loading/Loading";
import BNPTable from "@/components/Table/Table";

import { TBanner } from "@/types";
import { Column, RowAction } from "@/types/table";
import { Delete, Edit } from "@mui/icons-material";
import { Box, Chip, Typography } from "@mui/material";
import Image from "next/image";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import { getBannerCategoryColor } from "./_components/category";
import BannerModal from "./_components/BannerModal";
import { useDeleteBannerMutation, useGetAllBannerQuery } from "@/redux/api/bannerApi";

const BannerPage = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "update">("create");
  const [selectedBannerId, setSelectedBannerId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [searchTerm, setSearchTerm] = useState("");

  const {
    data: bannerData,
    isLoading,
    refetch,
  } = useGetAllBannerQuery({
    page: currentPage + 1,
    limit: rowsPerPage,
    searchTerm: searchTerm || undefined,
  });

  const [deleteBanner] = useDeleteBannerMutation();

  const handleOpenCreateModal = () => {
    setModalMode("create");
    setSelectedBannerId(null);
    setModalOpen(true);
  };

  const handleOpenUpdateModal = (id: string) => {
    setModalMode("update");
    setSelectedBannerId(id);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedBannerId(null);
  };

  const handleModalSuccess = () => {
    refetch();
  };

  const handleDelete = async (row: TBanner) => {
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
          await deleteBanner(row._id).unwrap();
          Swal.fire({
            title: "Deleted!",
            text: "Your banner has been deleted.",
            icon: "success",
          });
          refetch();
        } catch (err: any) {
          toast.error(err.message);
        }
      }
    });
  };

  const columns: Column[] = [
    {
      id: "image",
      label: "Image",
      align: "center",
      minWidth: 100,

      render: (row: TBanner) => (
        <Box sx={{ display: "flex", justifyContent: "center" }}>
          {row?.thumnailImages?.slice(0, 1).map((img, index) => (
            <Box
              key={index}
              sx={{
                width: 60,
                height: 40,
                borderRadius: "6px",
                overflow: "hidden",
                position: "relative",
                border: "1px solid #e0e0e0",
                boxShadow: 1,
              }}
            >
              <Image
                src={img}
                alt={row.english_title || "banner"}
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
      render: (row: TBanner) => (
        <Typography
          variant="body2"
          noWrap
          sx={{
            fontWeight: 600,
            color: "text.primary",
          }}
        >
          {row.english_title || "No Title"}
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
        { value: "welcome", label: "Welcome" },
        { value: "slider", label: "Slider" },
        { value: "banner", label: "Banner" },
        { value: "hero", label: "Hero" },
        { value: "promotional", label: "Promotional" },
      ],
      render: (row: TBanner) => {
        const category = row.category || "Unknown";
        const { color, bgColor, label, icon } =
          getBannerCategoryColor(category);

        return (
          <Chip
            label={
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                {icon && <span>{icon}</span>}
                <span>{label}</span>
              </Box>
            }
            size="small"
            sx={{
              backgroundColor: bgColor,
              color: color,
              fontWeight: 600,
              borderRadius: "12px",
              border: `1px solid ${color}30`,
              px: 1.5,
              py: 0.5,
              minWidth: 90,
              textTransform: "capitalize",
              fontSize: "0.75rem",
              "& .MuiChip-label": {
                px: 0.5,
              },
              "&:hover": {
                backgroundColor: `${bgColor}80`,
              },
            }}
          />
        );
      },
    },
    {
      id: "english_short_description",
      label: "Short Description",
      align: "center",
      minWidth: 200,
      filterable: true,
      sortable: true,
      render: (row: TBanner) => (
        <Typography
          variant="body2"
          noWrap
          sx={{
            color: "text.secondary",
            maxWidth: 250,
            mx: "auto",
          }}
        >
          {row.english_short_description?.slice(0, 40) || "No description"}...
        </Typography>
      ),
    },
    {
      id: "createdAt",
      label: "Created Date",
      align: "center",
      minWidth: 130,
      type: "date",
      sortable: true,
      render: (row: TBanner) => {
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

  // Define row actions
  const rowActions: RowAction[] = [
    {
      label: "Edit",
      icon: <Edit fontSize="small" />,
      color: "primary",
      onClick: (row: TBanner) => handleOpenUpdateModal(row._id),
      tooltip: "Edit Banner",
      inMenu: false,
    },
    {
      label: "Delete",
      icon: <Delete fontSize="small" />,
      color: "error",
      onClick: (row: TBanner) => handleDelete(row),
      tooltip: "Delete Banner",
      inMenu: false,
    },
  ];

  // Prepare data for the table
  const tableData = useMemo(() => {
    if (!bannerData?.data?.banners) return [];

    return bannerData.data.banners.map((banner: TBanner) => ({
      id: banner._id,
      ...banner,
    }));
  }, [bannerData]);

  const { meta } = bannerData?.data || { meta: {} };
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
    <PageContainer title="Create Welcome & Slider">
      <DashboardCard>
        <Box>
          <BNPTable
            title="Welcome & Slider"
            subtitle={`Manage banners and welcome messages`}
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
                ? `No banners found for "${searchTerm}"`
                : "No banners available. Create your first banner!"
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
          <BannerModal
            open={modalOpen}
            setOpen={handleCloseModal}
            mode={modalMode}
            bannerId={selectedBannerId}
            onSuccess={handleModalSuccess}
          />
        </Box>
      </DashboardCard>
    </PageContainer>
  );
};

export default BannerPage;
