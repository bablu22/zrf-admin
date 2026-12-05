"use client";

import React, { useState } from "react";
import ZRFForm from "@/components/Forms/Form";
import ZRFInput from "@/components/Forms/Input";
import BNPModal from "@/components/Shared/Modal/BNPModal";
import { Box, Button, Grid, styled } from "@mui/material";
import { FieldValues } from "react-hook-form";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import useImageSelector from "@/hooks/useImageSelector";
import GlobalImageSelector from "@/components/Shared/ImageSelector/GlobalImageSelector";
import SelectedImageGallery from "@/components/Shared/ImageSelector/SelectedImageGallery";
import { FormContainer, FormSection, UploadButton } from "@/styles/tableStyle";


type TProps = {
  open: boolean;
  onClose: () => void;
};

const EditProfileModal = ({ open, onClose }: TProps) => {
  const {
    isDrawerOpen,
    selectedImage,
    handleOpenDrawer,
    handleCloseDrawer,
    setSelectedImage,
    mode,
  } = useImageSelector("multiple");

  const handleSubmit = (data: FieldValues) => {
    data.profileImage = selectedImage;

    onClose();
  };

  return (
    <BNPModal open={open} setOpen={onClose} title="Edit Profile">
      <FormContainer>
        <ZRFForm onSubmit={handleSubmit}>
          <FormSection>
            <Grid container spacing={2}>
              <Grid item md={6} sm={12}>
                <ZRFInput
                  fullWidth
                  name="name"
                  label="Name"
                  placeholder="Enter your name"
                />
              </Grid>
              <Grid item md={6} sm={12}>
                <ZRFInput
                  fullWidth
                  name="email"
                  label="Email"
                  placeholder="Enter your email"
                />
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item md={6} sm={12}>
                <ZRFInput
                  fullWidth
                  name="phone"
                  label="Phone"
                  placeholder="Enter your phone number"
                />
              </Grid>
              <Grid item md={6} sm={12}>
                <ZRFInput
                  fullWidth
                  name="address"
                  label="Address"
                  placeholder="Enter your address"
                />
              </Grid>
            </Grid>

            {/* Image Upload Section */}
            <Box display="flex" flexDirection="column" gap={2}>
              <UploadButton
                onClick={handleOpenDrawer}
                variant="contained"
                startIcon={<CloudUploadIcon />}
              >
                Upload File / Image
              </UploadButton>
              <SelectedImageGallery selectedImage={selectedImage} />
            </Box>
          </FormSection>
          <Box display="flex" justifyContent="flex-end" marginTop={2}>
            <Button variant="contained" color="primary" type="submit">
              Save Changes
            </Button>
          </Box>
        </ZRFForm>
      </FormContainer>
      <GlobalImageSelector
        open={isDrawerOpen}
        onClose={handleCloseDrawer}
        setSelectedImage={setSelectedImage}
        mode='multiple'
        selectedImage={selectedImage}
      />
    </BNPModal>
  );
};

export default EditProfileModal;
