"use client";

import React, { useState } from "react";
import { Box, Button, Grid, Typography, Avatar, styled } from "@mui/material";
import PageContainer from "@/app/(Dashboard)/components/container/PageContainer";
import DashboardCard from "@/app/(Dashboard)/components/shared/DashboardCard";
import EditProfileModal from "./_components/EditProfileModal";

const ProfileContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: theme.spacing(3),
  padding: theme.spacing(4),
}));

const UserInfoContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(2),
  padding: theme.spacing(2),
  backgroundColor: theme.palette.background.paper,
  borderRadius: theme.shape.borderRadius,
  width: "100%",
}));

const ProfileDetails = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(2),
}));

const ProfileActions = styled(Box)(({ theme }) => ({
  display: "flex",
  justifyContent: "flex-end",
  marginTop: theme.spacing(3),
}));

const ProfileAvatar = styled(Avatar)(({ theme }) => ({
  width: theme.spacing(15),
  height: theme.spacing(15),
}));

const ProfileText = styled(Typography)(({ theme }) => ({
  color: theme.palette.text.secondary,
}));

const UserProfilePage = () => {
  const [openEditModal, setOpenEditModal] = useState(false);

  const handleEditProfile = () => {
    setOpenEditModal(true);
  };

  const handleCloseEditModal = () => {
    setOpenEditModal(false);
  };

  return (
    <PageContainer
      title="User Profile"
      description="Manage your profile settings"
    >
      <DashboardCard title="Profile">
        <Box>
          <ProfileContainer>
            <ProfileAvatar alt="User Name" src="/images/user-avatar.png" />
            <Typography variant="h5">John Doe</Typography>
            <ProfileText variant="body1">john.doe@example.com</ProfileText>
          </ProfileContainer>
          <Grid container spacing={4}>
            <Grid item xs={12} md={6}>
              <UserInfoContainer>
                <Typography variant="h6">Personal Information</Typography>
                <ProfileDetails>
                  <ProfileText variant="body2">Name: John Doe</ProfileText>
                  <ProfileText variant="body2">
                    Email: john.doe@example.com
                  </ProfileText>
                  <ProfileText variant="body2">
                    Phone: +1 234 567 890
                  </ProfileText>
                  <ProfileText variant="body2">
                    Address: 123 Main St, Springfield, USA
                  </ProfileText>
                </ProfileDetails>
              </UserInfoContainer>
            </Grid>
            <Grid item xs={12} md={6}>
              <UserInfoContainer>
                <Typography variant="h6">Account Settings</Typography>
                <ProfileDetails>
                  <ProfileText variant="body2">Role: Admin</ProfileText>
                  <ProfileText variant="body2">Status: Active</ProfileText>
                  <ProfileText variant="body2">
                    Member Since: January 1, 2022
                  </ProfileText>
                  <ProfileText variant="body2">
                    Last Login: August 21, 2024
                  </ProfileText>
                </ProfileDetails>
              </UserInfoContainer>
            </Grid>
          </Grid>
          <ProfileActions>
            <Button
              variant="contained"
              color="primary"
              onClick={handleEditProfile}
            >
              Edit Profile
            </Button>
          </ProfileActions>
          {openEditModal && (
            <EditProfileModal
              open={openEditModal}
              onClose={handleCloseEditModal}
            />
          )}
        </Box>
      </DashboardCard>
    </PageContainer>
  );
};

export default UserProfilePage;
