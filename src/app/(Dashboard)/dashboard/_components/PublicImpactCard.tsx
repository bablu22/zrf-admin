"use client";

import React from "react";
import Link from "next/link";
import {
  Card,
  CardContent,
  Typography,
  Stack,
  Box,
  Grid,
  Button,
  Chip,
  Skeleton,
  alpha,
} from "@mui/material";
import {
  Edit,
  Public,
  EmojiEvents,
  Diversity3,
  VolunteerActivism,
  HistoryEdu,
} from "@mui/icons-material";

interface PublicImpactCardProps {
  overviewData?: any;
  role?: string;
  isLoading?: boolean;
}

export default function PublicImpactCard({
  overviewData,
  role = "super_admin",
  isLoading = false,
}: PublicImpactCardProps) {
  // Grab first record if array or direct object
  const overview = Array.isArray(overviewData?.overviews)
    ? overviewData.overviews[0]
    : Array.isArray(overviewData)
    ? overviewData[0]
    : overviewData;

  const impactItems = [
    {
      title: "Years of Service",
      bengaliTitle: "প্রতিষ্ঠার বছর",
      valEng: overview?.year_count_english || "25+",
      valBng: overview?.year_count_bangla || "২৫+",
      desc: overview?.year_text_english || "Years of dedicated humanitarian service",
      icon: <HistoryEdu sx={{ fontSize: 22 }} />,
      color: "#216740",
      bg: "rgba(33, 103, 64, 0.08)",
    },
    {
      title: "Completed Projects",
      bengaliTitle: "সম্পন্ন প্রকল্প",
      valEng: overview?.complete_project_count_english || "100+",
      valBng: overview?.complete_project_count_bangla || "১০০+",
      desc: overview?.complete_project_text_english || "Community and welfare initiatives",
      icon: <EmojiEvents sx={{ fontSize: 22 }} />,
      color: "#2563EB",
      bg: "rgba(37, 99, 235, 0.08)",
    },
    {
      title: "Humanitarian Support",
      bengaliTitle: "সহায়তাপ্রাপ্ত ও অনুদান",
      valEng: overview?.donation_count_english || "50,000+",
      valBng: overview?.donation_count_bangla || "৫০,০০০+",
      desc: overview?.donation_text_english || "Beneficiaries & community donations",
      icon: <VolunteerActivism sx={{ fontSize: 22 }} />,
      color: "#D97706",
      bg: "rgba(217, 119, 6, 0.08)",
    },
    {
      title: "Active Volunteers",
      bengaliTitle: "সক্রিয় স্বেচ্ছাসেবক",
      valEng: overview?.volunteer_count_english || "5,000+",
      valBng: overview?.volunteer_count_bangla || "৫,০০০+",
      desc: overview?.volunteer_text_english || "Volunteers across Bangladesh",
      icon: <Diversity3 sx={{ fontSize: 22 }} />,
      color: "#7C3AED",
      bg: "rgba(124, 58, 237, 0.08)",
    },
  ];

  return (
    <Card
      sx={{
        borderRadius: 1,
        border: "1px solid",
        borderColor: "divider",
        boxShadow: "0 2px 10px -1px rgba(15, 23, 42, 0.04)",
        bgcolor: "#FFFFFF",
      }}
    >
      <CardContent sx={{ p: { xs: 2.2, sm: 2.8 } }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
          spacing={2}
          mb={2.5}
        >
          <Stack direction="row" spacing={1.2} alignItems="center">
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 1,
                bgcolor: alpha("#216740", 0.1),
                color: "#216740",
                display: "grid",
                placeItems: "center",
              }}
            >
              <Public fontSize="small" />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, color: "text.primary" }}>
                Public Website Impact Counters
              </Typography>
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                These live figures are highlighted on the public homepage for visitors
              </Typography>
            </Box>
          </Stack>

          {/* Clearly visible button */}
          <Button
            component={Link}
            href={`/dashboard/${role}/overview-count`}
            variant="outlined"
            size="small"
            startIcon={<Edit sx={{ fontSize: "16px !important" }} />}
            sx={{
              borderRadius: 1,
              fontWeight: 600,
              fontSize: "0.8rem",
              borderColor: alpha("#216740", 0.35),
              color: "#216740",
              bgcolor: "#FFFFFF",
              px: 1.5,
              py: 0.5,
              "&:hover": {
                borderColor: "#216740",
                bgcolor: alpha("#216740", 0.06),
                color: "#216740",
              },
            }}
          >
            Update Counters
          </Button>
        </Stack>

        <Grid container spacing={2}>
          {impactItems.map((item, idx) => (
            <Grid item xs={12} sm={6} md={3} key={idx}>
              <Box
                sx={{
                  p: 2,
                  borderRadius: 1,
                  bgcolor: "grey.50",
                  border: "1px solid",
                  borderColor: "divider",
                  transition: "all 0.18s ease",
                  "&:hover": {
                    bgcolor: "#FFFFFF",
                    borderColor: alpha(item.color, 0.4),
                    boxShadow: `0 4px 12px ${alpha(item.color, 0.1)}`,
                    transform: "translateY(-2px)",
                  },
                }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.2}>
                  <Box
                    sx={{
                      width: 38,
                      height: 38,
                      borderRadius: 1,
                      bgcolor: item.bg,
                      color: item.color,
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    {item.icon}
                  </Box>
                  <Chip
                    label={item.bengaliTitle}
                    size="small"
                    sx={{
                      fontSize: "0.7rem",
                      fontWeight: 600,
                      bgcolor: "#FFFFFF",
                      border: "1px solid",
                      borderColor: "divider",
                      color: "text.secondary",
                      borderRadius: 1,
                    }}
                  />
                </Stack>

                {isLoading ? (
                  <Skeleton width="50%" height={32} />
                ) : (
                  <Stack direction="row" spacing={0.8} alignItems="baseline">
                    <Typography
                      variant="h4"
                      sx={{
                        fontWeight: 800,
                        color: "text.primary",
                        fontSize: { xs: "1.35rem", sm: "1.55rem" },
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {item.valEng}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        color: "text.secondary",
                        fontWeight: 600,
                        fontSize: "0.82rem",
                      }}
                    >
                      ({item.valBng})
                    </Typography>
                  </Stack>
                )}

                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 700,
                    color: "text.primary",
                    fontSize: "0.85rem",
                    mt: 0.4,
                  }}
                >
                  {item.title}
                </Typography>

                <Typography
                  noWrap
                  variant="caption"
                  sx={{
                    color: "text.secondary",
                    display: "block",
                    mt: 0.2,
                    fontSize: "0.72rem",
                  }}
                >
                  {item.desc}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );
}
