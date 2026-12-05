/* eslint-disable react-hooks/exhaustive-deps */
'use client'

import React, { useState, useMemo } from "react";
import {
  Box,
  Button,
  Grid,
  Pagination,
  Select,
  MenuItem,
  Stack,
  Typography,
} from "@mui/material";
import { Refresh } from "@mui/icons-material";
import {
  IconFileTypeCsv,
  IconFileTypePdf,
  IconPhotoOff,
} from "@tabler/icons-react";

import {
  useGetAllImagesQuery,
  useGetFoldersQuery,
} from "@/redux/features/gallery/gallery.api";

import PageContainer from "@/app/(Dashboard)/components/container/PageContainer";
import DashboardCard from "@/app/(Dashboard)/components/shared/DashboardCard";
import UploadImageDialog from "../_components/UploadImageDialog";
import ImageLoadingSkeleton from "../_components/ImageLoadingSkeleton";
import ImageCard from "../_components/ImageCard";
import CreateFolder from "../_components/CreateFolder";
import { TQueryParam } from "@/types/api.types";

const PAGE_SIZE = 30;

const PhotosPage = () => {
  const [params, setParams] = useState<TQueryParam[]>([]);
  const [page, setPage] = useState(1);

  const {
    data: imagesData,
    isLoading,
    isFetching,
    refetch,
  } = useGetAllImagesQuery([...params]) as any;

  const images = imagesData?.data || [];

  const sortedImages = useMemo(() => {
    return [...images].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    );
  }, [images]);

  const totalPages = Math.ceil(sortedImages.length / PAGE_SIZE);

  const paginatedImages = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    return sortedImages.slice(start, end);
  }, [sortedImages, page]);

  const { data: foldersData } = useGetFoldersQuery(undefined) as any;
  const folders = foldersData?.data;

  const handleFolderChange = (event: any) => {
    setPage(1);
    setParams([{ name: "folder", value: event.target.value }]);
  };

  const fileIcons = useMemo(
    () => ({
      pdf: <IconFileTypePdf className="text-red-600 text-6xl" />,
      csv: <IconFileTypeCsv className="text-green-600 text-6xl" />,
    }),
    []
  );

  return (
    <PageContainer title="Manage your images here" description="Manage your images here">
      <DashboardCard title="Select a folder to view images">
        <Box>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            flexWrap="wrap"
            gap={2}
          >
            <Select
              value={params.find(p => p.name === "folder")?.value || ""}
              onChange={handleFolderChange}
              displayEmpty
              size="small"
              sx={{ minWidth: 220 }}
            >
              <MenuItem value="" disabled>
                Select a folder
              </MenuItem>
              {folders?.map((folder: any) => (
                <MenuItem key={folder._id} value={folder._id}>
                  {folder.name}
                </MenuItem>
              ))}
            </Select>

            <Stack direction="row" spacing={2}>
              <Button
                size="small"
                variant="contained"
                startIcon={<Refresh />}
                onClick={() => {
                  setPage(1);
                  refetch();
                }}
              >
                Refresh
              </Button>
              <UploadImageDialog folders={folders} />
              <CreateFolder />
            </Stack>
          </Box>
          {isLoading || isFetching ? (
            <ImageLoadingSkeleton />
          ) : paginatedImages.length > 0 ? (
            <>
              <Grid container spacing={2} sx={{ mt: 4 }}>
                {paginatedImages.map((image: any) => (
                  <ImageCard
                    key={image._id}
                    image={image}
                    fileType={image.url.split(".").pop()?.toLowerCase() || ""}
                    fileIcons={fileIcons}
                  />
                ))}
              </Grid>

              {/* ---------- PAGINATION ---------- */}
              <Box display="flex" justifyContent="center" mt={4}>
                <Pagination
                  count={totalPages}
                  page={page}
                  onChange={(_, value) => setPage(value)}
                  color="primary"
                />
              </Box>
            </>
          ) : (
            <Box
              height="50vh"
              display="flex"
              flexDirection="column"
              alignItems="center"
              justifyContent="center"
            >
              <IconPhotoOff size={64} />
              <Typography mt={2} color="text.secondary">
                No images found
              </Typography>
            </Box>
          )}
        </Box>
      </DashboardCard>
    </PageContainer>
  );
};

export default PhotosPage;
