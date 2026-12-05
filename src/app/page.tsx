"use client";
import Link from "next/link";
import { Grid, Box, Card, Stack, Typography } from "@mui/material";
import Logo from "./(Dashboard)/layout/shared/logo/Logo";
import AuthLogin from "@/components/auth/AuthLogin";
import PageContainer from "./(Dashboard)/components/container/PageContainer";

const Login2 = () => {
  return (
    <PageContainer title="ZRF-LOGIN" description="this is Login page">
      <Box
        sx={{
          position: "relative",
          height: "100vh",
          "&:before": {
            content: '""',
            background: "radial-gradient(#d2f1df, #d3d7fa, #bad8f4)",
            backgroundSize: "400% 400%",
            animation: "gradient 15s ease infinite",
            position: "absolute",
            height: "100%",
            width: "100%",
            opacity: 0.3,
            zIndex: -1,
          },
        }}
      >
        <Grid
          container
          spacing={0}
          justifyContent="center"
          alignItems="center"
          sx={{ height: "100%" }}
        >
          <Grid
            item
            xs={12}
            sm={12}
            lg={4}
            xl={3}
            display="flex"
            justifyContent="center"
            alignItems="center"
          >
            <Card
              elevation={9}
              sx={{
                p: { xs: 2, sm: 4 },
                width: "90%",
                maxWidth: "500px",
              }}
            >

              <AuthLogin
                subtext={
                  <Typography
                    variant="h5"
                    textAlign="center"
                    fontWeight='bold'
                  >
                    Welcome to ZRF
                  </Typography>
                }

              />
            </Card>
          </Grid>
        </Grid>
      </Box>
    </PageContainer>
  );
};
export default Login2;
