"use client";

import ZRFForm from "@/components/Forms/Form";
import ZRFInput from "@/components/Forms/Input";
import { Box, Button, Grid, styled, } from "@mui/material";
import React, { useEffect, useState } from "react";
import { FieldValues } from "react-hook-form";
import useImageSelector from "@/hooks/useImageSelector";
import GlobalImageSelector from "@/components/Shared/ImageSelector/GlobalImageSelector";
import { toast } from "sonner";
import BNPImageUpload from "@/components/Forms/FileUpload";
import { useGetSingleVideoQuery, useUpdateVideoMutation } from "@/redux/api/videoApi";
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
    initialValues?: FieldValues;
    id: string | null,
};




const UpdateVideoModal = ({ open, setOpen, id }: TProps) => {
    const [thumnailImages, setThumnailImages] = useState<string[]>([])
    const [thumnailImgOpen, setThumnailImgOpen] = useState(false)
    const [updateVideo] = useUpdateVideoMutation()
    const { data, isLoading } = useGetSingleVideoQuery(id)

    const handleSubmit = async (data: FieldValues) => {
        data.thumnailImages = thumnailImages;


        try {
            const res = await updateVideo({ ...data, id }).unwrap();
            toast.success(res.message, {
                duration: 1000
            });
            setOpen(false);
        } catch (err: any) {
            console.error('Error:', err);
            toast.error(err.message);
        }
    };



    const {
    } = useImageSelector("multiple");


    const singleData = data?.data;
    useEffect(() => {
        if (singleData) {
            setThumnailImages(singleData?.thumnailImages || []);
        }
    }, [singleData]);
    if (isLoading) {
        return <p>Loading............</p>
    }
    const defaultValues = {
        video_title_bangla: singleData?.video_title_bangla || "",
        video_title_english: singleData?.video_title_english || "",
        video_url: singleData?.video_url || "",
        thumnailImages: singleData?.thumnailImages || [],
        date: singleData?.date || "",

    };


    return (
        <>
            {
                isLoading ? (
                    <p>Loading........</p>
                ) : (
                    <BNPRightSideModal open={open} setOpen={setOpen} title="Update Video URL ">
                        <FormContainer>
                            <ZRFForm onSubmit={handleSubmit} defaultValues={defaultValues}>
                                <FormSection>
                                    <Grid container spacing={2}>
                                        <Grid item md={12} sm={12}>
                                            <BNPImageUpload
                                                name="thumnailImages"
                                                setImageUrls={setThumnailImages}
                                                imageUrls={thumnailImages}
                                                label="Thumnail Image"
                                                onClick={() => setThumnailImgOpen(true)}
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

                                            />
                                        </Grid>
                                        <Grid item md={12} sm={12}>
                                            <ZRFInput
                                                fullWidth
                                                name="video_title_english"
                                                label="Video Title In English"
                                                placeholder="Video Title In English"
                                            />
                                        </Grid>
                                        <Grid item md={12} sm={12}>
                                            <ZRFInput
                                                fullWidth
                                                name="video_url"
                                                label="Video URL"
                                                placeholder="Video URL"
                                            />
                                        </Grid>

                                    </Grid>
                                    <Box display='flex' justifyContent='center' marginTop='20px' >
                                        <Button type="submit">Update Video </Button></Box>
                                </FormSection>
                            </ZRFForm>
                        </FormContainer>
                        <GlobalImageSelector
                            open={thumnailImgOpen}
                            onClose={() => setThumnailImgOpen(false)}
                            setSelectedImage={setThumnailImages}
                            mode="multiple"
                            selectedImage={thumnailImages}
                        />
                    </BNPRightSideModal>
                )
            }

        </>
    );
};

export default UpdateVideoModal;
