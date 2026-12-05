"use client";

import React from "react";
import Link from "next/link";
import {
  Card,
  CardContent,
  Typography,
  Stack,
  Box,
  Avatar,
  Chip,
  Button,
  Skeleton,
  alpha,
} from "@mui/material";
import {
  VolunteerActivism,
  ArrowForward,
} from "@mui/icons-material";

interface DonationItem {
  _id: string;
  name?: string;
  email?: string;
  amount?: number | string;
  createdAt?: string;
  status?: string;
}

interface RecentDonationsListProps {
  donations?: DonationItem[];
  totalDonations?: number;
  role?: string;
  isLoading?: boolean;
}

export default function RecentDonationsList({
  donations = [],
  totalDonations = 0,
  role = "super_admin",
  isLoading = false,
}: RecentDonationsListProps) {
  // Format donor initials
  const getInitials = (name?: string) => {
    if (!name) return "D";
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0][0]?.toUpperCase() || "D";
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "Recent";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "Recent";
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (d.toDateString() === today.toDateString()) return "Today";
    if (d.toDateString() === yesterday.toDateString()) return "Yesterday";

    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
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
                bgcolor: alpha("#D97706", 0.1),
                color: "#D97706",
                display: "grid",
                placeItems: "center",
              }}
            >
              <VolunteerActivism fontSize="small" />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, color: "text.primary" }}>
                Recent Contributions
              </Typography>
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                Latest verified donations to the Foundation
              </Typography>
            </Box>
          </Stack>

          {/* Visible View All button */}
          <Button
            component={Link}
            href={`/dashboard/${role}/donation`}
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
              {[1, 2, 3, 4, 5].map((i) => (
                <Stack key={i} direction="row" spacing={2} alignItems="center">
                  <Skeleton variant="circular" width={38} height={38} />
                  <Box sx={{ flex: 1 }}>
                    <Skeleton width="45%" height={16} />
                    <Skeleton width="30%" height={12} />
                  </Box>
                  <Skeleton width={60} height={22} />
                </Stack>
              ))}
            </Stack>
          ) : donations.length === 0 ? (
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
              <VolunteerActivism sx={{ fontSize: 36, color: "text.disabled", mb: 0.8 }} />
              <Typography variant="body2" sx={{ fontWeight: 600, color: "text.secondary" }}>
                No donations recorded yet
              </Typography>
              <Typography variant="caption" sx={{ color: "text.disabled" }}>
                Donations made online will appear here in real-time.
              </Typography>
            </Box>
          ) : (
            <Stack spacing={1.2}>
              {donations.slice(0, 5).map((item, idx) => {
                const amountVal =
                  typeof item.amount === "string" ? parseFloat(item.amount) : item.amount || 0;
                return (
                  <Box
                    key={item._id || idx}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      p: 1.2,
                      borderRadius: 1,
                      bgcolor: "grey.50",
                      transition: "all 0.15s ease",
                      border: "1px solid transparent",
                      "&:hover": {
                        bgcolor: "#FFFFFF",
                        borderColor: alpha("#D97706", 0.3),
                        boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                        transform: "translateX(2px)",
                      },
                    }}
                  >
                    <Stack direction="row" spacing={1.2} alignItems="center" sx={{ minWidth: 0 }}>
                      <Avatar
                        sx={{
                          width: 36,
                          height: 36,
                          bgcolor: alpha("#D97706", 0.15),
                          color: "#B45309",
                          fontSize: "0.82rem",
                          fontWeight: 700,
                          borderRadius: 1,
                        }}
                      >
                        {getInitials(item.name)}
                      </Avatar>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          noWrap
                          sx={{
                            fontWeight: 600,
                            fontSize: "0.85rem",
                            color: "text.primary",
                          }}
                        >
                          {item.name || "Anonymous Donor"}
                        </Typography>
                        <Stack direction="row" spacing={0.8} alignItems="center">
                          <Typography
                            noWrap
                            variant="caption"
                            sx={{ color: "text.secondary", fontSize: "0.72rem" }}
                          >
                            {formatDate(item.createdAt)}
                          </Typography>
                          <Typography variant="caption" sx={{ color: "text.disabled" }}>
                            •
                          </Typography>
                          <Typography
                            noWrap
                            variant="caption"
                            sx={{ color: "text.secondary", fontSize: "0.72rem", maxWidth: 140 }}
                          >
                            {item.email || "Direct Contribution"}
                          </Typography>
                        </Stack>
                      </Box>
                    </Stack>

                    <Chip
                      label={`+৳ ${amountVal.toLocaleString()}`}
                      size="small"
                      sx={{
                        fontWeight: 700,
                        fontSize: "0.78rem",
                        bgcolor: alpha("#10B981", 0.1),
                        color: "#047857",
                        borderRadius: 1,
                        fontVariantNumeric: "tabular-nums",
                        border: "1px solid rgba(16, 185, 129, 0.2)",
                        flexShrink: 0,
                      }}
                    />
                  </Box>
                );
              })}
            </Stack>
          )}
        </Box>

        {/* Footer summary with clearly visible button */}
        {donations.length > 0 && (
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
              Recent 5 donors listed
            </Typography>
            <Button
              component={Link}
              href={`/dashboard/${role}/donation`}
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
              Manage Ledger
            </Button>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
