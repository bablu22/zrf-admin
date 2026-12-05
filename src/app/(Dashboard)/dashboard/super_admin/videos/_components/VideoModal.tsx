// app/(Dashboard)/videos/_components/VideoFormModal.tsx
"use client";

import ZRFForm from "@/components/Forms/Form";
import ZRFInput from "@/components/Forms/Input";
import { Box, Button, Grid, styled } from "@mui/material";
import React, { useEffect, useState } from "react";
import { FieldValues } from "react-hook-form";
import GlobalImageSelector from "@/components/Shared/ImageSelector/GlobalImageSelector";
import { toast } from "sonner";
import BNPImageUpload from "@/components/Forms/FileUpload";
import {
    useCreateVideoMutation,
    useGetSingleVideoQuery,
    useUpdateVideoMutation,
} from "@/redux/api/videoApi";
import BNPRightSideModal from "@/components/Shared/Modal/RightSideOpenModal";
import ZRFDatePicker from "@/components/Forms/DatePicker";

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
    videoId?: string | null;
    refetch?: () => void;
};

const VideoModal = ({ open, setOpen, mode, videoId, refetch }: TProps) => {
    const [thumbnailImages, setThumbnailImages] = useState<string[]>([]);
    const [thumbnailImgOpen, setThumbnailImgOpen] = useState(false);

    const [createVideo] = useCreateVideoMutation();
    const [updateVideo] = useUpdateVideoMutation();

    const { data: singleVideoData, isLoading: isSingleLoading } =
        useGetSingleVideoQuery(mode === "update" && videoId ? videoId : null, {
            skip: mode === "create" || !videoId,
        });

    // Set default values based on mode
    const defaultValues = mode === "update" && singleVideoData?.data ? {
        video_title_bangla: singleVideoData.data.video_title_bangla || "",
        video_title_english: singleVideoData.data.video_title_english || "",
        video_url: singleVideoData.data.video_url || "",
        date: singleVideoData.data.date || "",
    } : {
        video_title_bangla: "",
        video_title_english: "",
        video_url: "",
        date: "",
    };

    // Set thumbnail images when in update mode
    useEffect(() => {
        if (mode === "update" && singleVideoData?.data) {
            setThumbnailImages(singleVideoData.data.thumbnailImages || []);
        } else {
            setThumbnailImages([]);
        }
    }, [mode, singleVideoData]);

    const handleSubmit = async (values: FieldValues) => {
        const videoData = {
            ...values,
            thumbnailImages,
        };

        try {
            if (mode === "create") {
                const res = await createVideo(videoData).unwrap();
                toast.success(res.message, { duration: 1000 });
            } else {
                const res = await updateVideo({ ...videoData, id: videoId }).unwrap();
                toast.success(res.message, { duration: 1000 });
            }

            setOpen(false);
            setThumbnailImages([]);
            refetch?.();
        } catch (err: any) {
            console.error("Error:", err);
            toast.error(err?.data?.message || err.message);
        }
    };

    const modalTitle = mode === "create" ? "Add Video URL" : "Update Video URL";
    const submitButtonText = mode === "create" ? "Add Video" : "Update Video";

    return (
        <>
            <BNPRightSideModal
                open={open}
                setOpen={setOpen}
                title={modalTitle}
            >
                <FormContainer>
                    {mode === "update" && isSingleLoading ? (
                        <Box display="flex" justifyContent="center" alignItems="center" minHeight={200}>
                            <p>Loading video data...</p>
                        </Box>
                    ) : (
                        <ZRFForm onSubmit={handleSubmit} defaultValues={defaultValues}>
                            <FormSection>
                                <Grid container spacing={2}>
                                    <Grid item md={12} sm={12}>
                                        <BNPImageUpload
                                            name="thumbnailImages"
                                            setImageUrls={setThumbnailImages}
                                            imageUrls={thumbnailImages}
                                            label="Thumbnail Images"
                                            onClick={() => setThumbnailImgOpen(true)}
                                        />
                                    </Grid>
                                    <Grid item md={12} sm={12}>
                                        <ZRFDatePicker
                                            fullWidth
                                            name="date"
                                            label="Published Date"
                                        />
                                    </Grid>
                                    <Grid item md={12} sm={12}>
                                        <ZRFInput
                                            fullWidth
                                            name="video_title_bangla"
                                            label="Video Title In Bangla"
                                            placeholder="Video Title In Bangla"
                                            required
                                        />
                                    </Grid>
                                    <Grid item md={12} sm={12}>
                                        <ZRFInput
                                            fullWidth
                                            name="video_title_english"
                                            label="Video Title In English"
                                            placeholder="Video Title In English"
                                            required
                                        />
                                    </Grid>
                                    <Grid item md={12} sm={12}>
                                        <ZRFInput
                                            fullWidth
                                            name="video_url"
                                            label="Video URL"
                                            placeholder="YouTube Video URL"
                                            required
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
                    )}
                </FormContainer>
            </BNPRightSideModal>

            <GlobalImageSelector
                open={thumbnailImgOpen}
                onClose={() => setThumbnailImgOpen(false)}
                setSelectedImage={setThumbnailImages}
                mode="multiple"
                selectedImage={thumbnailImages}
            />
        </>
    );
};

export default VideoModal;