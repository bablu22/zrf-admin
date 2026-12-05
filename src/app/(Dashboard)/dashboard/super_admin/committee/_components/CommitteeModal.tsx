"use client";

import ADDatePicker from "@/components/Forms/DatePicker";
import ADImageUpload from "@/components/Forms/FileUpload";
import ZRFForm from "@/components/Forms/Form";
import ZRFInput from "@/components/Forms/Input";
import BNPSelect from "@/components/Forms/Select";
import GlobalImageSelector from "@/components/Shared/ImageSelector/GlobalImageSelector";
import BNPRightSideModal from "@/components/Shared/Modal/RightSideOpenModal";
import {
    useCreateCommitteeMutation,
    useGetSingleCommitteeQuery,
    useUpdateCommitteeMutation
} from "@/redux/api/committeeApi";
import { FormContainer, FormSection } from "@/styles/tableStyle";
import { committeeCategory, directorCategory } from "@/types";
import { Box, Button, Grid, Typography } from "@mui/material";
import React, { useEffect, useMemo, useState } from "react";
import { FieldValues } from "react-hook-form";
import { toast } from "sonner";

type TCommitteeModalProps = {
    open: boolean;
    setOpen: React.Dispatch<React.SetStateAction<boolean>>;
    mode: "create" | "update";
    committeeId?: string | null;
    onSuccess?: () => void;
};

const CommitteeModal = ({
    open,
    setOpen,
    mode,
    committeeId,
    onSuccess
}: TCommitteeModalProps) => {
    const [images, setImages] = useState<string[]>([]);
    const [imageOpen, setImageOpen] = useState(false);
    const [isClient, setIsClient] = useState(false);

    // API Hooks
    const [createCommittee] = useCreateCommitteeMutation();
    const [updateCommittee] = useUpdateCommitteeMutation();

    const { data: committeeData, isLoading, isFetching } = useGetSingleCommitteeQuery(
        committeeId || undefined,
        { skip: !open || mode !== "update" || !committeeId }
    );

    const singleData = committeeData?.data as any;

    useEffect(() => {
        setIsClient(true);
    }, []);

    // Set images when in update mode or clear in create mode
    useEffect(() => {
        if (!open) {
            setImages([]);
            return;
        }

        if (mode === "update" && singleData) {
            setImages(singleData?.images || []);
        } else if (mode === "create") {
            setImages([]);
        }
    }, [singleData, mode, open]);

    const handleSubmit = async (values: FieldValues) => {
        const modifiedValues = {
            ...values,
            serial_no: values.serial_no !== undefined && values.serial_no !== "" ? Number(values.serial_no) : undefined,
            images: images,
        };

        try {
            let res;

            if (mode === "create") {
                res = await createCommittee(modifiedValues).unwrap();
            } else if (mode === "update" && committeeId) {
                res = await updateCommittee({ ...modifiedValues, id: committeeId }).unwrap();
            }

            toast.success(res?.message || "Operation successful", {
                duration: 1000,
            });

            setOpen(false);

            // Call success callback if provided
            if (onSuccess) {
                onSuccess();
            }
        } catch (err: any) {
            toast.error(err?.data?.message || err.message || "An error occurred");
        }
    };

    const defaultValues = useMemo(() => ({
        serial_no: singleData?.serial_no !== undefined && singleData?.serial_no !== null ? singleData.serial_no : "",
        bangla_name: singleData?.bangla_name || "",
        english_name: singleData?.english_name || "",
        images: singleData?.images || [],
        designation_bangla: singleData?.designation_bangla || "",
        designation_english: singleData?.designation_english || "",
        category: singleData?.category || "",
        committee: singleData?.committee || "",
        date: singleData?.date || "",
        createdAt: singleData?.createdAt || "",
    }), [singleData]);

    const modalTitle = mode === "create"
        ? "Add Committee & Volunteer"
        : "Update Committee & Volunteer";

    const submitButtonText = mode === "create"
        ? "Add Committee & Volunteer"
        : "Update Committee & Volunteer";

    if (!isClient) {
        return null;
    }

    if (mode === "update" && (isLoading || isFetching)) {
        return (
            <BNPRightSideModal open={open} setOpen={setOpen} title={modalTitle}>
                <Box display="flex" justifyContent="center" alignItems="center" p={4}>
                    <Typography>Loading data...</Typography>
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
                        key={mode === "update" ? (committeeId || "update") : "create"}
                        onSubmit={handleSubmit}
                        defaultValues={mode === "update" ? defaultValues : undefined}
                    >
                        <FormSection>
                            <Grid container spacing={2}>
                                <Grid item md={12} sm={12}>
                                    <ADImageUpload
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
                                        type="number"
                                        name="serial_no"
                                        label="Serial No (ক্রমিক নং)"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="bangla_name"
                                        label="Name in Bangla"
                                        autoFocus={mode === "create"}
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ZRFInput
                                        fullWidth
                                        name="english_name"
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

                                <Grid item md={12} sm={12} xs={12}>
                                    <BNPSelect
                                        fullWidth
                                        name="committee"
                                        label="Committee"
                                        items={directorCategory}
                                        size="medium"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12} xs={12}>
                                    <BNPSelect
                                        fullWidth
                                        name="category"
                                        label="Category"
                                        items={committeeCategory}
                                        size="medium"
                                    />
                                </Grid>

                                <Grid item md={12} sm={12}>
                                    <ADDatePicker
                                        fullWidth
                                        name="date"
                                        label="Post Date"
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
                open={imageOpen}
                onClose={() => setImageOpen(false)}
                setSelectedImage={setImages}
                mode="multiple"
                selectedImage={images}
            />
        </>
    );
};

export default CommitteeModal;