"use client";

import PageContainer from "@/app/(Dashboard)/components/container/PageContainer";
import DashboardCard from "@/app/(Dashboard)/components/shared/DashboardCard";
import {
  useGetImagesByFolderQuery,
  useUploadImageMutation,
} from "@/redux/features/gallery/gallery.api";
import { TQueryParam } from "@/types/api.types";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Box,
  Button,
  Card,
  CircularProgress,
  Grid,
  Pagination,
  Typography,
} from "@mui/material";
import { IconFileTypeCsv, IconFileTypePdf } from "@tabler/icons-react";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import AppSelectFile from "../../_components/AppSelectFile";
import ImageCard from "../../_components/ImageCard";

const fileIcons: Record<string, JSX.Element> = {
  pdf: <IconFileTypePdf className="text-red-600 text-6xl" />,
  csv: <IconFileTypeCsv className="text-green-600 text-6xl" />,
};

const validationSchema = z.object({
  images: z
    .array(z.any())
    .nonempty("Please select at least one image")
    .refine(
      (files) => files.every((file: File) => file.size <= 2 * 1024 * 1024),
      "Each file must be less than 2MB"
    )
    .refine(
      (files) =>
        files.every((file: File) =>
          ["image/jpeg", "image/png", "image/jpg", "image/webp"].includes(
            file.type
          )
        ),
      "Supported formats: JPEG, JPG, PNG, WEBP"
    ),
});

const GalleryImages = ({ folderId }: any) => {
  const [queryParams, setQueryParams] = useState<TQueryParam[]>([
    { name: "folder", value: folderId },
    { name: "limit", value: 24 },
  ]);

  const { data, isLoading, isFetching } = useGetImagesByFolderQuery(
    queryParams
  ) as any;

  const images = data?.data?.images;
  const meta = data?.data?.meta;

  const methods = useForm({
    resolver: zodResolver(validationSchema),
  });

  const [uploadImage, { isLoading: isUploading }] = useUploadImageMutation();

  const onSubmit = async (formDataValues: any) => {
    const toastId = toast.loading("Uploading image...");
    try {
      const formData = new FormData();
      formDataValues.images.forEach((file: File) =>
        formData.append("images", file)
      );
      formData.append("folder", folderId);

      await uploadImage(formData).unwrap();
      toast.success("Upload successful", { id: toastId });
      methods.reset();
    } catch (err: any) {
      toast.error(err?.data?.message || "Upload failed", {
        id: toastId,
      });
    }
  };

  return (
    <PageContainer title="Gallery" description="Manage images">
      <DashboardCard title="Gallery Images">
        <Box p={3}>
          <Typography variant="h4" mb={3}>
            Manage Images
          </Typography>

          {isLoading || isFetching ? (
            <Box height="50vh" display="flex" justifyContent="center">
              <CircularProgress />
            </Box>
          ) : (
            <>
              <Card sx={{ width: 320, mb: 3, p: 2 }}>
                <FormProvider {...methods}>
                  <form onSubmit={methods.handleSubmit(onSubmit)}>
                    <AppSelectFile name="images" label="Upload Image" />
                    <Button
                      fullWidth
                      type="submit"
                      variant="contained"
                      disabled={isUploading}
                      sx={{ mt: 2 }}
                    >
                      {isUploading ? "Uploading..." : "Upload"}
                    </Button>
                  </form>
                </FormProvider>
              </Card>

              <Grid container spacing={2}>
                {images?.map((img: any) => (
                  <ImageCard
                    key={img._id}
                    image={img}
                    fileType={img.url.split(".").pop()}
                    fileIcons={fileIcons}
                  />
                ))}
              </Grid>

              <Box mt={4}>
                <Pagination
                  count={meta?.totalPages || 1}
                  page={meta?.page || 1}
                  onChange={(_, page) =>
                    setQueryParams([
                      { name: "page", value: page },
                      { name: "folder", value: folderId },
                      { name: "limit", value: 24 },
                    ])
                  }
                />
              </Box>
            </>
          )}
        </Box>
      </DashboardCard>
    </PageContainer>
  );
};

export default GalleryImages;
