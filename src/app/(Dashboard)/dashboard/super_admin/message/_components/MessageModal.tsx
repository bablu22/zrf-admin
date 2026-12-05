"use client";

import ZRFForm from "@/components/Forms/Form";
import ZRFInput from "@/components/Forms/Input";
import ZRFEditor from "@/components/Forms/JodiEditor";
import ZRFDatePicker from "@/components/Forms/DatePicker";
import ZRFSelect from "@/components/Forms/Select";
import BNPImageUpload from "@/components/Forms/FileUpload";
import { Box, Button, Grid, styled, Typography } from "@mui/material";
import React, { useEffect, useState } from "react";
import { FieldValues } from "react-hook-form";
import GlobalImageSelector from "@/components/Shared/ImageSelector/GlobalImageSelector";
import { toast } from "sonner";
import BNPRightSideModal from "@/components/Shared/Modal/RightSideOpenModal";
import {
    useCreateMessageMutation,
    useGetSingleMessageQuery,
    useUpdateMessageMutation,
} from "@/redux/api/messageApi";
import { messageCategory, TMessageModalProps } from "@/types";
import { TMessage } from "@/types";
import ClientOnly from "@/utils/ClientOnly";
import { FormContainer, FormSection } from "@/styles/tableStyle";

const MessageModal = ({
    open,
    setOpen,
    mode,
    messageId,
    onSuccess,
}: TMessageModalProps) => {
    const [bng_Images, setBangla_images] = useState<string[]>([]);
    const [bngImgOpen, setBngImgOpen] = useState(false);
    const [isClient, setIsClient] = useState(false);

    const [createMessage] = useCreateMessageMutation();
    const [updateMessage] = useUpdateMessageMutation();

    const { data: messageData, isLoading } = useGetSingleMessageQuery(
        messageId || undefined,
        { skip: mode !== "update" || !messageId },
    );

    const singleData = messageData?.data as TMessage;

    useEffect(() => {
        setIsClient(true);
    }, []);
    useEffect(() => {
        if (mode === "update" && singleData) {
            setBangla_images(singleData?.bng_Images || []);
        } else if (mode === "create") {
            setBangla_images([]);
        }
    }, [singleData, mode]);

    const handleSubmit = async (values: FieldValues) => {
        const modifiedValues = {
            ...values,
            bng_Images: bng_Images,
        };

        try {
            let res;

            if (mode === "create") {
                res = await createMessage(modifiedValues).unwrap();
            } else if (mode === "update" && messageId) {
                res = await updateMessage({
                    ...modifiedValues,
                    id: messageId,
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
        name_bangla: singleData?.name_bangla || "",
        name_english: singleData?.name_english || "",
        designation_bangla: singleData?.designation_bangla || "",
        designation_english: singleData?.designation_english || "",
        category: singleData?.category || "",
        bangla_description: singleData?.bangla_description || "",
        english_description: singleData?.english_description || "",
        admin_name: singleData?.admin_name || "",
        date: singleData?.date || "",
        bng_Images: singleData?.bng_Images || [],
    };

    const modalTitle = mode === "create" ? "Create Message" : "Update Message";

    const submitButtonText = mode === "create" ? "Add Message" : "Update Message";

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
                                        name="img_bangla"
                                        setImageUrls={setBangla_images}
                                        imageUrls={bng_Images}
                                        label="Image"
                                        onClick={() => setBngImgOpen(true)}
                                    />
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

                                <Grid item md={12} sm={12} xs={12}>
                                    <ZRFSelect
                                        fullWidth
                                        name="category"
                                        label="Category"
                                        items={messageCategory}
                                        size="medium"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="name_bangla"
                                        label="Name in Bangla"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="name_english"
                                        label="Name in English"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="designation_bangla"
                                        label="Designation in Bangla"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="designation_english"
                                        label="Designation in English"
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
                open={bngImgOpen}
                onClose={() => setBngImgOpen(false)}
                setSelectedImage={setBangla_images}
                mode="multiple"
                selectedImage={bng_Images}
            />
        </>
    );
};

export default MessageModal;
