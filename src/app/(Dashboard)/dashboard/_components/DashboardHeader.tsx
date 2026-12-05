"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Box,
  Typography,
  Stack,
  Button,
  Chip,
} from "@mui/material";
import {
  CalendarToday,
  OpenInNew,
  VolunteerActivism,
  AssignmentInd,
} from "@mui/icons-material";
import logo from "../../../../../src/assets/images/1.png";

interface DashboardHeaderProps {
  userName?: string;
  role?: string;
}

export default function DashboardHeader({ userName, role = "super_admin" }: DashboardHeaderProps) {
  // Formatted date string
  const currentDate = useMemo(() => {
    return new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }, []);

  return (
    <Box
      sx={{
        position: "relative",
        borderRadius: 1,
        overflow: "hidden",
        p: { xs: 2.5, sm: 3 },
        background: "linear-gradient(135deg, #174A2E 0%, #216740 60%, #1e5a37 100%)",
        color: "#FFFFFF",
        boxShadow: "0 8px 24px -4px rgba(23, 74, 46, 0.25)",
        border: "1px solid rgba(255, 255, 255, 0.12)",
        mb: 3,
      }}
    >
      {/* Decorative background circles */}
      <Box
        sx={{
          position: "absolute",
          top: -60,
          right: -60,
          width: 240,
          height: 240,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(227, 200, 13, 0.18) 0%, rgba(227, 200, 13, 0) 70%)",
          pointerEvents: "none",
        }}
      />
      <Box
        sx={{
          position: "absolute",
          bottom: -40,
          right: 180,
          width: 180,
          height: 180,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0) 70%)",
          pointerEvents: "none",
        }}
      />

      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", md: "center" }}
        spacing={2.5}
        sx={{ position: "relative", zIndex: 1 }}
      >
        {/* Left: Branding & Greeting */}
        <Stack direction="row" spacing={{ xs: 1.8, sm: 2.2 }} alignItems="center">
          <Box
            sx={{
              width: { xs: 52, sm: 64 },
              height: { xs: 52, sm: 64 },
              borderRadius: 1,
              p: 0.8,
              bgcolor: "rgba(255, 255, 255, 0.95)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 6px 16px rgba(0, 0, 0, 0.12)",
              flexShrink: 0,
            }}
          >
            <Image
              src={logo}
              alt="ZRF Logo"
              width={50}
              height={50}
              style={{ objectFit: "contain", borderRadius: 4 }}
              priority
            />
          </Box>

          <Box>
            <Stack direction="row" alignItems="center" spacing={1.2} flexWrap="wrap" mb={0.4}>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  fontSize: { xs: "1.35rem", sm: "1.75rem", md: "1.95rem" },
                  letterSpacing: "-0.02em",
                  color: "#FFFFFF",
                }}
              >
                Welcome back, {userName || "Super Admin"}! 👋
              </Typography>
              <Chip
                icon={
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      bgcolor: "#10B981",
                      boxShadow: "0 0 0 2px rgba(16, 185, 129, 0.4)",
                      animation: "pulse 2s infinite",
                      "@keyframes pulse": {
                        "0%": { boxShadow: "0 0 0 0 rgba(16, 185, 129, 0.7)" },
                        "70%": { boxShadow: "0 0 0 6px rgba(16, 185, 129, 0)" },
                        "100%": { boxShadow: "0 0 0 0 rgba(16, 185, 129, 0)" },
                      },
                    }}
                  />
                }
                label="System Live"
                size="small"
                sx={{
                  bgcolor: "rgba(255, 255, 255, 0.16)",
                  backdropFilter: "blur(6px)",
                  color: "#FFFFFF",
                  fontWeight: 600,
                  fontSize: "0.75rem",
                  border: "1px solid rgba(255, 255, 255, 0.25)",
                  pl: 0.5,
                  borderRadius: 1,
                }}
              />
            </Stack>

            <Typography
              variant="body2"
              sx={{
                color: "rgba(255, 255, 255, 0.88)",
                fontSize: { xs: "0.825rem", sm: "0.9rem" },
                fontWeight: 400,
                maxWidth: 620,
              }}
            >
              Ziaur Rahman Foundation • Executive Portal for Real-time Insights, Registrations & Impact Monitoring.
            </Typography>

            {/* Date pill */}
            <Stack direction="row" spacing={0.8} alignItems="center" mt={1}>
              <CalendarToday sx={{ fontSize: 14, color: "#E3C80D" }} />
              <Typography
                variant="caption"
                sx={{
                  color: "rgba(255, 255, 255, 0.9)",
                  fontWeight: 500,
                  letterSpacing: "0.02em",
                  fontSize: "0.78rem",
                }}
              >
                {currentDate}
              </Typography>
            </Stack>
          </Box>
        </Stack>

        {/* Right: Quick action buttons - high contrast & crystal clear visibility */}
        <Stack direction="row" spacing={1.2} flexWrap="wrap">
          <Button
            component={Link}
            href={`/dashboard/${role}/registration`}
            variant="contained"
            startIcon={<AssignmentInd />}
            sx={{
              bgcolor: "#E3C80D",
              color: "#0F172A",
              fontWeight: 700,
              fontSize: "0.85rem",
              borderRadius: 1,
              px: 2,
              py: 0.9,
              boxShadow: "0 4px 12px rgba(227, 200, 13, 0.3)",
              "&:hover": {
                bgcolor: "#D4B908",
                color: "#0F172A",
                transform: "translateY(-1px)",
              },
              transition: "all 0.15s ease-in-out",
            }}
          >
            Registrations
          </Button>

          <Button
            component={Link}
            href={`/dashboard/${role}/donation`}
            variant="contained"
            startIcon={<VolunteerActivism />}
            sx={{
              bgcolor: "rgba(255, 255, 255, 0.16)",
              color: "#FFFFFF",
              border: "1px solid rgba(255, 255, 255, 0.35)",
              backdropFilter: "blur(6px)",
              fontWeight: 600,
              fontSize: "0.85rem",
              borderRadius: 1,
              px: 1.8,
              py: 0.9,
              "&:hover": {
                bgcolor: "rgba(255, 255, 255, 0.28)",
                color: "#FFFFFF",
                borderColor: "rgba(255, 255, 255, 0.6)",
                transform: "translateY(-1px)",
              },
              transition: "all 0.15s ease-in-out",
            }}
          >
            Donations
          </Button>

          <Button
            component="a"
            href="https://zrf.info"
            target="_blank"
            rel="noopener noreferrer"
            variant="contained"
            startIcon={<OpenInNew />}
            sx={{
              bgcolor: "rgba(255, 255, 255, 0.16)",
              color: "#FFFFFF",
              border: "1px solid rgba(255, 255, 255, 0.35)",
              backdropFilter: "blur(6px)",
              fontWeight: 600,
              fontSize: "0.85rem",
              borderRadius: 1,
              px: 1.8,
              py: 0.9,
              display: { xs: "none", sm: "inline-flex" },
              "&:hover": {
                bgcolor: "rgba(255, 255, 255, 0.28)",
                color: "#FFFFFF",
                borderColor: "rgba(255, 255, 255, 0.6)",
                transform: "translateY(-1px)",
              },
              transition: "all 0.15s ease-in-out",
            }}
          >
            Live Site
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}
