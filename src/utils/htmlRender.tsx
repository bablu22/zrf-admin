import { Typography } from "@mui/material";
import { useMemo } from "react";

export const SafeHtmlRenderer: React.FC<{
  content: string;
  maxLength?: number;
}> = ({ content, maxLength = 50 }) => {
  const cleanedContent = useMemo(() => {
    const stripped = content?.replace(/<[^>]*>/g, " ") || "";
    return stripped.replace(/\s+/g, " ").trim();
  }, [content]);

  const displayContent =
    cleanedContent.length > maxLength
      ? `${cleanedContent.substring(0, maxLength)}...`
      : cleanedContent;

  return (
    <Typography
      variant="body2"
      sx={{
        color: "text.secondary",
        fontStyle: "italic",
        lineHeight: 1.4,
        maxWidth: 250,
        mx: "auto",
      }}
    >
      {displayContent || "No description"}
    </Typography>
  );
};
