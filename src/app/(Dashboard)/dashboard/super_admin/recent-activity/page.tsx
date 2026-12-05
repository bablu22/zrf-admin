"use client";
import PageContainer from "@/app/(Dashboard)/components/container/PageContainer";
import Loading from "@/components/Loading/Loading";
import BNPTable from "@/components/Table/Table";
import {
  useDeleteActivityMutation,
  useGetAllActivityQuery,
} from "@/redux/api/activityApi";
import { TActivity } from "@/types";
import { Column, RowAction } from "@/types/table";
import truncateText from "@/utils/truncate";
import { Add, Delete, Edit } from "@mui/icons-material";
import { Box, Button, Card, Chip, Typography } from "@mui/material";
import Image from "next/image";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import { getCategoryColor } from "./_components/category";
import ActivityModal from "./_components/ActivityModal";

const ActivityPage = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "update">("create");
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(
    null,
  );
  const [currentPage, setCurrentPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [searchTerm, setSearchTerm] = useState("");

  const {
    data: activityData,
    isLoading,
    refetch,
  } = useGetAllActivityQuery({
    page: currentPage + 1,
    limit: rowsPerPage,
    searchTerm: searchTerm || undefined,
  });

  const [deleteActivity] = useDeleteActivityMutation();

  const handleOpenCreateModal = () => {
    setModalMode("create");
    setSelectedActivityId(null);
    setModalOpen(true);
  };

  const handleOpenUpdateModal = (id: string) => {
    setModalMode("update");
    setSelectedActivityId(id);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedActivityId(null);
  };

  const handleModalSuccess = () => {
    refetch();
  };

  const handleDelete = async (row: TActivity) => {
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
          await deleteActivity(row._id).unwrap();
          Swal.fire({
            title: "Deleted!",
            text: "Your activity has been deleted.",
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
      id: "image",
      label: "Image",
      align: "center",
      minWidth: 100,
      render: (row: TActivity) => (
        <Box sx={{ display: "flex", justifyContent: "center" }}>
          {row?.bng_Images?.slice(0, 1).map((img, index) => (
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
                alt={row.english_title || "activity"}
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
      id: "english_title",
      label: "Title",
      align: "center",
      minWidth: 150,
      filterable: true,
      sortable: true,
      render: (row: TActivity) => (
        <Box sx={{ textAlign: "center" }}>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 500,
              color: "text.primary",
              mb: 0.5,
            }}
          >
            {truncateText(row.english_title, 25)}
          </Typography>
          {row.bangla_title && (
            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                display: "block",
              }}
            >
              {truncateText(row.bangla_title, 20)}
            </Typography>
          )}
        </Box>
      ),
    },
    {
      id: "english_short_description",
      label: "Description",
      align: "center",
      minWidth: 200,
      filterable: true,
      sortable: true,
      render: (row: TActivity) => (
        <Typography
          variant="body2"
          noWrap
          sx={{
            color: "text.secondary",
            fontStyle: "italic",
          }}
        >
          {truncateText(row.english_short_description, 40)}
        </Typography>
      ),
    },
    {
      id: "category",
      label: "Category",
      align: "center",
      minWidth: 140,
      filterable: true,
      sortable: true,
      filterOptions: [
        { value: "Message", label: "Message" },
        { value: "Upcoming Programs", label: "Upcoming Programs" },
        { value: "News", label: "News" },
        { value: "Announcement", label: "Announcement" },
        { value: "Event", label: "Event" },
        { value: "Program", label: "Program" },
      ],
      render: (row: TActivity) => {
        const category = row.category || "Unknown";
        const { color, bgColor, label, icon } = getCategoryColor(category);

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
              borderRadius: "16px",
              border: `1px solid ${color}30`,
              px: 1.5,
              py: 0.5,
              minWidth: 100,
              textTransform: "capitalize",
              fontSize: "0.75rem",
              "& .MuiChip-label": {
                px: 0.5,
              },
              "&:hover": {
                backgroundColor: `${bgColor}80`,
                transform: "translateY(-1px)",
                boxShadow: `0 2px 8px ${color}20`,
              },
              transition: "all 0.2s ease-in-out",
            }}
          />
        );
      },
    },
    {
      id: "date",
      label: "Date",
      align: "center",
      minWidth: 130,
      type: "date",
      sortable: true,
      render: (row: TActivity) => {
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
      onClick: (row: TActivity) => handleOpenUpdateModal(row._id),
      tooltip: "Edit Activity",
      inMenu: false,
    },
    {
      label: "Delete",
      icon: <Delete fontSize="small" />,
      color: "error",
      onClick: (row: TActivity) => handleDelete(row),
      tooltip: "Delete Activity",
      inMenu: false,
    },
  ];

  const tableData = useMemo(() => {
    if (!activityData?.data?.activities) return [];

    return activityData.data.activities.map((activity: TActivity) => ({
      id: activity._id,
      ...activity,
    }));
  }, [activityData]);

  const { meta } = activityData?.data || { meta: {} };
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

  const handleSortChange = (columnId: string, direction: "asc" | "desc") => {
    // Handle sort logic if needed
  };

  if (isLoading) {
    return <Loading />;
  }

  return (
    <PageContainer title="Manage Recent Activity & News">
      <Card sx={{ p: 0, boxShadow: 3, borderRadius: 2, overflow: "hidden" }}>
        <BNPTable
          title="Recent Activity & News"
          subtitle={`Total ${totalCount} activities found`}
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
              ? `No activities found for "${searchTerm}"`
              : "No activities available. Create your first activity!"
          }
          maxHeight="70vh"
          serverSideSorting={false}
          stickyHeader={true}
          striped={true}
          hover={true}
          dense={false}

          cardSx={{
            border: "none",
            boxShadow: "none",
            borderRadius: 0,
          }}
          headerBackgroundColor="primary.main"
          actionMenuLabel="Actions"
        />

        <ActivityModal
          open={modalOpen}
          setOpen={handleCloseModal}
          mode={modalMode}
          activityId={selectedActivityId}
          onSuccess={handleModalSuccess}
        />
      </Card>
    </PageContainer>
  );
};

export default ActivityPage;
