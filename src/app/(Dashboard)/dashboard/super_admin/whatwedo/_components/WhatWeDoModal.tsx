// app/(Dashboard)/whatwedo/_components/WhatWeDoFormModal.tsx
"use client";

import ZRFForm from "@/components/Forms/Form";
import ZRFInput from "@/components/Forms/Input";
import ZRFEditor from "@/components/Forms/JodiEditor";
import { Box, Button, Grid, styled, Typography } from "@mui/material";
import React, { useEffect, useState } from "react";
import { FieldValues } from "react-hook-form";
import GlobalImageSelector from "@/components/Shared/ImageSelector/GlobalImageSelector";
import BNPTextArea from "@/components/Forms/TextArea";
import { tags } from "@/constant/oppressed";
import { toast } from "sonner";
import BNPImageUpload from "@/components/Forms/FileUpload";
import ZRFDatePicker from "@/components/Forms/DatePicker";
import ZRFAutoComplete from "@/components/Forms/AutoComplete";
import BNPRightSideModal from "@/components/Shared/Modal/RightSideOpenModal";
import ZRFSelect from "@/components/Forms/Select";
import { category } from "@/types";
import {
    useCreateWhatwedoMutation,
    useGetSingleWhatwedoQuery,
    useUpdateWhatwedoMutation,
} from "@/redux/api/whatwedoApi";

const FormContainer = styled(Box)(({ theme }) => ({
    padding: theme.spacing(4),
    display: "flex",
    flexDirection: "column",
    gap: theme.spacing(3),
}));

const FormSection = styled(Box)(({ theme }) => ({
    display: "flex",
    flexDirection: "column",
    gap: theme.spacing(2),
}));

type TProps = {
    open: boolean;
    setOpen: React.Dispatch<React.SetStateAction<boolean>>;
    mode: "create" | "update";
    whatWeDoId?: string | null;
    refetch?: () => void;
};

const WhatWeDoModal = ({ open, setOpen, mode, whatWeDoId, refetch }: TProps) => {
    const [bngImages, setBngImages] = useState<string[]>([]);
    const [bngImgOpen, setBngImgOpen] = useState(false);
    const [engImages, setEngImages] = useState<string[]>([]);
    const [engImgOpen, setEngImgOpen] = useState(false);

    const [createWhatwedo] = useCreateWhatwedoMutation();
    const [updateWhatwedo] = useUpdateWhatwedoMutation();

    const { data: singleWhatWeDoData, isLoading: isSingleLoading } =
        useGetSingleWhatwedoQuery(mode === "update" && whatWeDoId ? whatWeDoId : null, {
            skip: mode === "create" || !whatWeDoId,
        });

    // Set default values based on mode
    const defaultValues = mode === "update" && singleWhatWeDoData?.data ? {
        bangla_title: singleWhatWeDoData.data.bangla_title || "",
        english_title: singleWhatWeDoData.data.english_title || "",
        bangla_description: singleWhatWeDoData.data.bangla_description || "",
        english_description: singleWhatWeDoData.data.english_description || "",
        bangla_short_description: singleWhatWeDoData.data.bangla_short_description || "",
        english_short_description: singleWhatWeDoData.data.english_short_description || "",
        img_tagline_bangla: singleWhatWeDoData.data.img_tagline_bangla || "",
        img_tagline_english: singleWhatWeDoData.data.img_tagline_english || "",
        admin_name: singleWhatWeDoData.data.admin_name || "",
        date: singleWhatWeDoData.data.date || "",
        post_by: singleWhatWeDoData.data.post_by || "",
        meta_description: singleWhatWeDoData.data.meta_description || "",
        category: singleWhatWeDoData.data.category || "",
        meta_keywords: singleWhatWeDoData.data.meta_keywords || [],
        meta_title: singleWhatWeDoData.data.meta_title || "",
        slug: singleWhatWeDoData.data.slug || "",
    } : {
        bangla_title: "",
        english_title: "",
        bangla_description: "",
        english_description: "",
        bangla_short_description: "",
        english_short_description: "",
        img_tagline_bangla: "",
        img_tagline_english: "",
        admin_name: "",
        date: "",
        post_by: "",
        meta_description: "",
        category: "",
        meta_keywords: [],
        meta_title: "",
        slug: "",
    };

    // Set images when in update mode
    useEffect(() => {
        if (mode === "update" && singleWhatWeDoData?.data) {
            setBngImages(singleWhatWeDoData.data.bng_Images || []);
            setEngImages(singleWhatWeDoData.data.eng_images || []);
        } else {
            setBngImages([]);
            setEngImages([]);
        }
    }, [mode, singleWhatWeDoData]);

    const handleSubmit = async (values: FieldValues) => {
        // Process meta keywords
        let processedKeywords = values.meta_keywords || [];
        if (Array.isArray(processedKeywords)) {
            processedKeywords = processedKeywords
                .filter(key => key != null)
                .map((key: any) => (typeof key === 'object' ? key.meta_keywords : key));
        }

        const whatWeDoData = {
            ...values,
            meta_keywords: processedKeywords,
            bng_Images: bngImages,
            eng_images: engImages,
        };

        try {
            if (mode === "create") {
                const res = await createWhatwedo(whatWeDoData).unwrap();
                toast.success(res.message, { duration: 1000 });
            } else {
                const res = await updateWhatwedo({ ...whatWeDoData, id: whatWeDoId }).unwrap();
                toast.success(res.message, { duration: 1000 });
            }

            setOpen(false);
            setBngImages([]);
            setEngImages([]);
            refetch?.();
        } catch (err: any) {
            console.error("Error:", err);
            toast.error(err?.data?.message || err.message);
        }
    };

    const modalTitle = mode === "create" ? "Create What We Do" : "Update What We Do";
    const submitButtonText = mode === "create" ? "Add What We Do" : "Update What We Do";

    const boxStyle = {
        display: {
            md: 'flex',
            sm: 'block'
        },
        width: {
            md: '200px',
            sm: '100px'
        },
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto",
        gap: 2,
    };

    return (
        <>
            <BNPRightSideModal
                open={open}
                setOpen={setOpen}
                title={modalTitle}
                sx={{ width: '900px' }}
            >
                <FormContainer>
                    {mode === "update" && isSingleLoading ? (
                        <Box display="flex" justifyContent="center" alignItems="center" minHeight={200}>
                            <p>Loading what we do data...</p>
                        </Box>
                    ) : (
                        <ZRFForm onSubmit={handleSubmit} defaultValues={defaultValues}>
                            <FormSection>
                                <Grid container spacing={2}>
                                    {/* Images Section */}
                                    <Grid item md={12} sm={12}>
                                        <Box sx={boxStyle}>
                                            <BNPImageUpload
                                                name="bng_Images"
                                                setImageUrls={setBngImages}
                                                imageUrls={bngImages}
                                                label="Bangla Images"
                                                onClick={() => setBngImgOpen(true)}
                                            />
                                            <BNPImageUpload
                                                name="eng_images"
                                                setImageUrls={setEngImages}
                                                imageUrls={engImages}
                                                label="English Images"
                                                onClick={() => setEngImgOpen(true)}
                                            />
                                        </Box>
                                    </Grid>

                                    {/* Image Taglines */}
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

                                    {/* Admin Info & Date */}
                                    <Grid item md={12} sm={12}>
                                        <ZRFInput
                                            fullWidth
                                            name="admin_name"
                                            label="Admin Name"
                                        />
                                    </Grid>
                                    <Grid item md={12} sm={12}>
                                        <ZRFDatePicker
                                            fullWidth
                                            name="date"
                                            label="Post Date"
                                        />
                                    </Grid>

                                    {/* Titles */}
                                    <Grid item md={12} sm={12}>
                                        <ZRFInput
                                            fullWidth
                                            name="bangla_title"
                                            label="Title (Bangla)"
                                            required
                                        />
                                    </Grid>
                                    <Grid item md={12} sm={12}>
                                        <ZRFInput
                                            fullWidth
                                            name="english_title"
                                            label="Title (English)"
                                            required
                                        />
                                    </Grid>

                                    {/* Slug (only in create mode) */}
                                    {mode === "create" && (
                                        <Grid item md={12} sm={12}>
                                            <ZRFInput
                                                fullWidth
                                                name="slug"
                                                label="Slug"
                                                placeholder="auto-generates-if-empty"
                                            />
                                        </Grid>
                                    )}

                                    {/* Category */}
                                    <Grid item md={12} sm={12}>
                                        <ZRFSelect
                                            fullWidth
                                            name="category"
                                            label="Category"
                                            items={category}
                                            size="medium"
                                            required
                                        />
                                    </Grid>

                                    {/* Short Descriptions */}
                                    <Grid item md={12} sm={12}>
                                        <BNPTextArea
                                            fullWidth
                                            name="bangla_short_description"
                                            label="Short Description (Bangla)"
                                            maxRows={4}
                                        />
                                    </Grid>
                                    <Grid item md={12} sm={12}>
                                        <BNPTextArea
                                            fullWidth
                                            name="english_short_description"
                                            label="Short Description (English)"
                                            maxRows={4}
                                        />
                                    </Grid>

                                    {/* Full Descriptions */}
                                    <Grid item md={12} sm={12}>
                                        <ZRFEditor name="bangla_description" label="Full Description (Bangla)" />
                                    </Grid>
                                    <Grid item md={12} sm={12}>
                                        <ZRFEditor name="english_description" label="Full Description (English)" />
                                    </Grid>
                                </Grid>

                                {/* SEO Section */}
                                <Typography variant="h5" fontWeight="bold" sx={{ mt: 3, mb: 2 }}>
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
                                            multiple
                                        />
                                    </Grid>
                                    <Grid item md={12} sm={12}>
                                        <ZRFEditor name="meta_description" label="Meta Description" />
                                    </Grid>
                                </Grid>

                                {/* Submit Button */}
                                <Box display="flex" justifyContent="center" marginTop="20px">
                                    <Button type="submit" variant="contained" size="large">
                                        {submitButtonText}
                                    </Button>
                                </Box>
                            </FormSection>
                        </ZRFForm>
                    )}
                </FormContainer>
            </BNPRightSideModal>

            {/* Image Selector Modals */}
            <GlobalImageSelector
                open={bngImgOpen}
                onClose={() => setBngImgOpen(false)}
                setSelectedImage={setBngImages}
                mode="multiple"
                selectedImage={bngImages}
            />
            <GlobalImageSelector
                open={engImgOpen}
                onClose={() => setEngImgOpen(false)}
                setSelectedImage={setEngImages}
                mode="multiple"
                selectedImage={engImages}
            />
        </>
    );
};

export default WhatWeDoModal;