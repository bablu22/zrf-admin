"use client";

import React from "react";
import Link from "next/link";
import {
  Card,
  CardContent,
  Typography,
  Stack,
  Box,
  Chip,
  Button,
  Skeleton,
  alpha,
} from "@mui/material";
import {
  Campaign,
  ArrowForward,
  CalendarToday,
  Add,
} from "@mui/icons-material";

interface ActivityItem {
  _id: string;
  english_title?: string;
  bangla_title?: string;
  category?: string[] | string;
  date?: string;
  createdAt?: string;
}

interface RecentActivitiesListProps {
  activities?: ActivityItem[];
  role?: string;
  isLoading?: boolean;
}

export default function RecentActivitiesList({
  activities = [],
  role = "super_admin",
  isLoading = false,
}: RecentActivitiesListProps) {
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "Recent";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <Card
      sx={{
        borderRadius: 1,
        border: "1px solid",
        borderColor: "divider",
        boxShadow: "0 2px 10px -1px rgba(15, 23, 42, 0.04)",
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <CardContent sx={{ p: { xs: 2.2, sm: 2.8 }, flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Header */}
        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
          <Stack direction="row" spacing={1.2} alignItems="center">
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: 1,
                bgcolor: alpha("#10B981", 0.1),
                color: "#10B981",
                display: "grid",
                placeItems: "center",
              }}
            >
              <Campaign fontSize="small" />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, color: "text.primary" }}>
                Recent News & Activities
              </Typography>
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                Foundation announcements and press releases
              </Typography>
            </Box>
          </Stack>

          {/* Visible View All button */}
          <Button
            component={Link}
            href={`/dashboard/${role}/recent-activity`}
            variant="outlined"
            size="small"
            endIcon={<ArrowForward sx={{ fontSize: "14px !important" }} />}
            sx={{
              fontWeight: 600,
              fontSize: "0.78rem",
              color: "#216740",
              bgcolor: "#FFFFFF",
              borderColor: alpha("#216740", 0.35),
              borderRadius: 1,
              px: 1.4,
              py: 0.4,
              "&:hover": {
                bgcolor: alpha("#216740", 0.06),
                borderColor: "#216740",
                color: "#216740",
              },
            }}
          >
            View All
          </Button>
        </Stack>

        {/* List */}
        <Box sx={{ flex: 1 }}>
          {isLoading ? (
            <Stack spacing={1.5}>
              {[1, 2, 3, 4].map((i) => (
                <Stack key={i} direction="row" spacing={2} alignItems="center">
                  <Skeleton variant="rounded" width={40} height={40} sx={{ borderRadius: 1 }} />
                  <Box sx={{ flex: 1 }}>
                    <Skeleton width="70%" height={16} />
                    <Skeleton width="40%" height={12} />
                  </Box>
                </Stack>
              ))}
            </Stack>
          ) : activities.length === 0 ? (
            <Box
              sx={{
                py: 4,
                textAlign: "center",
                bgcolor: "grey.50",
                borderRadius: 1,
                border: "1px dashed",
                borderColor: "divider",
              }}
            >
              <Campaign sx={{ fontSize: 36, color: "text.disabled", mb: 0.8 }} />
              <Typography variant="body2" sx={{ fontWeight: 600, color: "text.secondary" }}>
                No activities published yet
              </Typography>
              <Button
                component={Link}
                href={`/dashboard/${role}/recent-activity`}
                variant="contained"
                startIcon={<Add />}
                size="small"
                sx={{
                  mt: 1,
                  fontWeight: 600,
                  bgcolor: "#216740",
                  color: "#FFFFFF",
                  borderRadius: 1,
                }}
              >
                Publish New Activity
              </Button>
            </Box>
          ) : (
            <Stack spacing={1.2}>
              {activities.slice(0, 5).map((act, idx) => {
                const title = act.english_title || act.bangla_title || "Untitled Activity";
                const cat = Array.isArray(act.category)
                  ? act.category[0]
                  : typeof act.category === "string"
                  ? act.category
                  : "Foundation";

                return (
                  <Box
                    key={act._id || idx}
                    component={Link}
                    href={`/dashboard/${role}/recent-activity`}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 1.5,
                      p: 1.2,
                      borderRadius: 1,
                      bgcolor: "grey.50",
                      textDecoration: "none",
                      color: "inherit",
                      transition: "all 0.15s ease",
                      border: "1px solid transparent",
                      "&:hover": {
                        bgcolor: "#FFFFFF",
                        borderColor: alpha("#10B981", 0.3),
                        boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                        transform: "translateX(2px)",
                      },
                    }}
                  >
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography
                        noWrap
                        sx={{
                          fontWeight: 600,
                          fontSize: "0.85rem",
                          color: "text.primary",
                          mb: 0.3,
                        }}
                      >
                        {title}
                      </Typography>
                      <Stack direction="row" spacing={0.8} alignItems="center">
                        <Stack direction="row" spacing={0.4} alignItems="center">
                          <CalendarToday sx={{ fontSize: 12, color: "text.disabled" }} />
                          <Typography
                            variant="caption"
                            sx={{ color: "text.secondary", fontSize: "0.72rem" }}
                          >
                            {formatDate(act.date || act.createdAt)}
                          </Typography>
                        </Stack>
                        <Typography variant="caption" sx={{ color: "text.disabled" }}>
                          •
                        </Typography>
                        <Chip
                          label={cat}
                          size="small"
                          sx={{
                            height: 18,
                            fontSize: "0.68rem",
                            fontWeight: 600,
                            bgcolor: alpha("#216740", 0.08),
                            color: "#216740",
                            borderRadius: 1,
                          }}
                        />
                      </Stack>
                    </Box>

                    <ArrowForward
                      sx={{
                        fontSize: 15,
                        color: "text.disabled",
                        flexShrink: 0,
                      }}
                    />
                  </Box>
                );
              })}
            </Stack>
          )}
        </Box>

        {/* Footer with clearly visible button */}
        {activities.length > 0 && (
          <Box
            sx={{
              mt: 1.8,
              pt: 1.5,
              borderTop: "1px dashed",
              borderColor: "divider",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 500 }}>
              Recent news updates
            </Typography>
            <Button
              component={Link}
              href={`/dashboard/${role}/recent-activity`}
              variant="contained"
              size="small"
              endIcon={<ArrowForward sx={{ fontSize: "13px !important" }} />}
              sx={{
                fontSize: "0.78rem",
                fontWeight: 600,
                color: "#216740",
                bgcolor: alpha("#216740", 0.08),
                borderRadius: 1,
                px: 1.5,
                py: 0.5,
                boxShadow: "none",
                "&:hover": {
                  bgcolor: alpha("#216740", 0.16),
                  color: "#174A2E",
                  boxShadow: "none",
                },
              }}
            >
              Manage Activities
            </Button>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
