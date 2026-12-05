// app/(Dashboard)/videos/page.tsx
"use client";
import PageContainer from "@/app/(Dashboard)/components/container/PageContainer";
import DashboardCard from "@/app/(Dashboard)/components/shared/DashboardCard";
import Loading from "@/components/Loading/Loading";
import BNPTable from "@/components/Table/Table";
import {
  useDeleteVideoMutation,
  useGetAllVideoQuery,
} from "@/redux/api/videoApi";
import { TVideo } from "@/types";
import { Column, RowAction } from "@/types/table";
import {
  Add,
  CalendarToday,
  Delete,
  Edit,
  Link as LinkIcon,
  PlayCircle,
} from "@mui/icons-material";
import { Box, Button, Typography } from "@mui/material";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import VideoModal from "./_components/VideoModal";

const extractYouTubeId = (url: string) => {
  if (!url) return null;
  const regExp =
    /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[7].length === 11 ? match[7] : null;
};

// Function to get video thumbnail from YouTube URL
const getYouTubeThumbnail = (url: string) => {
  const videoId = extractYouTubeId(url);
  if (!videoId) return null;
  return `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
};

const VideoPage = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "update">("create");
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [searchTerm, setSearchTerm] = useState("");

  const {
    data: videoData,
    isLoading,
    refetch,
  } = useGetAllVideoQuery({
    page: currentPage + 1,
    limit: rowsPerPage,
    searchTerm: searchTerm || undefined,
  });

  const [deleteVideo] = useDeleteVideoMutation();

  const handleCreateOpen = () => {
    setModalMode("create");
    setSelectedVideoId(null);
    setModalOpen(true);
  };

  const handleUpdateOpen = (id: string) => {
    setModalMode("update");
    setSelectedVideoId(id);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedVideoId(null);
  };

  const handleDelete = async (row: TVideo) => {
    Swal.fire({
      title: "Are you sure?",
      text: `You want to delete this video!`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteVideo(row._id).unwrap();
          Swal.fire({
            title: "Deleted!",
            text: "Your video has been deleted.",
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
      id: "thumbnail",
      label: "Preview",
      align: "center",
      minWidth: 100,
      render: (row: TVideo) => {
        const thumbnail = getYouTubeThumbnail(row.video_url);

        return (
          <Box sx={{ display: "flex", justifyContent: "center" }}>
            {thumbnail ? (
              <Box
                sx={{
                  width: 80,
                  height: 60,
                  borderRadius: "6px",
                  overflow: "hidden",
                  position: "relative",
                  border: "1px solid #e0e0e0",
                  boxShadow: 1,
                  background: "#000",
                  "&:hover": {
                    "& .play-icon": {
                      opacity: 1,
                    },
                  },
                }}
              >
                <Box
                  component="img"
                  src={thumbnail}
                  alt="Video thumbnail"
                  sx={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    opacity: 0.8,
                  }}
                />
                <Box
                  className="play-icon"
                  sx={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    opacity: 0.7,
                    transition: "opacity 0.2s",
                  }}
                >
                  <PlayCircle sx={{ fontSize: 30, color: "#fff" }} />
                </Box>
              </Box>
            ) : (
              <Box
                sx={{
                  width: 80,
                  height: 60,
                  borderRadius: "6px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "1px dashed #e0e0e0",
                  background: "#f5f5f5",
                }}
              >
                <LinkIcon sx={{ fontSize: 24, color: "#666" }} />
              </Box>
            )}
          </Box>
        );
      },
    },
    {
      id: "video_title",
      label: "Title",
      align: "center",
      minWidth: 150,
      filterable: true,
      sortable: true,
      render: (row: TVideo) => (
        <Box sx={{ textAlign: "center" }}>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 600,
              color: "text.primary",
              mb: 0.5,
            }}
          >
            {row.video_title_english ||
              row.video_title_bangla ||
              "Untitled Video"}
          </Typography>
        </Box>
      ),
    },
    {
      id: "video_url",
      label: "Video URL",
      align: "center",
      minWidth: 200,
      filterable: true,
      sortable: true,
      render: (row: TVideo) => (
        <Box sx={{ textAlign: "center" }}>
          <Button
            component="a"
            href={row.video_url}
            target="_blank"
            rel="noopener noreferrer"
            startIcon={<PlayCircle fontSize="small" />}
            variant="outlined"
            size="small"
            sx={{
              borderRadius: "6px",
              borderColor: "#ff0000",
              color: "#ff0000",
              "&:hover": {
                backgroundColor: "rgba(255, 0, 0, 0.04)",
                borderColor: "#cc0000",
              },
              maxWidth: 180,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            Watch Video
          </Button>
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
      render: (row: TVideo) => {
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

  // row actions
  const rowActions: RowAction[] = [
    {
      label: "Edit",
      icon: <Edit fontSize="small" />,
      color: "primary",
      onClick: (row: TVideo) => handleUpdateOpen(row._id),
      tooltip: "Edit Video",
      inMenu: false,
    },
    {
      label: "Delete",
      icon: <Delete fontSize="small" />,
      color: "error",
      onClick: (row: TVideo) => handleDelete(row),
      tooltip: "Delete Video",
      inMenu: false,
    },
  ];

  const tableData = useMemo(() => {
    if (!videoData?.data?.videos) return [];

    return videoData.data.videos
      .map((video: TVideo) => ({
        id: video._id,
        ...video,
      }))
      .sort((a: TVideo, b: TVideo) => {
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();
        return dateB - dateA;
      });
  }, [videoData]);

  const { meta } = videoData?.data || { meta: {} };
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
    <PageContainer title="Manage Videos">
      <DashboardCard>
        <Box>
          <BNPTable
            title="All Videos"
            subtitle={`Total ${totalCount} videos found`}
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
                ? `No videos found for "${searchTerm}"`
                : "No videos available. Create your first video!"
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

          <VideoModal
            open={modalOpen}
            setOpen={handleCloseModal}
            mode={modalMode}
            videoId={selectedVideoId}
            refetch={refetch}
          />
        </Box>
      </DashboardCard>
    </PageContainer>
  );
};

export default VideoPage;
