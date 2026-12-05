"use client";

import ZRFForm from "@/components/Forms/Form";
import ZRFInput from "@/components/Forms/Input";
import { Box, Button, Grid, styled, Typography } from "@mui/material";
import React, { useEffect, useState } from "react";
import { FieldValues } from "react-hook-form";
import GlobalImageSelector from "@/components/Shared/ImageSelector/GlobalImageSelector";
import { toast } from "sonner";
import BNPImageUpload from "@/components/Forms/FileUpload";
import BNPRightSideModal from "@/components/Shared/Modal/RightSideOpenModal";

import BNPTextArea from "@/components/Forms/TextArea";
import ZRFSelect from "@/components/Forms/Select";
import { bannerCategory } from "@/types";
import { TBanner } from "@/types";

import { FormContainer, FormSection } from "@/styles/tableStyle";
import { useCreateBannerMutation, useGetSingleBannerQuery, useUpdateBannerMutation } from "@/redux/api/bannerApi";

type TBannerModalProps = {
    open: boolean;
    setOpen: React.Dispatch<React.SetStateAction<boolean>>;
    mode: "create" | "update";
    bannerId?: string | null;
    onSuccess?: () => void;
};

const BannerModal = ({
    open,
    setOpen,
    mode,
    bannerId,
    onSuccess,
}: TBannerModalProps) => {
    const [thumnailImages, setThumnailImages] = useState<string[]>([]);
    const [thumnailImgOpen, setThumnailImgOpen] = useState(false);
    const [isClient, setIsClient] = useState(false);
    const [createBanner] = useCreateBannerMutation();
    const [updateBanner] = useUpdateBannerMutation();

    const { data: bannerData, isLoading } = useGetSingleBannerQuery(
        bannerId || undefined,
        { skip: mode !== "update" || !bannerId },
    );

    const singleData = bannerData?.data as TBanner;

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
                res = await createBanner(modifiedValues).unwrap();
            } else if (mode === "update" && bannerId) {
                res = await updateBanner({ ...modifiedValues, id: bannerId }).unwrap();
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
        thumnailImages: singleData?.thumnailImages || [],
        createdAt: singleData?.createdAt || "",
        english_title: singleData?.english_title || "",
        bangla_title: singleData?.bangla_title || "",
        bangla_short_description: singleData?.bangla_short_description || "",
        english_short_description: singleData?.english_short_description || "",
        category: singleData?.category || "",
    };

    const modalTitle =
        mode === "create" ? "Create Welcome & Banner" : "Update Welcome & Banner";

    const submitButtonText =
        mode === "create" ? "Add Welcome & Banner" : "Update Welcome & Banner";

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
                sx={{ width: "900px" }}
                open={open}
                setOpen={setOpen}
                title={modalTitle}
            >
                <FormContainer>
                    <ZRFForm
                        onSubmit={handleSubmit}
                        defaultValues={mode === "update" ? defaultValues : undefined}
                    >
                        <FormSection>
                            <Grid container spacing={2}>
                                <Grid item md={12} sm={12}>
                                    <BNPImageUpload
                                        name="thumnailImages"
                                        setImageUrls={setThumnailImages}
                                        imageUrls={thumnailImages}
                                        label="Gallery Image"
                                        onClick={() => setThumnailImgOpen(true)}
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="bangla_title"
                                        label="Title In Bangla"
                                        autoFocus={mode === "create"}
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="english_title"
                                        label="Title In English"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12} xs={12}>
                                    <ZRFSelect
                                        fullWidth
                                        name="category"
                                        label="Category"
                                        items={bannerCategory}
                                        size="medium"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <BNPTextArea
                                        fullWidth
                                        name="bangla_short_description"
                                        label="Short Description Bangla"
                                        maxRows={8}
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <BNPTextArea
                                        fullWidth
                                        name="english_short_description"
                                        label="Short Description English"
                                        maxRows={8}
                                    />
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
                open={thumnailImgOpen}
                onClose={() => setThumnailImgOpen(false)}
                setSelectedImage={setThumnailImages}
                mode="multiple"
                selectedImage={thumnailImages}
            />
        </>
    );
};

export default BannerModal;
