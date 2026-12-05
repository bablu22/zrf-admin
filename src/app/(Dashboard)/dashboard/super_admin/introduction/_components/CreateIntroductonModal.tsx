"use client";

import ZRFForm from "@/components/Forms/Form";
import ZRFInput from "@/components/Forms/Input";
import ZRFEditor from "@/components/Forms/JodiEditor";
import { Box, Button, Grid, styled } from "@mui/material";
import React, { useState } from "react";
import { FieldValues } from "react-hook-form";
import GlobalImageSelector from "@/components/Shared/ImageSelector/GlobalImageSelector";
import { toast } from "sonner";
import ZRFDatePicker from "@/components/Forms/DatePicker";
import BNPImageUpload from "@/components/Forms/FileUpload";
import BNPRightSideModal from "@/components/Shared/Modal/RightSideOpenModal";
import { useCreateIntroductionMutation } from "@/redux/api/introductionApi";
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
};

const CreateIntroductionModal = ({ open, setOpen }: TProps) => {
  const [createIntroduction] = useCreateIntroductionMutation();
  const [bng_images, setBangla_images] = useState<string[]>([]);
  const [bngImgOpen, setBngImgOpen] = useState(false);
  const [eng_images, setEng_images] = useState<string[]>([]);
  const [engImgOpen, setEngImgOpen] = useState(false);

  const handleSubmit = async (values: FieldValues) => {
    const modifiedValues = {
      ...values,
      meta_keywords: values.meta_keywords || [],
      bng_images: bng_images,
      eng_images: eng_images,
    };

    try {
      const res = await createIntroduction(modifiedValues).unwrap();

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
        title="Create Introduction "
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
                  <ZRFDatePicker fullWidth name="date" label="Post Date" />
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
              </Grid>
              <Box display="flex" justifyContent="center" marginTop="20px">
                {" "}
                <Button type="submit">Add Introduction </Button>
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
        selectedImage={bng_images}
      />
    </>
  );
};

export default CreateIntroductionModal;
