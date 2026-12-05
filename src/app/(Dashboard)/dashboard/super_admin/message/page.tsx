"use client";
import PageContainer from "@/app/(Dashboard)/components/container/PageContainer";
import DashboardCard from "@/app/(Dashboard)/components/shared/DashboardCard";
import Loading from "@/components/Loading/Loading";
import BNPTable from "@/components/Table/Table";
import {
  useDeleteMessageMutation,
  useGetAllMessageQuery,
} from "@/redux/api/messageApi";
import { TMessage } from "@/types";
import { Column, RowAction } from "@/types/table";
import { SafeHtmlRenderer } from "@/utils/htmlRender";
import { CalendarToday, Delete, Edit } from "@mui/icons-material";
import { Box, Typography } from "@mui/material";
import Image from "next/image";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import MessageModal from "./_components/MessageModal";

const PrisonsPage = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "update">("create");
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [searchTerm, setSearchTerm] = useState("");

  const {
    data: messageData,
    isLoading,
    refetch,
  } = useGetAllMessageQuery({
    page: currentPage + 1,
    limit: rowsPerPage,
    searchTerm: searchTerm || undefined,
  });

  const [deleteMessage] = useDeleteMessageMutation();

  const handleOpenCreateModal = () => {
    setModalMode("create");
    setSelectedMessageId(null);
    setModalOpen(true);
  };

  const handleOpenUpdateModal = (id: string) => {
    setModalMode("update");
    setSelectedMessageId(id);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedMessageId(null);
  };

  const handleModalSuccess = () => {
    refetch();
  };

  const handleDelete = async (row: TMessage) => {
    Swal.fire({
      title: "Are you sure?",
      text: `You want to delete "${row.name_english}"!`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteMessage(row._id).unwrap();
          Swal.fire({
            title: "Deleted!",
            text: "Your message has been deleted.",
            icon: "success",
          });
          refetch();
        } catch (err: any) {
          toast.error(err.message);
        }
      }
    });
  };

  //  for the table
  const columns: Column[] = [
    {
      id: "image",
      label: "Image",
      align: "center",
      minWidth: 100,
      render: (row: TMessage) => (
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
                alt={row.name_english || "message"}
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
      id: "name_english",
      label: "Title/Name",
      align: "center",
      minWidth: 150,
      filterable: true,
      sortable: true,
      render: (row: TMessage) => (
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
          {row.name_english || row.name_bangla || "Untitled Message"}
        </Typography>
      ),
    },
    {
      id: "english_description",
      label: "Description",
      align: "center",
      minWidth: 250,
      filterable: true,
      sortable: true,
      render: (row: TMessage) => (
        <SafeHtmlRenderer
          content={row.english_description || row.bangla_description}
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
      render: (row: TMessage) => {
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

  // Row actions
  const rowActions: RowAction[] = [
    {
      label: "Edit",
      icon: <Edit fontSize="small" />,
      color: "primary",
      onClick: (row: TMessage) => handleOpenUpdateModal(row._id),
      tooltip: "Edit Message",
      inMenu: false,
    },
    {
      label: "Delete",
      icon: <Delete fontSize="small" />,
      color: "error",
      onClick: (row: TMessage) => handleDelete(row),
      tooltip: "Delete Message",
      inMenu: false,
    },
  ];

  const tableData = useMemo(() => {
    if (!messageData?.data?.messages) return [];

    return messageData.data.messages
      .map((message: TMessage) => ({
        id: message._id,
        ...message,
      }))
      .sort((a: TMessage, b: TMessage) => {
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();
        return dateB - dateA;
      });
  }, [messageData]);

  const { meta } = messageData?.data || { meta: {} };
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
    <PageContainer title="Manage Message">
      <DashboardCard>
        <Box>
          <BNPTable
            title="Messages"
            subtitle={`Total ${totalCount} messages found`}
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
                ? `No messages found for "${searchTerm}"`
                : "No messages available. Create your first message!"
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

          <MessageModal
            open={modalOpen}
            setOpen={handleCloseModal}
            mode={modalMode}
            messageId={selectedMessageId}
            onSuccess={handleModalSuccess}
          />
        </Box>
      </DashboardCard>
    </PageContainer>
  );
};

export default PrisonsPage;