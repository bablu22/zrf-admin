"use client";

import ZRFDatePicker from "@/components/Forms/DatePicker";
import BNPImageUpload from "@/components/Forms/FileUpload";
import ZRFForm from "@/components/Forms/Form";
import ZRFInput from "@/components/Forms/Input";
import ZRFEditor from "@/components/Forms/JodiEditor";
import ZRFSelect from "@/components/Forms/Select";
import GlobalImageSelector from "@/components/Shared/ImageSelector/GlobalImageSelector";
import BNPRightSideModal from "@/components/Shared/Modal/RightSideOpenModal";
import { aboutCategory } from "@/constant/common";
import {
    useCreateAboutMutation,
    useGetSingleAboutQuery,
    useUpdateAboutMutation,
} from "@/redux/api/aboutApi";
import { FormContainer, FormSection } from "@/styles/tableStyle";
import { TAbout, TAboutModalProps } from "@/types";
import ClientOnly from "@/utils/ClientOnly";
import { Box, Button, Grid, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { FieldValues } from "react-hook-form";
import { toast } from "sonner";

const HistoryModal = ({
    open,
    setOpen,
    mode,
    aboutId,
    onSuccess,
}: TAboutModalProps) => {
    const [images, setImages] = useState<string[]>([]);
    const [imageOpen, setImageOpen] = useState(false);
    const [isClient, setIsClient] = useState(false);
    const [createAbout] = useCreateAboutMutation();
    const [updateAbout] = useUpdateAboutMutation();

    const { data: aboutData, isLoading } = useGetSingleAboutQuery(
        aboutId || undefined,
        { skip: mode !== "update" || !aboutId },
    );

    const singleData = aboutData?.data as TAbout;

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
                res = await createAbout(modifiedValues).unwrap();
            } else if (mode === "update" && aboutId) {
                res = await updateAbout({ ...modifiedValues, id: aboutId }).unwrap();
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
        title_bangla: singleData?.title_bangla || "",
        title_english: singleData?.title_english || "",
        description_banlga: singleData?.description_banlga || "",
        description_enlgish: singleData?.description_enlgish || "",
        admin_name: singleData?.admin_name || "",
        category: singleData?.category || "",
        date: singleData?.date || "",
        images: singleData?.images || [],
    };

    const modalTitle =
        mode === "create" ? "Create About & History" : "Update About & History";

    const submitButtonText =
        mode === "create" ? "Add About & History" : "Update About & History";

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
                                    <Box
                                        display="flex"
                                        alignItems="center"
                                        justifyContent="center"
                                        margin="0 auto"
                                        width="200px"
                                    >
                                        <BNPImageUpload
                                            name="images"
                                            setImageUrls={setImages}
                                            imageUrls={images}
                                            label="Image"
                                            onClick={() => setImageOpen(true)}
                                        />
                                    </Box>
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="admin_name"
                                        label="Admin Name"
                                        autoFocus={mode === "create"}
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFDatePicker fullWidth name="date" label="Post Date" />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="title_bangla"
                                        label="Title In Bangla"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="title_english"
                                        label="Title In English"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFSelect
                                        fullWidth
                                        name="category"
                                        label="Category"
                                        items={aboutCategory}
                                        size="medium"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ClientOnly fallback={<div>Loading editor...</div>}>
                                        <ZRFEditor
                                            name="description_banlga"
                                            label="Bangla Description"
                                        />
                                    </ClientOnly>
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ClientOnly fallback={<div>Loading editor...</div>}>
                                        <ZRFEditor
                                            name="description_enlgish"
                                            label="English Description"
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
                open={imageOpen}
                onClose={() => setImageOpen(false)}
                setSelectedImage={setImages}
                mode="multiple"
                selectedImage={images}
            />
        </>
    );
};

export default HistoryModal;
