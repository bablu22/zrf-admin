"use client";

import React from "react";
import Link from "next/link";
import {
  Box,
  Card,
  Typography,
  Stack,
  Grid,
  ButtonBase,
  Chip,
  Skeleton,
  alpha,
} from "@mui/material";
import {
  AssignmentInd,
  MonetizationOn,
  AccountTree,
  Diversity1,
  ArrowForward,
  TrendingUp,
  AutoStories,
  VolunteerActivism,
  CardMembership,
} from "@mui/icons-material";
import { TRegistrationStats } from "@/redux/api/registrationApi";

interface StatKPIsProps {
  stats?: TRegistrationStats;
  donationsTotal?: number;
  donationsCount?: number;
  projectsCount?: number;
  programsCount?: number;
  committeeCount?: number;
  membershipCount?: number;
  activityCount?: number;
  ebookCount?: number;
  publicYears?: string;
  role?: string;
  isLoading?: boolean;
}

export default function StatKPIs({
  stats,
  donationsTotal = 0,
  donationsCount = 0,
  projectsCount = 0,
  programsCount = 0,
  committeeCount = 0,
  membershipCount = 0,
  activityCount = 0,
  ebookCount = 0,
  publicYears = "25+",
  role = "super_admin",
  isLoading = false,
}: StatKPIsProps) {
  const approvedCount = stats?.byStatus?.find((s) => s.status === "approved")?.count || 0;
  const pendingCount = stats?.byStatus?.find((s) => s.status === "pending")?.count || 0;
  const totalRegistrations = stats?.total ?? 0;

  const heroCards = [
    {
      title: "Total Registrations",
      value: totalRegistrations.toLocaleString(),
      subtitle: `${approvedCount} Approved • ${pendingCount} Pending`,
      badge: "Science Fair 2026",
      icon: <AssignmentInd sx={{ fontSize: 26 }} />,
      color: "#216740",
      lightBg: "rgba(33, 103, 64, 0.08)",
      href: `/dashboard/${role}/registration`,
    },
    {
      title: "Funds Raised / Donations",
      value: `৳ ${donationsTotal.toLocaleString()}`,
      subtitle: `${donationsCount} Verified Contributions`,
      badge: "Community Aid",
      icon: <MonetizationOn sx={{ fontSize: 26 }} />,
      color: "#D97706",
      lightBg: "rgba(217, 119, 6, 0.08)",
      href: `/dashboard/${role}/donation`,
    },
    {
      title: "Projects & Programs",
      value: (projectsCount + programsCount).toLocaleString(),
      subtitle: `${projectsCount} Projects • ${programsCount} Programs`,
      badge: "Active Initiatives",
      icon: <AccountTree sx={{ fontSize: 26 }} />,
      color: "#2563EB",
      lightBg: "rgba(37, 99, 235, 0.08)",
      href: `/dashboard/${role}/project`,
    },
    {
      title: "Committee & Volunteers",
      value: committeeCount > 0 ? committeeCount.toLocaleString() : "100+",
      subtitle: "Dedicated Foundation Leaders",
      badge: "Humanitarian Team",
      icon: <Diversity1 sx={{ fontSize: 26 }} />,
      color: "#7C3AED",
      lightBg: "rgba(124, 58, 237, 0.08)",
      href: `/dashboard/${role}/committee`,
    },
  ];

  const microStats = [
    {
      label: "News & Recent Activities",
      value: activityCount > 0 ? `${activityCount} Articles` : "Active Feed",
      icon: <VolunteerActivism sx={{ fontSize: 18, color: "#10B981" }} />,
      href: `/dashboard/${role}/recent-activity`,
    },
    {
      label: "Verified Memberships",
      value: `${membershipCount} Registered`,
      icon: <CardMembership sx={{ fontSize: 18, color: "#3B82F6" }} />,
      href: `/dashboard/${role}/membership`,
    },
    {
      label: "E-Books & Publications",
      value: `${ebookCount} Publications`,
      icon: <AutoStories sx={{ fontSize: 18, color: "#8B5CF6" }} />,
      href: `/dashboard/${role}/ebook`,
    },
    {
      label: "Foundation Heritage",
      value: `${publicYears} Service`,
      icon: <TrendingUp sx={{ fontSize: 18, color: "#D97706" }} />,
      href: `/dashboard/${role}/overview-count`,
    },
  ];

  return (
    <Box sx={{ mb: 3 }}>
      {/* 4 Primary Hero Cards */}
      <Grid container spacing={2}>
        {heroCards.map((card, idx) => (
          <Grid item xs={12} sm={6} lg={3} key={idx}>
            <Card
              sx={{
                height: "100%",
                borderRadius: 1,
                border: "1px solid",
                borderColor: "divider",
                boxShadow: "0 2px 10px -1px rgba(15, 23, 42, 0.04)",
                transition: "all 0.18s ease-in-out",
                position: "relative",
                overflow: "hidden",
                "&:hover": {
                  transform: "translateY(-3px)",
                  boxShadow: `0 8px 20px -3px ${alpha(card.color, 0.15)}`,
                  borderColor: alpha(card.color, 0.35),
                  "& .arrow-icon": {
                    transform: "translateX(3px)",
                    color: card.color,
                  },
                },
              }}
            >
              <ButtonBase
                component={Link}
                href={card.href}
                sx={{
                  width: "100%",
                  height: "100%",
                  textAlign: "left",
                  alignItems: "stretch",
                  display: "block",
                  p: { xs: 2, sm: 2.4 },
                }}
              >
                {/* Top strip with icon and badge */}
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={1.8}>
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 1,
                      bgcolor: card.lightBg,
                      color: card.color,
                      display: "grid",
                      placeItems: "center",
                      transition: "transform 0.2s ease",
                      boxShadow: `0 3px 8px ${alpha(card.color, 0.1)}`,
                    }}
                  >
                    {card.icon}
                  </Box>
                  <Chip
                    label={card.badge}
                    size="small"
                    sx={{
                      fontSize: "0.72rem",
                      fontWeight: 600,
                      bgcolor: card.lightBg,
                      color: card.color,
                      borderRadius: 1,
                      border: `1px solid ${alpha(card.color, 0.2)}`,
                    }}
                  />
                </Stack>

                {/* Main count number */}
                {isLoading ? (
                  <Skeleton variant="text" width="60%" height={44} sx={{ my: 0.5 }} />
                ) : (
                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 800,
                      fontSize: { xs: "1.65rem", sm: "1.95rem" },
                      lineHeight: 1.15,
                      color: "text.primary",
                      fontVariantNumeric: "tabular-nums",
                      letterSpacing: "-0.02em",
                      mb: 0.6,
                    }}
                  >
                    {card.value}
                  </Typography>
                )}

                {/* Title */}
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 600,
                    color: "text.secondary",
                    fontSize: "0.85rem",
                    mb: 1.2,
                  }}
                >
                  {card.title}
                </Typography>

                {/* Bottom detail row */}
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  pt={1.2}
                  sx={{
                    borderTop: "1px dashed",
                    borderColor: "divider",
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{
                      color: "text.secondary",
                      fontWeight: 500,
                      fontSize: "0.75rem",
                    }}
                  >
                    {card.subtitle}
                  </Typography>
                  <ArrowForward
                    className="arrow-icon"
                    sx={{
                      fontSize: 16,
                      color: "text.disabled",
                      transition: "all 0.15s ease-in-out",
                    }}
                  />
                </Stack>
              </ButtonBase>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* 4 Secondary Micro Stat Tiles */}
      <Grid container spacing={1.5} sx={{ mt: 0.5 }}>
        {microStats.map((item, idx) => (
          <Grid item xs={12} sm={6} md={3} key={idx}>
            <ButtonBase
              component={Link}
              href={item.href}
              sx={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-start",
                gap: 1.2,
                p: 1.4,
                borderRadius: 1,
                bgcolor: "background.paper",
                border: "1px solid",
                borderColor: "divider",
                textAlign: "left",
                boxShadow: "0 1px 4px rgba(15, 23, 42, 0.03)",
                transition: "all 0.15s ease",
                "&:hover": {
                  borderColor: "primary.main",
                  bgcolor: alpha("#216740", 0.02),
                  transform: "translateY(-1px)",
                  boxShadow: "0 4px 12px -2px rgba(15, 23, 42, 0.06)",
                },
              }}
            >
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: 1,
                  bgcolor: "grey.100",
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                }}
              >
                {item.icon}
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  sx={{
                    fontSize: "0.88rem",
                    fontWeight: 700,
                    color: "text.primary",
                    lineHeight: 1.2,
                  }}
                >
                  {isLoading ? <Skeleton width={60} /> : item.value}
                </Typography>
                <Typography
                  noWrap
                  sx={{
                    fontSize: "0.72rem",
                    color: "text.secondary",
                    fontWeight: 500,
                    mt: 0.1,
                  }}
                >
                  {item.label}
                </Typography>
              </Box>
            </ButtonBase>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
