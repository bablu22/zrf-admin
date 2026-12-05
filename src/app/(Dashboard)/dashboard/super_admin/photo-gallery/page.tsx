"use client";
import React, { useState } from "react";
import Box from "@mui/material/Box";
import Table from "@mui/material/Table";
import Paper from "@mui/material/Paper";
import TableRow from "@mui/material/TableRow";
import TableBody from "@mui/material/TableBody";
import EditIcon from "@mui/icons-material/Edit";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import IconButton from "@mui/material/IconButton";
import Image from "next/image";
import DeleteIcon from "@mui/icons-material/Delete";
import { Button, Pagination, Stack, Typography } from "@mui/material";
import TableContainer from "@mui/material/TableContainer";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import PageContainer from "@/app/(Dashboard)/components/container/PageContainer";
import DashboardCard from "@/app/(Dashboard)/components/shared/DashboardCard";
import { toast } from "sonner";
import Swal from "sweetalert2";
import PhotoGalleryModal from "./_components/PhotoGalleryModal";
import {
    useDeleteImgGalleryMutation,
    useGetAllImgGalleryQuery,
} from "@/redux/api/imageGalleryApi";
import { TImgGallery } from "@/types";
import Loading from "@/components/Loading/Loading";

const ReportPage = () => {
    const [modalOpen, setModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<"create" | "update">("create");
    const [selectedGalleryId, setSelectedGalleryId] = useState<string | null>(
        null,
    );
    const [currentPage, setCurrentPage] = useState(1);

    const {
        data: galleryData,
        isLoading,
        refetch,
    } = useGetAllImgGalleryQuery({
        page: currentPage,
        limit: 5,
    });

    const [deleteImgGallery] = useDeleteImgGalleryMutation();

    const handleOpenCreateModal = () => {
        setModalMode("create");
        setSelectedGalleryId(null);
        setModalOpen(true);
    };

    const handleOpenUpdateModal = (id: string) => {
        setModalMode("update");
        setSelectedGalleryId(id);
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setModalOpen(false);
        setSelectedGalleryId(null);
    };

    const handleModalSuccess = () => {
        refetch();
    };

    if (isLoading) {
        return <Loading />;
    }

    const handleDelete = async (id: string) => {
        Swal.fire({
            title: "Are you sure?",
            text: "You want to delete this gallery!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!",
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await deleteImgGallery(id).unwrap();
                    Swal.fire({
                        title: "Deleted!",
                        text: "Your gallery has been deleted.",
                        icon: "success",
                    });
                    refetch();
                } catch (err: any) {
                    toast.error(err.message);
                }
            }
        });
    };

    const { meta, galleries = [] } = galleryData?.data || {
        meta: {},
        galleries: [],
    };
    const { totalPage = 5 } = meta || {};

    const handlePageChange = (
        event: React.ChangeEvent<unknown>,
        page: number,
    ) => {
        setCurrentPage(page);
    };

    const iconButtonStyle = {
        width: "30px",
        height: "30px",
        borderRadius: "100%",
        padding: "0px",
        color: "white",
        background: "red",
        marginLeft: "2px",
        marginRight: "2px",
        "&:hover": {
            background: "black",
            color: "white",
        },
    };

    const iconStyle = { fontSize: "20px" };

    const sortedGalleryData = [...galleries].sort((a, b) => {
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();
        return dateB - dateA;
    });

    const formatDate = (dateString: string) => {
        if (!dateString) return "N/A";
        const date = new Date(dateString);
        return date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    return (
        <PageContainer title="Gallery">
            <DashboardCard>
                <Box>
                    <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={3}
                    >
                        <Typography variant="h5" fontWeight="bold">
                            All Gallery
                        </Typography>
                        <Button
                            onClick={handleOpenCreateModal}
                            startIcon={<AddCircleOutlineIcon />}
                            variant="contained"
                        >
                            Create Gallery
                        </Button>
                    </Box>

                    <Box bgcolor="white" padding={3} borderRadius={2} boxShadow={1}>
                        <TableContainer component={Paper}>
                            <Table aria-label="simple table">
                                <TableHead>
                                    <TableRow>
                                        <TableCell align="center">SL No</TableCell>
                                        <TableCell align="center">Image</TableCell>
                                        <TableCell align="center">Title</TableCell>
                                        <TableCell align="center">Created At</TableCell>
                                        <TableCell align="center">Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {sortedGalleryData?.map(
                                        (data: TImgGallery, index: number) => {
                                            const serialNumber = (currentPage - 1) * 5 + index + 1;
                                            return (
                                                <TableRow
                                                    key={data._id}
                                                    sx={{
                                                        "&:last-child td, &:last-child th": { border: 0 },
                                                        "&:hover": {
                                                            backgroundColor: "rgba(0, 0, 0, 0.02)",
                                                        },
                                                    }}
                                                >
                                                    <TableCell align="center">{serialNumber}</TableCell>
                                                    <TableCell align="center">
                                                        {data?.thumnailImages
                                                            ?.slice(0, 1)
                                                            .map((img, imgIndex) => (
                                                                <Box
                                                                    key={imgIndex}
                                                                    sx={{
                                                                        width: 60,
                                                                        height: 60,
                                                                        position: "relative",
                                                                        borderRadius: 1,
                                                                        overflow: "hidden",
                                                                        border: "1px solid #e0e0e0",
                                                                        margin: "0 auto",
                                                                    }}
                                                                >
                                                                    <Image
                                                                        width={60}
                                                                        height={60}
                                                                        src={img}
                                                                        alt={`Gallery ${data.title_of_english}`}
                                                                        style={{
                                                                            objectFit: "cover",
                                                                            width: "100%",
                                                                            height: "100%",
                                                                        }}
                                                                    />
                                                                </Box>
                                                            ))}
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <Typography variant="body2" fontWeight={500}>
                                                            {data.title_of_english ||
                                                                data.title_of_bangla ||
                                                                "Untitled"}
                                                        </Typography>
                                                        {data.title_of_bangla && (
                                                            <Typography
                                                                variant="caption"
                                                                color="text.secondary"
                                                                display="block"
                                                            >
                                                                {data.title_of_bangla}
                                                            </Typography>
                                                        )}
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <Typography variant="body2">
                                                            {formatDate(data.date)}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <Box display="flex" justifyContent="center" gap={1}>
                                                            <IconButton
                                                                sx={{
                                                                    ...iconButtonStyle,
                                                                    background: "#216740",
                                                                }}
                                                                title="Edit"
                                                                onClick={() => handleOpenUpdateModal(data._id)}
                                                            >
                                                                <EditIcon sx={iconStyle} />
                                                            </IconButton>
                                                            <IconButton
                                                                sx={iconButtonStyle}
                                                                onClick={() => handleDelete(data._id)}
                                                                title="Delete"
                                                            >
                                                                <DeleteIcon sx={iconStyle} />
                                                            </IconButton>
                                                        </Box>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        },
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Box>

                    <PhotoGalleryModal
                        open={modalOpen}
                        setOpen={handleCloseModal}
                        mode={modalMode}
                        galleryId={selectedGalleryId}
                        onSuccess={handleModalSuccess}
                    />
                </Box>
            </DashboardCard>

            <Stack
                spacing={2}
                display="flex"
                justifyContent="center"
                alignItems="center"
                marginTop="20px"
            >
                <Pagination
                    count={totalPage}
                    page={currentPage}
                    onChange={handlePageChange}
                    color="primary"
                    variant="outlined"
                    shape="rounded"
                />
            </Stack>
        </PageContainer>
    );
};

export default ReportPage;
