"use client";
import PageContainer from "@/app/(Dashboard)/components/container/PageContainer";
import DashboardCard from "@/app/(Dashboard)/components/shared/DashboardCard";
import Loading from "@/components/Loading/Loading";
import BNPTable from "@/components/Table/Table";
import {
  useDeleteProjectMutation,
  useGetAllProjectQuery,
} from "@/redux/api/projectApi";
import { TProject } from "@/types/project";
import { Column, RowAction } from "@/types/table";
import { Add, Delete, Edit } from "@mui/icons-material";
import { Box, Button, Typography } from "@mui/material";
import Image from "next/image";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import ProjectModal from "./_components/ProjectModal";

const ProjectsPage = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "update">("create");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [searchTerm, setSearchTerm] = useState("");

  const {
    data: projectData,
    isLoading,
    refetch,
  } = useGetAllProjectQuery({
    page: currentPage + 1,
    limit: rowsPerPage,
    sort: "createdAt",
    order: "desc",
    searchTerm: searchTerm || undefined,
  });

  const [deleteProject] = useDeleteProjectMutation();

  const handleOpenCreateModal = () => {
    setModalMode("create");
    setSelectedProjectId(null);
    setModalOpen(true);
  };

  const handleOpenUpdateModal = (id: string) => {
    setModalMode("update");
    setSelectedProjectId(id);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedProjectId(null);
  };

  const handleModalSuccess = () => {
    refetch();
  };

  const handleDelete = async (row: TProject) => {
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
          await deleteProject(row._id).unwrap();
          Swal.fire({
            title: "Deleted!",
            text: "Your project has been deleted.",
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
      render: (row: TProject) => (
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
                alt={row.english_title || "project"}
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
      render: (row: TProject) => (
        <Box sx={{ textAlign: "center" }}>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              color: "text.primary",
              mb: 0.5,
            }}
          >
            {row.english_title?.slice(0, 20) || row.bangla_title?.slice(0, 20) || "No Title"}...
          </Typography>
          {row.bangla_title && (
            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                display: "block",
              }}
            >
              {row.bangla_title?.slice(0, 15)}...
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
      render: (row: TProject) => (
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
          {row.english_short_description?.slice(0, 30) ||
            row.bangla_short_description?.slice(0, 30) ||
            "No description"}...
        </Typography>
      ),
    },
    {
      id: "date",
      label: "Created Date",
      align: "center",
      minWidth: 130,
      type: "date",
      sortable: true,
      render: (row: TProject) => {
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
      onClick: (row: TProject) => handleOpenUpdateModal(row._id),
      tooltip: "Edit Project",
      inMenu: false,
    },
    {
      label: "Delete",
      icon: <Delete fontSize="small" />,
      color: "error",
      onClick: (row: TProject) => handleDelete(row),
      tooltip: "Delete Project",
      inMenu: false,
    },
  ];

  const tableData = useMemo(() => {
    if (!projectData?.data?.projects) return [];

    return projectData.data.projects
      .map((project: TProject) => ({
        id: project._id,
        ...project,
      }))
      .sort((a: TProject, b: TProject) => {
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();
        return dateB - dateA;
      });
  }, [projectData]);

  const { meta } = projectData?.data || { meta: {} };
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
  };

  if (isLoading) {
    return <Loading />;
  }

  return (
    <PageContainer title="Manage Projects">
      <DashboardCard>
        <Box>
          <BNPTable
            title="All Projects"
            subtitle={`Total ${totalCount} projects found`}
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
                ? `No projects found for "${searchTerm}"`
                : "No projects available. Create your first project!"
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

          <ProjectModal
            open={modalOpen}
            setOpen={handleCloseModal}
            mode={modalMode}
            projectId={selectedProjectId}
            onSuccess={handleModalSuccess}
          />
        </Box>
      </DashboardCard>
    </PageContainer>
  );
};

export default ProjectsPage;