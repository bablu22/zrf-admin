"use client";

import ZRFDatePicker from "@/components/Forms/DatePicker";
import ZRFForm from "@/components/Forms/Form";
import ZRFInput from "@/components/Forms/Input";
import BNPTextArea from "@/components/Forms/TextArea";
import BNPRightSideModal from "@/components/Shared/Modal/RightSideOpenModal";
import {
    useCreateProgrammMutation,
    useGetSingleProgrammQuery,
    useUpdateProgrammMutation,
} from "@/redux/api/programmApi";
import { FormContainer, FormSection } from "@/styles/tableStyle";
import { TProgramModalProps } from "@/types";
import { Box, Button, Grid, Typography } from "@mui/material";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { FieldValues } from "react-hook-form";
import { toast } from "sonner";

const ProgramModal = ({
    open,
    setOpen,
    mode,
    programId,
    onSuccess,
}: TProgramModalProps) => {
    const [isClient, setIsClient] = useState(false);

    const [createProgramm] = useCreateProgrammMutation();
    const [updateProgramm] = useUpdateProgrammMutation();

    const { data: programData, isLoading } = useGetSingleProgrammQuery(
        programId || undefined,
        { skip: mode !== "update" || !programId },
    );

    const singleData = programData?.data as any;

    useEffect(() => {
        setIsClient(true);
    }, []);

    const handleSubmit = async (values: FieldValues) => {
        try {
            let res;

            if (mode === "create") {
                res = await createProgramm(values).unwrap();
            } else if (mode === "update" && programId) {
                res = await updateProgramm({ ...values, id: programId }).unwrap();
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
        bangla_short_description: singleData?.bangla_short_description || "",
        english_short_description: singleData?.english_short_description || "",
        admin_name: singleData?.admin_name || "",
        date: singleData?.date || dayjs().format("YYYY-MM-DD"),
        createdAt: singleData?.createdAt || "",
        post_by: singleData?.post_by || "",
    };

    const modalTitle = mode === "create" ? "Create Program" : "Update Program";

    const submitButtonText = mode === "create" ? "Add Program" : "Update Program";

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
                                    name="bangla_title"
                                    label="Title in Bangla"
                                    placeholder="Enter title in Bangla"
                                />
                            </Grid>

                            <Grid item md={12} sm={12}>
                                <ZRFInput
                                    fullWidth
                                    name="english_title"
                                    label="Title in English"
                                    placeholder="Enter title in English"
                                />
                            </Grid>

                            <Grid item md={12} sm={12}>
                                <BNPTextArea
                                    fullWidth
                                    name="bangla_short_description"
                                    label="Short Description (Bangla)"
                                    placeholder="Enter short description in Bangla"
                                    maxRows={8}
                                    minRows={4}
                                />
                            </Grid>

                            <Grid item md={12} sm={12}>
                                <BNPTextArea
                                    fullWidth
                                    name="english_short_description"
                                    label="Short Description (English)"
                                    placeholder="Enter short description in English"
                                    maxRows={8}
                                    minRows={4}
                                />
                            </Grid>
                        </Grid>

                        <Box display="flex" justifyContent="center" marginTop="20px">
                            <Button type="submit" variant="contained" size="large">
                                {submitButtonText}
                            </Button>
                        </Box>
                    </FormSection>
                </ZRFForm>
            </FormContainer>
        </BNPRightSideModal>
    );
};

export default ProgramModal;
