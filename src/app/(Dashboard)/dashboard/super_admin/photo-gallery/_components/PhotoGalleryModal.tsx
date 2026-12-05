"use client";

import ZRFForm from "@/components/Forms/Form";
import ZRFInput from "@/components/Forms/Input";
import ZRFDatePicker from "@/components/Forms/DatePicker";
import BNPImageUpload from "@/components/Forms/FileUpload";
import { Box, Button, Grid, styled, Typography } from "@mui/material";
import React, { useEffect, useState } from "react";
import { FieldValues } from "react-hook-form";
import GlobalImageSelector from "@/components/Shared/ImageSelector/GlobalImageSelector";
import { toast } from "sonner";
import BNPRightSideModal from "@/components/Shared/Modal/RightSideOpenModal";
import {
    useCreateImgGalleryMutation,
    useGetSingleImgGalleryQuery,
    useUpdateImgGalleryMutation,
} from "@/redux/api/imageGalleryApi";
import { FormContainer, FormSection } from "@/styles/tableStyle";

const PhotoGalleryModal = ({
    open,
    setOpen,
    mode,
    galleryId,
    onSuccess,
}: any) => {
    const [thumnailImages, setThumnailImages] = useState<string[]>([]);
    const [thumnailImgOpen, setThumnailImgOpen] = useState(false);
    const [isClient, setIsClient] = useState(false);

    // API Hooks
    const [createImgGallery] = useCreateImgGalleryMutation();
    const [updateImgGallery] = useUpdateImgGalleryMutation();

    const { data: galleryData, isLoading } = useGetSingleImgGalleryQuery(
        galleryId || undefined,
        { skip: mode !== "update" || !galleryId },
    );

    const singleData = galleryData?.data;

    useEffect(() => {
        setIsClient(true);
    }, []);
    useEffect(() => {
        if (mode === "update" && singleData) {
            setThumnailImages(singleData?.thumnailImages || []);
        } else if (mode === "create") {
            setThumnailImages([]);
        }
    }, [singleData, mode]);

    const handleSubmit = async (values: FieldValues) => {
        const modifiedValues = {
            ...values,
            thumnailImages: thumnailImages,
        };

        try {
            let res;

            if (mode === "create") {
                res = await createImgGallery(modifiedValues).unwrap();
            } else if (mode === "update" && galleryId) {
                res = await updateImgGallery({
                    ...modifiedValues,
                    id: galleryId,
                }).unwrap();
            }

            toast.success(res?.message || "Operation successful", {
                duration: 1000,
            });

            setOpen(false);
            if (onSuccess) {
                onSuccess();
            }
        } catch (err: any) {
            toast.error(err?.data?.message || err.message || "An error occurred");
        }
    };

    const defaultValues = {
        title_of_english: singleData?.title_of_english || "",
        title_of_bangla: singleData?.title_of_bangla || "",
        thumnailImages: singleData?.thumnailImages || [],
        date: singleData?.date || "",
    };

    const modalTitle = mode === "create" ? "Create Gallery" : "Update Gallery";

    const submitButtonText = mode === "create" ? "Add Gallery" : "Update Gallery";

    if (!isClient) {
        return null;
    }

    if (mode === "update" && isLoading) {
        return (
            <BNPRightSideModal open={open} setOpen={setOpen} title={modalTitle}>
                <Box display="flex" justifyContent="center" alignItems="center" p={4}>
                    <Typography>Loading...</Typography>
                </Box>
            </BNPRightSideModal>
        );
    }

    return (
        <>
            <BNPRightSideModal
                open={open}
                setOpen={setOpen}
                title={modalTitle}
                sx={{ width: "600px" }}
            >
                <FormContainer>
                    <ZRFForm
                        onSubmit={handleSubmit}
                        defaultValues={mode === "update" ? defaultValues : undefined}
                    >
                        <FormSection>
                            <Grid container spacing={2}>
                                <Grid item md={12} sm={12}>
                                    <Box
                                        display="flex"
                                        alignItems="center"
                                        justifyContent="center"
                                        margin="0 auto"
                                        width="100%"
                                        maxWidth="500px"
                                    >
                                        <BNPImageUpload
                                            name="thumnailImages"
                                            setImageUrls={setThumnailImages}
                                            imageUrls={thumnailImages}
                                            label="Gallery Images"
                                            onClick={() => setThumnailImgOpen(true)}
                                        />
                                    </Box>
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFDatePicker fullWidth name="date" label="Post Date" />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="title_of_bangla"
                                        label="Title in Bangla"
                                        placeholder="Enter title in Bangla"
                                        autoFocus={mode === "create"}
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="title_of_english"
                                        label="Title in English"
                                        placeholder="Enter title in English"
                                    />
                                </Grid>
                            </Grid>

                            <Box display="flex" justifyContent="center" marginTop="20px">
                                <Button type="submit" variant="contained" fullWidth>
                                    {submitButtonText}
                                </Button>
                            </Box>
                        </FormSection>
                    </ZRFForm>
                </FormContainer>
            </BNPRightSideModal>

            <GlobalImageSelector
                open={thumnailImgOpen}
                onClose={() => setThumnailImgOpen(false)}
                setSelectedImage={setThumnailImages}
                mode="multiple"
                selectedImage={thumnailImages}
            />
        </>
    );
};

export default PhotoGalleryModal;
