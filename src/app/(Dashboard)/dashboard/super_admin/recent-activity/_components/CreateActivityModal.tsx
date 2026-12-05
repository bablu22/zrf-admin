"use client";

import ZRFForm from "@/components/Forms/Form";
import ZRFInput from "@/components/Forms/Input";
import ZRFEditor from "@/components/Forms/JodiEditor";
import { Box, Button, Grid, styled, Typography } from "@mui/material";
import React, { useRef, useState } from "react";
import { FieldValues } from "react-hook-form";
import GlobalImageSelector from "@/components/Shared/ImageSelector/GlobalImageSelector";
import BNPTextArea from "@/components/Forms/TextArea";
import { toast } from "sonner";
import ZRFDatePicker from "@/components/Forms/DatePicker";
import BNPImageUpload from "@/components/Forms/FileUpload";
import ZRFAutoComplete from "@/components/Forms/AutoComplete";
import BNPRightSideModal from "@/components/Shared/Modal/RightSideOpenModal";
import { useCreateActivityMutation } from "@/redux/api/activityApi";
import { tags } from "@/constant/oppressed";
import ZRFSelect from "@/components/Forms/Select";
import { activityCategory } from "@/types";
import CustomRichEditor from "@/components/Forms/CustomRichEditor";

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

const CreateActivityModal = ({ open, setOpen }: TProps) => {
  const [createActivity] = useCreateActivityMutation();
  const [bng_Images, setBangla_images] = useState<string[]>([]);
  const [bngImgOpen, setBngImgOpen] = useState(false);
  const [eng_images, setEng_images] = useState<string[]>([]);
  const [engImgOpen, setEngImgOpen] = useState(false);

  const handleSubmit = async (values: FieldValues) => {
    const modifiedValues = {
      ...values,
      meta_keywords: values.meta_keywords || [],
      bng_Images: bng_Images,
      eng_images: eng_images,
    };

    try {
      const res = await createActivity(modifiedValues).unwrap();

      toast.success(res.message, {
        duration: 1000,
      });
      setOpen(false);
    } catch (err: any) {
      toast.error(err?.data?.message);
    }
  };

  const boxStyle = {
    display: {
      md: "flex",
      sm: "block",
    },
    width: {
      md: "200px",
      sm: "100px",
    },
  };

  return (
    <>
      <BNPRightSideModal
        sx={{ width: "900px" }}
        open={open}
        setOpen={setOpen}
        title="Create Recent Activity "
      >
        <FormContainer>
          <ZRFForm onSubmit={handleSubmit}>
            <FormSection>
              <Grid container spacing={2}>
                <Grid item md={12} sm={12}>
                  <Box
                    alignItems="center"
                    justifyContent="center"
                    margin="0 auto"
                    sx={boxStyle}
                  >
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
                  <ZRFDatePicker fullWidth name="date" label="Post Date" />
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
                  <ZRFInput fullWidth name="slug" label="Slug" />
                </Grid>
                <Grid item md={12} sm={12} xs={12}>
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
                  <ZRFEditor
                    name="bangla_description"
                    label="Banlga Description"
                  />
                </Grid>
                <Grid item md={12} sm={12}>
                  <ZRFEditor
                    name="english_description"
                    label="English Description"
                  />
                </Grid>
                {/* <Grid item md={12} sm={12}>
                  <CustomRichEditor
                    name="content"
                    label="Your Content"
                    placeholder="Type your content here..."
                    required
                  />
                </Grid> */}
              </Grid>
              <Typography variant="h5" fontWeight="bold">
                SEO Section{" "}
              </Typography>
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
              <Box display="flex" justifyContent="center" marginTop="20px">
                {" "}
                <Button type="submit">Add Activity & News </Button>
              </Box>
            </FormSection>
          </ZRFForm>
        </FormContainer>
      </BNPRightSideModal>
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
    </>
  );
};

export default CreateActivityModal;
