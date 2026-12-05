"use client";

import ZRFForm from "@/components/Forms/Form";
import ZRFInput from "@/components/Forms/Input";
import ZRFEditor from "@/components/Forms/JodiEditor";
import { Box, Button, Grid, styled } from "@mui/material";
import React, { useEffect, useState } from "react";
import { FieldValues } from "react-hook-form";
import GlobalImageSelector from "@/components/Shared/ImageSelector/GlobalImageSelector";
import { toast } from "sonner";
import BNPImageUpload from "@/components/Forms/FileUpload";
import ZRFDatePicker from "@/components/Forms/DatePicker";
import BNPRightSideModal from "@/components/Shared/Modal/RightSideOpenModal";
import { useGetSingleIntroductionQuery, useUpdateIntroductionMutation } from "@/redux/api/introductionApi";
import ZRFSelect from "@/components/Forms/Select";
import { introductionCategory } from "@/types";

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



const UpdateIntroductionModal = ({ open, setOpen, id }: TProps) => {
    const [bng_images, setBangla_images] = useState<string[]>([])
    const [bngImgOpen, setBngImgOpen] = useState(false)
    const [eng_images, setEng_images] = useState<string[]>([])
    const [engImgOpen, setEngImgOpen] = useState(false)


    const [updateIntroduction] = useUpdateIntroductionMutation()
    const { data, isLoading } = useGetSingleIntroductionQuery(id)

    const handleSubmit = async (data: FieldValues) => {

        data.bng_images = bng_images;
        data.eng_images = eng_images;

        try {
            const res = await updateIntroduction({ ...data, id }).unwrap();

            toast.success(res.message, {
                duration: 1000
            });

            setOpen(false);
        } catch (err: any) {
            console.error('Error:', err);
            toast.error(err.message);
        }
    };

    const singleData = data?.data;

    useEffect(() => {
        if (singleData) {
            setBangla_images(singleData?.bng_images || []);
            setEng_images(singleData?.eng_images || []);
        }
    }, [singleData]);
    if (isLoading) {
        return <p>Loading............</p>
    }

    const defaultValues = {
        bangla_title: singleData?.bangla_title || "",
        english_title: singleData?.english_title || "",
        bangla_description: singleData?.bangla_description || "",
        english_description: singleData?.english_description || "",
        admin_name: singleData?.admin_name || "",
        category: singleData?.category || "",
        date: singleData?.date || "",
        bng_images: singleData?.bng_images || [],
        eng_images: singleData?.eng_images || [],
    };
    const boxStyle = {

        display: {
            md: 'flex',
            sm: 'block'
        },
        width: {
            md: '200px',
            sm: '100px'
        }
    }
    return (
        <>
            {
                isLoading ? (
                    <p>Loading........</p>
                ) : (
                    <BNPRightSideModal open={open} setOpen={setOpen} title="Update Introduction">
                        <FormContainer>
                            <ZRFForm onSubmit={handleSubmit} defaultValues={defaultValues}>
                                <FormSection>
                                    <Grid container spacing={2}>
                                        <Grid item md={12} sm={12}>
                                            <Box display="flex" alignItems="center" justifyContent="center" margin="0 auto" sx={boxStyle}>
                                                <BNPImageUpload
                                                    name="bng_images"
                                                    setImageUrls={setBangla_images}
                                                    imageUrls={bng_images}
                                                    label="Image in Bangla"
                                                    onClick={() => setBngImgOpen(true)}
                                                />
                                                <BNPImageUpload
                                                    name="eng_images"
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
                                                name="admin_name"
                                                label="Admin Name"
                                                autoFocus
                                            />
                                        </Grid>
                                        <Grid item md={12} sm={12}>
                                            <ZRFDatePicker
                                                fullWidth
                                                name="date"
                                                label="Post Date"

                                            />
                                        </Grid>
                                        <Grid item md={12} sm={12}>
                                            <ZRFInput
                                                fullWidth
                                                name="bangla_title"
                                                label="Title In Bangla"
                                            />
                                        </Grid>
                                        <Grid item md={12} sm={12}>
                                            <ZRFInput
                                                fullWidth
                                                name="english_title"
                                                label="Title In English"
                                            />
                                        </Grid>
                                        <Grid item md={12} sm={12} xs={12}>
                                            <ZRFSelect
                                                fullWidth
                                                name="category"
                                                label="Category"
                                                items={introductionCategory}
                                                size="medium"
                                            />
                                        </Grid>





                                        <Grid item md={12} sm={12}>
                                            <ZRFEditor name="bangla_description" label="Banlga Description" />
                                        </Grid>
                                        <Grid item md={12} sm={12}>
                                            <ZRFEditor name="english_description" label="English Description" />
                                        </Grid>

                                    </Grid>

                                    <Box display='flex' justifyContent='center' marginTop='20px' >
                                        <Button type="submit">Update Introduction </Button></Box>
                                </FormSection>
                            </ZRFForm>
                        </FormContainer>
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
                            selectedImage={bng_images}
                        />

                    </BNPRightSideModal>
                )
            }

        </>
    );
};

export default UpdateIntroductionModal;
