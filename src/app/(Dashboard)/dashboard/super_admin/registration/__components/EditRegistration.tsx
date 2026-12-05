"use client";

import PageContainer from "@/app/(Dashboard)/components/container/PageContainer";
import DashboardCard from "@/app/(Dashboard)/components/shared/DashboardCard";
import Loading from "@/components/Loading/Loading";
import {
  useGetSingleRegistrationQuery,
  useUpdateRegistrationMutation,
} from "@/redux/api/registrationApi";
import { TRegistration } from "@/types/registration";
import { ArrowBack } from "@mui/icons-material";
import { Alert, Box, Button, Typography } from "@mui/material";
import { useParams, usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import UpdateRegistrationContent from "./UpdateRegistrationContent";

const EditRegistration = () => {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const id = typeof params?.id === "string" ? params.id : "";

  const listPath = pathname.replace(/\/[^/]+\/edit\/?$/, "");

  const {
    data: registrationResponse,
    isLoading,
    isError,
    refetch,
  } = useGetSingleRegistrationQuery(id, { skip: !id });

  const [updateRegistration, { isLoading: isUpdating }] =
    useUpdateRegistrationMutation();

  const selectedRegistration: TRegistration | null =
    registrationResponse?.data ?? null;

  const handleBack = () => {
    router.push(listPath || "/dashboard");
  };

  const handleUpdateRegistrationSubmit = async (
    updatedData: Partial<TRegistration>,
  ) => {
    if (!id) return;

    try {
      const result = await updateRegistration({
        id,
        ...updatedData,
      }).unwrap();

      if (result.success) {
        toast.success("Registration updated successfully");
        refetch();
        router.push(listPath || "/dashboard");
      }
    } catch (err: any) {
      toast.error(
        err?.data?.message || err?.message || "Failed to update registration",
      );
    }
  };

  if (isLoading) {
    return <Loading />;
  }

  if (isError || !selectedRegistration) {
    return (
      <PageContainer title="Edit Registration">
        <DashboardCard>
          <Box sx={{ py: 4 }}>
            <Alert severity="error" sx={{ mb: 2 }}>
              Registration not found or failed to load.
            </Alert>
            <Button
              startIcon={<ArrowBack />}
              variant="outlined"
              onClick={handleBack}
            >
              Back to Registrations
            </Button>
          </Box>
        </DashboardCard>
      </PageContainer>
    );
  }

  return (
    <PageContainer title="Edit Registration">
      <DashboardCard>
        <Box>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 1.5,
              mb: 2,
            }}
          >
            <Box>
              <Typography variant="h5" fontWeight={700}>
                Edit Registration
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {selectedRegistration.full_name} · {selectedRegistration.email}
              </Typography>
            </Box>
            <Button
              startIcon={<ArrowBack />}
              variant="outlined"
              color="inherit"
              onClick={handleBack}
            >
              Back
            </Button>
          </Box>

          <UpdateRegistrationContent
            selectedRegistration={selectedRegistration}
            onUpdate={handleUpdateRegistrationSubmit}
            isUpdating={isUpdating}
            onClose={handleBack}
          />
        </Box>
      </DashboardCard>
    </PageContainer>
  );
};

export default EditRegistration;
