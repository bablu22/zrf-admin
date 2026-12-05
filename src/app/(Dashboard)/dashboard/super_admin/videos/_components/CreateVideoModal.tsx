"use client";

import ZRFForm from "@/components/Forms/Form";
import ZRFInput from "@/components/Forms/Input";
import { Box, Button, Grid, styled, } from "@mui/material";
import React, { useState } from "react";
import { FieldValues } from "react-hook-form";
import useImageSelector from "@/hooks/useImageSelector";
import GlobalImageSelector from "@/components/Shared/ImageSelector/GlobalImageSelector";
import { toast } from "sonner";
import BNPImageUpload from "@/components/Forms/FileUpload";
import { useCreateVideoMutation } from "@/redux/api/videoApi";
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
};


const CreateVideoModal = ({ open, setOpen }: TProps) => {
    const [createVideo] = useCreateVideoMutation()
    const [thumnailImages, setThumnailImages] = useState<string[]>([])
    const [thumnailImgOpen, setThumnailImgOpen] = useState(false)
    const handleSubmit = async (values: FieldValues) => {

        const modifiedValues = {
            ...values,
            thumnailImages: thumnailImages
        };

        try {
            const res = await createVideo(modifiedValues).unwrap();
            toast.success(res.message,{
                duration: 1000
            });
            setOpen(false);
        } catch (err: any) {
            console.error('Error:', err);
            toast.error(err?.data?.message);
        }
    };


    const {
  
    } = useImageSelector("multiple");
    return (
        <>

            <BNPRightSideModal open={open} setOpen={setOpen} title="Add Video URL ">
                <FormContainer>
                    <ZRFForm onSubmit={handleSubmit}>
                        <FormSection>
                            <Grid container spacing={2}>
                                <Grid item md={12} sm={12}>
                                <BNPImageUpload
                                            name="thumnailImages"
                                            setImageUrls={setThumnailImages}
                                            imageUrls={thumnailImages}
                                            label="Image in Bangla"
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
                            <Box display='flex' justifyContent='center' marginTop='20px' >   <Button type="submit">Add Video  </Button></Box>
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

export default CreateVideoModal;
