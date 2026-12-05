"use client";

import { Controller, useFormContext } from "react-hook-form";
import { Box, Typography } from "@mui/material";
import CustomEditor from "@/components/editor/CustomEditor";

type Props = {
  name: string;
  label?: string;
  placeholder?: string;
  required?: boolean;
  minHeight?: number;
  maxHeight?: number;
  className?: string;
};

const CustomRichEditor = ({
  name,
  label,
  placeholder,
  required = false,
  minHeight = 200,
  maxHeight = 400,
  className = "",
}: any) => {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      defaultValue=""
      rules={{
        required: required ? "This field is required" : false,
      }}
      render={({ field, fieldState }) => (
        <Box sx={{ width: "100%" }}>
          {label && (
            <Typography fontWeight={600} mb={1}>
              {label}
              {required && <span style={{ color: "#ef4444" }}> *</span>}
            </Typography>
          )}

          <CustomEditor
            value={field.value}
            onChange={field.onChange}
            placeholder={placeholder}
            minHeight={minHeight}
            maxHeight={maxHeight}
            className={className}
          />

          {fieldState.error && (
            <Typography
              color="error"
              variant="caption"
              sx={{ mt: 1, display: "block" }}
            >
              {fieldState.error.message}
            </Typography>
          )}
        </Box>
      )}
    />
  );
};

export default CustomRichEditor;
