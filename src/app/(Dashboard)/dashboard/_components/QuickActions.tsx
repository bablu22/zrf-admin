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
  ButtonBase,
  alpha,
} from "@mui/material";
import {
  AssignmentInd,
  VolunteerActivism,
  AccountTree,
  Campaign,
  Diversity1,
  Collections,
  FlashOn,
  ArrowForward,
} from "@mui/icons-material";

interface QuickActionsProps {
  role?: string;
}

export default function QuickActions({ role = "super_admin" }: QuickActionsProps) {
  const actions = [
    {
      title: "Science Fair Registrations",
      subtitle: "Filter, approve, & export applicants",
      icon: <AssignmentInd sx={{ fontSize: 22 }} />,
      color: "#216740",
      href: `/dashboard/${role}/registration`,
    },
    {
      title: "Donations & Contributions",
      subtitle: "Verify transactions & view donors",
      icon: <VolunteerActivism sx={{ fontSize: 22 }} />,
      color: "#D97706",
      href: `/dashboard/${role}/donation`,
    },
    {
      title: "Projects & Initiatives",
      subtitle: "Add and update community projects",
      icon: <AccountTree sx={{ fontSize: 22 }} />,
      color: "#2563EB",
      href: `/dashboard/${role}/project`,
    },
    {
      title: "Publish News & Activity",
      subtitle: "Create announcements & press reports",
      icon: <Campaign sx={{ fontSize: 22 }} />,
      color: "#10B981",
      href: `/dashboard/${role}/recent-activity`,
    },
    {
      title: "Committee & Volunteers",
      subtitle: "Directory of members and leaders",
      icon: <Diversity1 sx={{ fontSize: 22 }} />,
      color: "#7C3AED",
      href: `/dashboard/${role}/committee`,
    },
    {
      title: "Photo & Media Gallery",
      subtitle: "Upload and organize gallery albums",
      icon: <Collections sx={{ fontSize: 22 }} />,
      color: "#EC4899",
      href: `/dashboard/${role}/photo-gallery`,
    },
  ];

  return (
    <Card
      sx={{
        borderRadius: 1,
        border: "1px solid",
        borderColor: "divider",
        boxShadow: "0 2px 10px -1px rgba(15, 23, 42, 0.04)",
      }}
    >
      <CardContent sx={{ p: { xs: 2.2, sm: 2.8 } }}>
        <Stack direction="row" spacing={1.2} alignItems="center" mb={2}>
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: 1,
              bgcolor: alpha("#216740", 0.1),
              color: "#216740",
              display: "grid",
              placeItems: "center",
            }}
          >
            <FlashOn fontSize="small" />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, color: "text.primary" }}>
              Administrative Launchpad
            </Typography>
            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              Quick one-click access to core foundation management sections
            </Typography>
          </Box>
        </Stack>

        <Grid container spacing={1.8}>
          {actions.map((act, idx) => (
            <Grid item xs={12} sm={6} md={4} key={idx}>
              <ButtonBase
                component={Link}
                href={act.href}
                sx={{
                  width: "100%",
                  textAlign: "left",
                  alignItems: "stretch",
                  display: "flex",
                  p: 1.8,
                  borderRadius: 1,
                  bgcolor: "grey.50",
                  border: "1px solid",
                  borderColor: "divider",
                  transition: "all 0.15s ease",
                  gap: 1.5,
                  "&:hover": {
                    bgcolor: "#FFFFFF",
                    borderColor: alpha(act.color, 0.4),
                    boxShadow: `0 4px 12px ${alpha(act.color, 0.1)}`,
                    transform: "translateY(-1px)",
                    "& .action-arrow": {
                      transform: "translateX(3px)",
                      color: act.color,
                    },
                  },
                }}
              >
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: 1,
                    bgcolor: alpha(act.color, 0.1),
                    color: act.color,
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                  }}
                >
                  {act.icon}
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    noWrap
                    sx={{
                      fontWeight: 700,
                      fontSize: "0.85rem",
                      color: "text.primary",
                      mb: 0.2,
                    }}
                  >
                    {act.title}
                  </Typography>
                  <Typography
                    noWrap
                    variant="caption"
                    sx={{
                      color: "text.secondary",
                      display: "block",
                      fontSize: "0.72rem",
                    }}
                  >
                    {act.subtitle}
                  </Typography>
                </Box>
                <ArrowForward
                  className="action-arrow"
                  sx={{
                    fontSize: 15,
                    color: "text.disabled",
                    alignSelf: "center",
                    transition: "transform 0.15s ease",
                  }}
                />
              </ButtonBase>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );
}
