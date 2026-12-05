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
import DeleteIcon from "@mui/icons-material/Delete";
import { Button, Pagination, Stack, Typography } from "@mui/material";
import TableContainer from "@mui/material/TableContainer";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import PageContainer from "@/app/(Dashboard)/components/container/PageContainer";
import DashboardCard from "@/app/(Dashboard)/components/shared/DashboardCard";
import { toast } from "sonner";
import Image from "next/image";
import Swal from "sweetalert2";
import { TAbout } from "@/types";
import { useDeleteAboutMutation, useGetAllAboutQuery } from "@/redux/api/aboutApi";
import Loading from "@/components/Loading/Loading";
import AboutModal from "../about/_components/AboutModal";

const HistoryPage = () => {
    const [modalOpen, setModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<"create" | "update">("create");
    const [selectedAboutId, setSelectedAboutId] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const { data: aboutData, isLoading, refetch } = useGetAllAboutQuery({ page: currentPage, limit: 5 });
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

    const handleDelete = async (id: string) => {
        Swal.fire({
            title: "Are you sure?",
            text: "You want to delete this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!"
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await deleteAbout(id).unwrap();
                    Swal.fire({
                        title: "Deleted!",
                        text: "Your about has been deleted.",
                        icon: "success"
                    });
                    refetch();
                } catch (err: any) {
                    toast.error(err.message);
                }
            }
        });
    };

    if (isLoading) {
        return <Loading />
    }

    const { meta } = aboutData?.data || { meta: {}, abouts: [] };
    const { totalPage = 5 } = meta || {};

    const handlePageChange = (event: React.ChangeEvent<unknown>, page: number) => {
        setCurrentPage(page);
    };

    const formatDate = (dateString: string | number | Date) => {
        const date = new Date(dateString);
        const day = date.getDate().toString().padStart(2, "0");
        const month = (date.getMonth() + 1).toString().padStart(2, "0");
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    }

    const iconButtonStyle = {
        width: '30px',
        height: '30px',
        borderRadius: '100%',
        padding: '0px',
        color: 'white',
        background: 'red',
        marginLeft: '2px',
        marginRight: '2px',
        '&:hover': {
            background: 'black',
            color: 'white',
        },
    };

    const iconStyle = { fontSize: '20px' };

    return (
        <PageContainer title="Create About">
            <DashboardCard>
                <Box>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                        <Typography variant="h5" fontWeight="bold">
                            About & History
                        </Typography>
                        <Button
                            onClick={handleOpenCreateModal}
                            startIcon={<AddCircleOutlineIcon />}
                            variant="contained"
                        >
                            Create About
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
                                        <TableCell align="center">Category</TableCell>
                                        <TableCell align="center">Description</TableCell>
                                        <TableCell align="center">Created Date</TableCell>
                                        <TableCell align="center">Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {aboutData?.data?.abouts?.map((data: TAbout, index: number) => {
                                        const serialNumber = (currentPage - 1) * 5 + index + 1;
                                        return (
                                            <TableRow
                                                key={data._id}
                                                sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                                            >
                                                <TableCell align="center">{serialNumber}</TableCell>
                                                <TableCell align="center">
                                                    {data?.images?.slice(0, 1).map((img, imgIndex) => (
                                                        <Image
                                                            key={imgIndex}
                                                            width={50}
                                                            height={50}
                                                            className="w-50 rounded-sm"
                                                            src={img}
                                                            alt="about"
                                                        />
                                                    ))}
                                                </TableCell>
                                                <TableCell align="center">{data.title_bangla?.slice(0, 20)}...</TableCell>
                                                <TableCell align="center">{data.category}</TableCell>
                                                <TableCell align="center">{data.description_banlga?.slice(0, 30)}...</TableCell>
                                                <TableCell align="center">{formatDate(data.date)}</TableCell>
                                                <TableCell align="center">
                                                    <div className="flex justify-center gap-2">
                                                        <IconButton
                                                            sx={{ ...iconButtonStyle, background: '#216740' }}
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
                                                            <DeleteIcon sx={iconStyle} className="text-red-600" />
                                                        </IconButton>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )
                                    })}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Box>

                    <AboutModal
                        open={modalOpen}
                        setOpen={handleCloseModal}
                        mode={modalMode}
                        aboutId={selectedAboutId}
                        onSuccess={handleModalSuccess}
                    />
                </Box>
            </DashboardCard>

            <Stack spacing={2} display="flex" justifyContent="center" alignItems="center" marginTop="20px">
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

export default HistoryPage;