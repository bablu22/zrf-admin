"use client";

import ZRFForm from "@/components/Forms/Form";
import ZRFInput from "@/components/Forms/Input";
import ZRFEditor from "@/components/Forms/JodiEditor";
import BNPModal from "@/components/Shared/Modal/BNPModal";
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
import { useGetSingleActivityQuery, useUpdateActivityMutation } from "@/redux/api/activityApi";
import BNPRightSideModal from "@/components/Shared/Modal/RightSideOpenModal";
import ZRFSelect from "@/components/Forms/Select";
import { activityCategory } from "@/types";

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


const UpdateActivityModal = ({ open, setOpen, id }: TProps) => {
    const [bng_Images, setBangla_images] = useState<string[]>([])
    const [bngImgOpen, setBngImgOpen] = useState(false)
    const [eng_images, setEng_images] = useState<string[]>([])
    const [engImgOpen, setEngImgOpen] = useState(false)
    const [updateActivity] = useUpdateActivityMutation()
    const { data, isLoading } = useGetSingleActivityQuery(id)

    const handleSubmit = async (data: FieldValues) => {

        data.bng_Images = bng_Images;
        data.eng_images = eng_images;
        if (Array.isArray(data.meta_keywords)) {
            data.meta_keywords = data.meta_keywords.filter(key => key != null).map(
                (key: any) => (typeof key === 'object' ? key.meta_keywords : key)
            );
        }


        try {
            const res = await updateActivity({ ...data, id }).unwrap();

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
            setBangla_images(singleData?.bng_Images || []);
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
        bangla_short_description: singleData?.bangla_short_description || "",
        english_short_description: singleData?.english_short_description || "",
        img_tagline_bangla: singleData?.img_tagline_bangla || "",
        img_tagline_english: singleData?.img_tagline_english || "",
        category: singleData?.category || "",
        admin_name: singleData?.admin_name || "",
        date: singleData?.date || "",
        createdAt: singleData?.createdAt || "",
        post_by: singleData?.post_by || "",
        meta_description: singleData?.meta_description || "",
        meta_keywords: singleData.meta_keywords || [],
        meta_title: singleData?.meta_title || "",
        bng_Images: singleData?.bng_Images || [],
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
                    <BNPRightSideModal open={open} setOpen={setOpen} title="Update Activity ">
                        <FormContainer>
                            <ZRFForm onSubmit={handleSubmit} defaultValues={defaultValues}>
                                <FormSection>
                                    <Grid container spacing={2}>
                                        <Grid item md={12} sm={12}>
                                            <Box alignItems="center" justifyContent="center" margin="0 auto" sx={boxStyle}>
                                                <BNPImageUpload
                                                    name="img_bangla"
                                                    setImageUrls={setBangla_images}
                                                    imageUrls={bng_Images}
                                                    label="Image in Bangla"
                                                    onClick={() => setBngImgOpen(true)}
                                                />
                                                <BNPImageUpload
                                                    name="img_english"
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
                                                name="img_tagline_bangla"
                                                label="Image Tageline Bangla"
                                                autoFocus={true}
                                            />
                                        </Grid>
                                        <Grid item md={12} sm={12}>
                                            <ZRFInput
                                                fullWidth
                                                name="img_tagline_english"
                                                label="Image Tageline English"
                                            />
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
                                                label="Title Bangla"
                                            />
                                        </Grid>
                                        <Grid item md={12} sm={12}>
                                            <ZRFInput
                                                fullWidth
                                                name="english_title"
                                                label="Title English"
                                            />
                                        </Grid>
                                        <Grid item md={12} sm={12}>
                                            <ZRFInput
                                                fullWidth
                                                name="slug"
                                                label="Slug"
                                            />
                                        </Grid>
                                        <Grid item md={12} sm={12}>
                                            <ZRFSelect
                                                fullWidth
                                                name="category"
                                                label="Category"
                                                items={activityCategory}
                                                size="medium"
                                            />
                                        </Grid>


                                        <Grid item md={12} sm={12}>
                                            <BNPTextArea
                                                fullWidth
                                                name="bangla_short_description"
                                                label="Short Description Banlga"
                                                maxRows={8}
                                            />
                                        </Grid>
                                        <Grid item md={12} sm={12}>
                                            <BNPTextArea
                                                fullWidth
                                                name="english_short_description"
                                                label="Short Description English"
                                            />
                                        </Grid>


                                        <Grid item md={12} sm={12}>
                                            <ZRFEditor name="bangla_description" label="Banlga Description" />
                                        </Grid>
                                        <Grid item md={12} sm={12}>
                                            <ZRFEditor name="english_description" label="English Description" />
                                        </Grid>



                                    </Grid>
                                    <Typography variant="h5" fontWeight='bold' >SEO Section </Typography>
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
                                            />

                                        </Grid>
                                        <Grid item md={12} sm={12}>
                                            <ZRFEditor name="meta_description" label="Meta Description" />
                                        </Grid>
                                    </Grid>
                                    <Box display='flex' justifyContent='center' marginTop='20px' >   <Button type="submit">Update Activity & News </Button></Box>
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
                            selectedImage={bng_Images}
                        />

                    </BNPRightSideModal>
                )
            }

        </>
    );
};

export default UpdateActivityModal;
