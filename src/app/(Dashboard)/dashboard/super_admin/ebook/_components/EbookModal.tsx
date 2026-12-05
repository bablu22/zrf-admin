"use client";

import ZRFForm from "@/components/Forms/Form";
import ZRFInput from "@/components/Forms/Input";
import ZRFAutoComplete from "@/components/Forms/AutoComplete";
import ZRFDatePicker from "@/components/Forms/DatePicker";
import ZRFImageUpload from "@/components/Forms/FileUpload";
import PdfUploader from "@/components/Forms/PdfUploader";
import { Box, Button, Grid, styled, Typography } from "@mui/material";
import React, { useEffect, useState } from "react";
import { FieldValues } from "react-hook-form";
import GlobalImageSelector from "@/components/Shared/ImageSelector/GlobalImageSelector";
import { toast } from "sonner";
import BNPRightSideModal from "@/components/Shared/Modal/RightSideOpenModal";
import {
    useCreateEbookMutation,
    useGetSingleEbookQuery,
    useUpdateEbookMutation,
} from "@/redux/api/ebookApi";
import { tags } from "@/constant/oppressed";
import { TEbook } from "@/types/api.types";
import { TEbookModalProps } from "@/types";
import { FormContainer, FormSection } from "@/styles/tableStyle";

const EbookModal = ({
    open,
    setOpen,
    mode,
    ebookId,
    onSuccess,
}: TEbookModalProps) => {
    const [pdfUrls, setPdfUrls] = useState<string[]>([]);
    const [images, setImages] = useState<string[]>([]);
    const [imageOpen, setImageOpen] = useState(false);
    const [isClient, setIsClient] = useState(false);

    const [createEbook] = useCreateEbookMutation();
    const [updateEbook] = useUpdateEbookMutation();

    const { data: ebookData, isLoading } = useGetSingleEbookQuery(
        ebookId || undefined,
        { skip: mode !== "update" || !ebookId },
    );

    const singleData = ebookData?.data as TEbook;

    useEffect(() => {
        setIsClient(true);
    }, []);
    useEffect(() => {
        if (mode === "update" && singleData) {
            setImages(singleData?.images || []);
            setPdfUrls(singleData?.ebook ? [singleData.ebook] : []);
        } else if (mode === "create") {
            setImages([]);
            setPdfUrls([]);
        }
    }, [singleData, mode]);

    const handleSubmit = async (values: FieldValues) => {
        const modifiedValues = {
            ...values,
            images: images,
            ebook: pdfUrls[0] || "",
            category: values.category || [],
            sub_category: values.sub_category || [],
        };

        try {
            let res;

            if (mode === "create") {
                res = await createEbook(modifiedValues).unwrap();
            } else if (mode === "update" && ebookId) {
                res = await updateEbook({ ...modifiedValues, id: ebookId }).unwrap();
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
        name: singleData?.name || "",
        title: singleData?.title || "",
        post_by: singleData?.post_by || "",
        author: singleData?.author || "",
        ebook: singleData?.ebook || "",
        tag: singleData?.tag || "",
        date: singleData?.date || "",
        category: singleData?.category || [],
        sub_category: singleData?.sub_category || [],
        images: singleData?.images || [],
    };

    const modalTitle = mode === "create" ? "Add Ebook" : "Update Ebook";

    const submitButtonText = mode === "create" ? "Add Ebook" : "Update Ebook";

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

    const boxStyle = {
        display: {
            md: "flex",
            sm: "block",
        },
        width: {
            md: "200px",
            sm: "100px",
        },
    };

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
                                        alignItems="center"
                                        justifyContent="center"
                                        margin="0 auto"
                                        sx={boxStyle}
                                    >
                                        <PdfUploader
                                            name="ebook"
                                            setPdfUrls={setPdfUrls}
                                            pdfUrls={pdfUrls}
                                            label="Upload PDF Ebook"
                                        />
                                        <ZRFImageUpload
                                            name="images"
                                            setImageUrls={setImages}
                                            imageUrls={images}
                                            label="Select Ebook Cover"
                                            onClick={() => setImageOpen(true)}
                                        />
                                    </Box>
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="name"
                                        label="Ebook Name"
                                        placeholder="Enter ebook name"
                                        autoFocus={mode === "create"}
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="title"
                                        label="Title"
                                        placeholder="Enter title"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="post_by"
                                        label="Posted By (Admin Name)"
                                        placeholder="Enter admin name"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="author"
                                        label="Author Name"
                                        placeholder="Enter author name"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFAutoComplete
                                        fullWidth
                                        name="category"
                                        label="Category"
                                        options={tags}
                                        placeholder="Select category"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFAutoComplete
                                        fullWidth
                                        name="sub_category"
                                        label="Sub Category"
                                        options={tags}
                                        placeholder="Select sub category"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFAutoComplete
                                        fullWidth
                                        name="tag"
                                        label="Tags"
                                        options={tags}
                                        placeholder="Select tags"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFDatePicker fullWidth name="date" label="Published Date" />
                                </Grid>
                            </Grid>

                            <Box display="flex" justifyContent="center" marginTop="20px">
                                <Button type="submit" variant="contained">
                                    {submitButtonText}
                                </Button>
                            </Box>
                        </FormSection>
                    </ZRFForm>
                </FormContainer>
            </BNPRightSideModal>

            <GlobalImageSelector
                open={imageOpen}
                onClose={() => setImageOpen(false)}
                setSelectedImage={setImages}
                mode="multiple"
                selectedImage={images}
            />
        </>
    );
};

export default EbookModal;
