"use client";

import ZRFImageUpload from "@/components/Forms/FileUpload";
import ZRFForm from "@/components/Forms/Form";
import ZRFInput from "@/components/Forms/Input";
import ZRFEditor from "@/components/Forms/JodiEditor";
import GlobalImageSelector from "@/components/Shared/ImageSelector/GlobalImageSelector";
import BNPRightSideModal from "@/components/Shared/Modal/RightSideOpenModal";
import {
    useCreateOverviewCountMutation,
    useGetSingleOverviewCountQuery,
    useUpdateOverviewCountMutation,
} from "@/redux/api/overviewCountApi";
import { FormContainer, FormSection } from "@/styles/tableStyle";
import ClientOnly from "@/utils/ClientOnly";
import { Box, Button, Grid, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { FieldValues } from "react-hook-form";
import { toast } from "sonner";

const OverviewModal = ({ open, setOpen, mode, overviewId, onSuccess }: any) => {
    const [images, setImages] = useState<string[]>([]);
    const [imageOpen, setImageOpen] = useState(false);
    const [isClient, setIsClient] = useState(false);
    const [createOverviewCount] = useCreateOverviewCountMutation();
    const [updateOverviewCount] = useUpdateOverviewCountMutation();

    const { data: overviewData, isLoading } = useGetSingleOverviewCountQuery(
        overviewId || undefined,
        { skip: mode !== "update" || !overviewId },
    );

    const singleData = overviewData?.data as any;

    useEffect(() => {
        setIsClient(true);
    }, []);
    useEffect(() => {
        if (mode === "update" && singleData) {
            setImages(singleData?.images || []);
        } else if (mode === "create") {
            setImages([]);
        }
    }, [singleData, mode]);

    const handleSubmit = async (values: FieldValues) => {
        const modifiedValues = {
            ...values,
            images: images,
        };

        try {
            let res;

            if (mode === "create") {
                res = await createOverviewCount(modifiedValues).unwrap();
            } else if (mode === "update" && overviewId) {
                res = await updateOverviewCount({
                    ...modifiedValues,
                    id: overviewId,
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
        year_count_bangla: singleData?.year_count_bangla || "",
        year_count_english: singleData?.year_count_english || "",
        year_text_bangla: singleData?.year_text_bangla || "",
        year_text_english: singleData?.year_text_english || "",
        donation_count_bangla: singleData?.donation_count_bangla || "",
        donation_count_english: singleData?.donation_count_english || "",
        donation_text_banlga: singleData?.donation_text_banlga || "",
        donation_text_english: singleData?.donation_text_english || "",
        complete_project_count_bangla:
            singleData?.complete_project_count_bangla || "",
        complete_project_count_english:
            singleData?.complete_project_count_english || "",
        complete_project_text_english:
            singleData?.complete_project_text_english || "",
        complete_project_text_bangla:
            singleData?.complete_project_text_bangla || "",
        volunteer_count_bangla: singleData?.volunteer_count_bangla || "",
        volunteer_count_english: singleData?.volunteer_count_english || "",
        volunteer_text_bangla: singleData?.volunteer_text_bangla || "",
        volunteer_text_english: singleData?.volunteer_text_english || "",
        images: singleData?.images || [],
        description_bangla: singleData?.description_bangla || "",
        description_english: singleData?.description_english || "",
    };

    const modalTitle =
        mode === "create" ? "Add Overview Count" : "Update Overview Count";

    const submitButtonText =
        mode === "create" ? "Add Overview Count" : "Update Overview Count";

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
                sx={{ width: "500px" }}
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
                                    <ZRFImageUpload
                                        name="images"
                                        setImageUrls={setImages}
                                        imageUrls={images}
                                        label="Select Images"
                                        onClick={() => setImageOpen(true)}
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="year_count_bangla"
                                        label="Year Count (Bangla)"
                                        autoFocus={mode === "create"}
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="year_count_english"
                                        label="Year Count (English)"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="year_text_bangla"
                                        label="Year Text (Bangla)"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="year_text_english"
                                        label="Year Text (English)"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="donation_count_bangla"
                                        label="Donation Count (Bangla)"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="donation_count_english"
                                        label="Donation Count (English)"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="donation_text_banlga"
                                        label="Donation Text (Bangla)"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="donation_text_english"
                                        label="Donation Text (English)"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="complete_project_count_bangla"
                                        label="Completed Project Count (Bangla)"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="complete_project_count_english"
                                        label="Completed Project Count (English)"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="complete_project_text_english"
                                        label="Completed Project Text (English)"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="complete_project_text_bangla"
                                        label="Completed Project Text (Bangla)"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="volunteer_count_bangla"
                                        label="Volunteer Count (Bangla)"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="volunteer_count_english"
                                        label="Volunteer Count (English)"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="volunteer_text_bangla"
                                        label="Volunteer Text (Bangla)"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="volunteer_text_english"
                                        label="Volunteer Text (English)"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ClientOnly fallback={<div>Loading editor...</div>}>
                                        <ZRFEditor
                                            name="description_bangla"
                                            label="Description (Bangla)"
                                        />
                                    </ClientOnly>
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ClientOnly fallback={<div>Loading editor...</div>}>
                                        <ZRFEditor
                                            name="description_english"
                                            label="Description (English)"
                                        />
                                    </ClientOnly>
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
                open={imageOpen}
                onClose={() => setImageOpen(false)}
                setSelectedImage={setImages}
                mode="multiple"
                selectedImage={images}
            />
        </>
    );
};

export default OverviewModal;
