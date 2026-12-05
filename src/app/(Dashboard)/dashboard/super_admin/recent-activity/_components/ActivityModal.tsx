"use client";

import ZRFForm from "@/components/Forms/Form";
import ZRFInput from "@/components/Forms/Input";
import ZRFEditor from "@/components/Forms/JodiEditor";
import ZRFAutoComplete from "@/components/Forms/AutoComplete";
import ZRFSelect from "@/components/Forms/Select";
import ZRFDatePicker from "@/components/Forms/DatePicker";
import BNPTextArea from "@/components/Forms/TextArea";
import BNPImageUpload from "@/components/Forms/FileUpload";
import { Box, Button, Grid, styled, Typography } from "@mui/material";
import React, { useEffect, useState } from "react";
import { FieldValues } from "react-hook-form";
import GlobalImageSelector from "@/components/Shared/ImageSelector/GlobalImageSelector";
import { toast } from "sonner";
import BNPRightSideModal from "@/components/Shared/Modal/RightSideOpenModal";
import {
    useCreateActivityMutation,
    useGetSingleActivityQuery,
    useUpdateActivityMutation,
} from "@/redux/api/activityApi";
import { tags } from "@/constant/oppressed";
import { activityCategory } from "@/types";
import { TActivity } from "@/types";
import ClientOnly from "@/utils/ClientOnly";
import { FormContainer, FormSection } from "@/styles/tableStyle";

type TActivityModalProps = {
    open: boolean;
    setOpen: React.Dispatch<React.SetStateAction<boolean>>;
    mode: "create" | "update";
    activityId?: string | null;
    onSuccess?: () => void;
};

const ActivityModal = ({
    open,
    setOpen,
    mode,
    activityId,
    onSuccess,
}: TActivityModalProps) => {
    const [bng_Images, setBangla_images] = useState<string[]>([]);
    const [bngImgOpen, setBngImgOpen] = useState(false);
    const [eng_images, setEng_images] = useState<string[]>([]);
    const [engImgOpen, setEngImgOpen] = useState(false);
    const [isClient, setIsClient] = useState(false);
    const [createActivity] = useCreateActivityMutation();
    const [updateActivity] = useUpdateActivityMutation();

    const { data: activityData, isLoading } = useGetSingleActivityQuery(
        activityId || undefined,
        { skip: mode !== "update" || !activityId },
    );

    const singleData = activityData?.data as any;

    useEffect(() => {
        setIsClient(true);
    }, []);
    useEffect(() => {
        if (mode === "update" && singleData) {
            setBangla_images(singleData?.bng_Images || []);
            setEng_images(singleData?.eng_images || []);
        } else if (mode === "create") {
            setBangla_images([]);
            setEng_images([]);
        }
    }, [singleData, mode]);

    const handleSubmit = async (values: FieldValues) => {
        const modifiedValues = {
            ...values,
            meta_keywords: values.meta_keywords || [],
            bng_Images: bng_Images,
            eng_images: eng_images,
        };
        if (mode === "update" && Array.isArray(modifiedValues.meta_keywords)) {
            modifiedValues.meta_keywords = modifiedValues.meta_keywords
                .filter((key) => key != null)
                .map((key: any) => (typeof key === "object" ? key.meta_keywords : key));
        }

        try {
            let res;

            if (mode === "create") {
                res = await createActivity(modifiedValues).unwrap();
            } else if (mode === "update" && activityId) {
                res = await updateActivity({
                    ...modifiedValues,
                    id: activityId,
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
        bangla_title: singleData?.bangla_title || "",
        english_title: singleData?.english_title || "",
        category: singleData?.category || "",
        bangla_description: singleData?.bangla_description || "",
        english_description: singleData?.english_description || "",
        bangla_short_description: singleData?.bangla_short_description || "",
        english_short_description: singleData?.english_short_description || "",
        img_tagline_bangla: singleData?.img_tagline_bangla || "",
        img_tagline_english: singleData?.img_tagline_english || "",
        admin_name: singleData?.admin_name || "",
        date: singleData?.date || "",
        createdAt: singleData?.createdAt || "",
        slug: singleData?.slug || "",
        post_by: singleData?.post_by || "",
        meta_description: singleData?.meta_description || "",
        meta_keywords: singleData?.meta_keywords || [],
        meta_title: singleData?.meta_title || "",
        bng_Images: singleData?.bng_Images || [],
        eng_images: singleData?.eng_images || [],
    };

    const modalTitle =
        mode === "create" ? "Create Recent Activity" : "Update Activity";

    const submitButtonText =
        mode === "create" ? "Add Activity & News" : "Update Activity & News";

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
                                    <Box
                                        alignItems="center"
                                        justifyContent="center"
                                        margin="0 auto"
                                        sx={boxStyle}
                                    >
                                        <BNPImageUpload
                                            name="img_bangla"
                                            setImageUrls={setBangla_images}
                                            imageUrls={bng_Images}
                                            label="Image in Bangla"
                                            onClick={() => setBngImgOpen(true)}
                                        />
                                        <BNPImageUpload
                                            name="img_english"
                                            setImageUrls={setEng_images}
                                            imageUrls={eng_images}
                                            label="Image in English"
                                            onClick={() => setEngImgOpen(true)}
                                        />
                                    </Box>
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="img_tagline_bangla"
                                        label="Image Tagline Bangla"
                                        autoFocus={mode === "create"}
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="img_tagline_english"
                                        label="Image Tagline English"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput fullWidth name="admin_name" label="Admin Name" />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFDatePicker fullWidth name="date" label="Post Date" />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="bangla_title"
                                        label="Title in Bangla"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="english_title"
                                        label="Title in English"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput fullWidth name="slug" label="Slug" />
                                </Grid>

                                <Grid item md={12} sm={12} xs={12}>
                                    <ZRFSelect
                                        fullWidth
                                        name="category"
                                        label="Category"
                                        items={activityCategory}
                                        size="medium"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <BNPTextArea
                                        fullWidth
                                        name="bangla_short_description"
                                        label="Short Description (Bangla)"
                                        maxRows={8}
                                        minRows={4}
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <BNPTextArea
                                        fullWidth
                                        name="english_short_description"
                                        label="Short Description (English)"
                                        maxRows={8}
                                        minRows={4}
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ClientOnly fallback={<div>Loading editor...</div>}>
                                        <ZRFEditor
                                            name="bangla_description"
                                            label="Bangla Description"
                                        />
                                    </ClientOnly>
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ClientOnly fallback={<div>Loading editor...</div>}>
                                        <ZRFEditor
                                            name="english_description"
                                            label="English Description"
                                        />
                                    </ClientOnly>
                                </Grid>
                            </Grid>

                            <Typography variant="h5" fontWeight="bold">
                                SEO Section
                            </Typography>
                            <Grid container spacing={2}>
                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="meta_title"
                                        label="Meta Title"
                                        placeholder="Enter Meta Title"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFAutoComplete
                                        label="Meta Keywords"
                                        name="meta_keywords"
                                        options={tags}
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ClientOnly fallback={<div>Loading editor...</div>}>
                                        <ZRFEditor
                                            name="meta_description"
                                            label="Meta Description"
                                        />
                                    </ClientOnly>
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
                open={engImgOpen}
                onClose={() => setEngImgOpen(false)}
                setSelectedImage={setEng_images}
                mode="multiple"
                selectedImage={eng_images}
            />

            <GlobalImageSelector
                open={bngImgOpen}
                onClose={() => setBngImgOpen(false)}
                setSelectedImage={setBangla_images}
                mode="multiple"
                selectedImage={bng_Images}
            />
        </>
    );
};

export default ActivityModal;
