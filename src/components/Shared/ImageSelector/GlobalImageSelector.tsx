/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import {
  useGetAllImagesQuery,
  useGetFoldersQuery,
} from "@/redux/features/gallery/gallery.api";
import { TQueryParam } from "@/types/api.types";
import { Refresh } from "@mui/icons-material";
import {
  Box,
  Button,
  Drawer,
  Grid,
  MenuItem,
  Pagination,
  Select,
  Stack,
  Typography,
} from "@mui/material";
import {
  IconFileTypeCsv,
  IconFileTypePdf,
  IconPhotoOff,
} from "@tabler/icons-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

import CreateFolder from "@/app/(Dashboard)/dashboard/super_admin/gallery/_components/CreateFolder";
import ImageLoadingSkeleton from "@/app/(Dashboard)/dashboard/super_admin/gallery/_components/ImageLoadingSkeleton";
import UploadImageDialog from "@/app/(Dashboard)/dashboard/super_admin/gallery/_components/UploadImageDialog";
import Loader from "@/components/Loading/Loading";

interface Props {
  open: boolean;
  onClose: () => void;
  setSelectedImage: any;
  mode: "single" | "multiple";
  selectedImage: string | string[];
}

const PAGE_SIZE = 20;

const GlobalImageSelector = ({
  open,
  onClose,
  selectedImage,
  setSelectedImage,
  mode,
}: Props) => {
  const [params, setParams] = useState<TQueryParam[]>([]);
  const [page, setPage] = useState(1);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  useEffect(() => {
    if (mode === "single" && typeof selectedImage === "string") {
      setSelectedImages([selectedImage]);
    }
    if (mode === "multiple" && Array.isArray(selectedImage)) {
      setSelectedImages(selectedImage);
    }
  }, [selectedImage, mode]);
  const {
    data: imagesData,
    isLoading,
    isFetching,
    refetch,
  } = useGetAllImagesQuery([...params]) as any;

  const {
    data: foldersData,
    isLoading: foldersIsLoading,
  } = useGetFoldersQuery(undefined) as any;

  const images = imagesData?.data || [];
  const sortedImageData = useMemo(() => {
    return [...images].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    );
  }, [images]);
  const totalPages = Math.ceil(sortedImageData.length / PAGE_SIZE);

  const paginatedImages = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    return sortedImageData.slice(start, end);
  }, [sortedImageData, page]);
  const handleFolderChange = (event: any) => {
    setPage(1);
    setParams([{ name: "folder", value: event.target.value }]);
  };

  const handleSelectImage = (imageUrl: string) => {
    if (mode === "single") {
      setSelectedImages([imageUrl]);
    } else {
      setSelectedImages((prev) =>
        prev.includes(imageUrl)
          ? prev.filter((img) => img !== imageUrl)
          : [...prev, imageUrl]
      );
    }
  };

  const handleOk = () => {
    setSelectedImage(mode === "single" ? selectedImages[0] : selectedImages);
    onClose();
  };

  const fileIcons: Record<string, JSX.Element> = {
    pdf: <IconFileTypePdf className="text-red-600 text-6xl" />,
    csv: <IconFileTypeCsv className="text-green-600 text-6xl" />,
  };

  if (foldersIsLoading) return <Loader />;

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: "80%",
          display: "flex",
          flexDirection: "column",
        },
      }}
      style={{ zIndex: 1300 }}
    >
      <Box p={3} sx={{ flex: 1, overflow: "auto" }}>
        <Typography variant="h6" mb={2}>
          Select Image from Gallery
        </Typography>

        <Box display="flex" gap={2} flexWrap="wrap" mb={3}>
          <Select
            value={params.find(p => p.name === "folder")?.value || ""}
            onChange={handleFolderChange}
            size="small"
            sx={{ minWidth: 220 }}
            displayEmpty
          >
            <MenuItem value="" disabled>
              Select a folder
            </MenuItem>
            {foldersData?.data?.map((folder: any) => (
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
            <UploadImageDialog folders={foldersData?.data} />
            <CreateFolder />
          </Stack>
        </Box>

        {isLoading || isFetching ? (
          <ImageLoadingSkeleton />
        ) : paginatedImages.length > 0 ? (
          <Grid container spacing={2} mt={2}>
            {paginatedImages.map((image: any) => {
              const fileType =
                image.url.split(".").pop()?.toLowerCase() || "";

              return (
                <Grid item xs={6} sm={4} md={2} key={image._id}>
                  <Box
                    p={1}
                    borderRadius={2}
                    border={
                      selectedImages.includes(image.url)
                        ? "2px solid #1976d2"
                        : "1px solid transparent"
                    }
                    sx={{ cursor: "pointer" }}
                    onClick={() => handleSelectImage(image.url)}
                  >
                    <Box
                      sx={{
                        height: 150,
                        bgcolor: "grey.100",
                        borderRadius: 2,
                        position: "relative",
                      }}
                    >
                      {["jpg", "jpeg", "png"].includes(fileType) ? (
                        <Image
                          src={image.url}
                          alt=""
                          fill
                          style={{
                            objectFit: "cover",
                            borderRadius: 8,
                          }}
                        />
                      ) : (
                        fileIcons[fileType] || <IconPhotoOff />
                      )}
                    </Box>
                  </Box>
                </Grid>
              );
            })}
          </Grid>
        ) : (
          <Box
            height="50vh"
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
          >
            <IconPhotoOff size={64} />
            <Typography mt={2}>No images found</Typography>
          </Box>
        )}
      </Box>
      <Box p={3} borderTop="1px solid #ddd">
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Pagination
            count={totalPages}
            page={page}
            onChange={(_, value) => setPage(value)}
          />

          <Stack direction="row" spacing={2}>
            <Button variant="outlined" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleOk}
              disabled={!selectedImages.length}
            >
              Pick Selected
            </Button>
          </Stack>
        </Stack>
      </Box>
    </Drawer>
  );
};

export default GlobalImageSelector;
