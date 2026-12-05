"use client";

import React, { useMemo } from "react";
import dynamic from "next/dynamic";
import { Box, Card, CardContent, Typography, Stack, Grid, Chip, Skeleton, useTheme, alpha } from "@mui/material";
import { TRegistrationStats } from "@/redux/api/registrationApi";
import { divisions } from "@/constant";
import { PieChart, BarChartOutlined, CheckCircle, Pending, EmojiEvents, Flag, Cancel } from "@mui/icons-material";
import type { ApexOptions } from "apexcharts";

// Dynamically import ApexCharts to avoid SSR issues
const Chart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
  loading: () => (
    <Box sx={{ height: 300, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Skeleton variant="rectangular" width="100%" height={260} sx={{ borderRadius: 1.5 }} />
    </Box>
  ),
});

interface DashboardChartsProps {
  stats?: TRegistrationStats;
  isLoading?: boolean;
}

export default function DashboardCharts({ stats, isLoading }: DashboardChartsProps) {
  const theme = useTheme();

  // Status chart series & options
  const { statusSeries, statusLabels, statusColors, totalStatusCount } = useMemo(() => {
    if (!stats?.byStatus || stats.byStatus.length === 0) {
      return {
        statusSeries: [0, 0, 0, 0, 0],
        statusLabels: ["Pending", "Approved", "Divisional Selected", "Final Selected", "Rejected"],
        statusColors: ["#F59E0B", "#10B981", "#3B82F6", "#8B5CF6", "#EF4444"],
        totalStatusCount: 0,
      };
    }

    const order = ["pending", "approved", "divisional_selected", "final_selected", "rejected"];
    const colorMap: Record<string, string> = {
      pending: "#F59E0B",
      approved: "#10B981",
      divisional_selected: "#3B82F6",
      final_selected: "#8B5CF6",
      rejected: "#EF4444",
    };

    const ordered = order.map((statusKey) => {
      const match = stats.byStatus.find((s) => s.status === statusKey);
      return {
        status: statusKey,
        label: match?.label || statusKey.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
        count: match?.count || 0,
        color: colorMap[statusKey] || "#64748B",
      };
    });

    const series = ordered.map((item) => item.count);
    const labels = ordered.map((item) => item.label);
    const colors = ordered.map((item) => item.color);
    const total = series.reduce((a, b) => a + b, 0);

    return {
      statusSeries: total === 0 ? [1] : series,
      statusLabels: total === 0 ? ["No Registrations Yet"] : labels,
      statusColors: total === 0 ? ["#CBD5E1"] : colors,
      totalStatusCount: total,
    };
  }, [stats]);

  const donutOptions: ApexOptions = useMemo(
    () => ({
      chart: {
        type: "donut",
        fontFamily: theme.typography.fontFamily || "inherit",
        toolbar: { show: false },
        animations: {
          enabled: true,
          easing: "easeinout",
          speed: 800,
        },
      },
      labels: statusLabels,
      colors: statusColors,
      dataLabels: {
        enabled: totalStatusCount > 0,
        formatter: (val: number) => `${Math.round(val)}%`,
        style: {
          fontSize: "12px",
          fontWeight: 600,
        },
        dropShadow: { enabled: false },
      },
      stroke: {
        width: 2,
        colors: ["#ffffff"],
      },
      legend: {
        position: "bottom",
        horizontalAlign: "center",
        fontSize: "13px",
        markers: {
          radius: 6,
        },
        itemMargin: {
          horizontal: 8,
          vertical: 4,
        },
      },
      tooltip: {
        theme: "light",
        y: {
          formatter: (val: number) => `${val} applicant${val === 1 ? "" : "s"}`,
        },
      },
      plotOptions: {
        pie: {
          donut: {
            size: "68%",
            labels: {
              show: true,
              name: {
                show: true,
                fontSize: "14px",
                fontWeight: 600,
                color: "#64748B",
              },
              value: {
                show: true,
                fontSize: "24px",
                fontWeight: 700,
                color: "#0F172A",
                formatter: () => `${totalStatusCount}`,
              },
              total: {
                show: true,
                showAlways: true,
                label: "Total Applicants",
                fontSize: "13px",
                fontWeight: 600,
                color: "#64748B",
                formatter: () => `${totalStatusCount}`,
              },
            },
          },
        },
      },
    }),
    [statusLabels, statusColors, totalStatusCount, theme.typography.fontFamily]
  );

  // Divisional bar chart series & options
  const { divisionSeries, divisionCategories } = useMemo(() => {
    const categories = divisions as readonly string[];
    const countMap: Record<string, number> = {};

    categories.forEach((d) => {
      countMap[d] = 0;
    });

    if (stats?.byDivision) {
      stats.byDivision.forEach((d) => {
        if (d.division in countMap) {
          countMap[d.division] = d.count;
        }
      });
    }

    const data = categories.map((cat) => countMap[cat] || 0);

    return {
      divisionCategories: [...categories],
      divisionSeries: [
        {
          name: "Applicants",
          data,
        },
      ],
    };
  }, [stats]);

  const barOptions: ApexOptions = useMemo(
    () => ({
      chart: {
        type: "bar",
        fontFamily: theme.typography.fontFamily || "inherit",
        toolbar: { show: false },
        animations: {
          enabled: true,
          easing: "easeinout",
          speed: 800,
        },
      },
      plotOptions: {
        bar: {
          borderRadius: 4,
          columnWidth: "48%",
          distributed: true,
          dataLabels: {
            position: "top",
          },
        },
      },
      colors: [
        "#216740",
        "#10B981",
        "#0D9488",
        "#0EA5E9",
        "#2563EB",
        "#6366F1",
        "#8B5CF6",
        "#D97706",
        "#E11D48",
      ],
      dataLabels: {
        enabled: true,
        formatter: (val: number) => (val > 0 ? `${val}` : ""),
        offsetY: -20,
        style: {
          fontSize: "11px",
          fontWeight: 700,
          colors: ["#0F172A"],
        },
      },
      legend: { show: false },
      xaxis: {
        categories: divisionCategories,
        labels: {
          rotate: -35,
          rotateAlways: false,
          style: {
            fontSize: "12px",
            fontWeight: 500,
            colors: "#64748B",
          },
        },
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
      yaxis: {
        labels: {
          style: {
            fontSize: "12px",
            colors: "#64748B",
          },
          formatter: (val: number) => Math.round(val).toString(),
        },
      },
      grid: {
        borderColor: "#F1F5F9",
        strokeDashArray: 4,
        yaxis: { lines: { show: true } },
        xaxis: { lines: { show: false } },
      },
      tooltip: {
        theme: "light",
        y: {
          formatter: (val: number) => `${val} registration${val === 1 ? "" : "s"}`,
        },
      },
    }),
    [divisionCategories, theme.typography.fontFamily]
  );

  return (
    <Grid container spacing={2.5}>
      {/* Registration Status Breakdown Chart */}
      <Grid item xs={12} lg={5}>
        <Card
          sx={{
            height: "100%",
            borderRadius: 1,
            border: "1px solid",
            borderColor: "divider",
            boxShadow: "0 2px 10px -1px rgba(15, 23, 42, 0.04)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <CardContent sx={{ p: { xs: 2.2, sm: 2.8 }, flex: 1 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
              <Box>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Box
                    sx={{
                      width: 32,
                      height: 32,
                      borderRadius: 1,
                      bgcolor: alpha("#216740", 0.1),
                      color: "#216740",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <PieChart fontSize="small" />
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: "text.primary" }}>
                    Registration Status
                  </Typography>
                </Stack>
                <Typography variant="caption" sx={{ color: "text.secondary", mt: 0.4, display: "block" }}>
                  Applicant screening & evaluation stages
                </Typography>
              </Box>
              <Chip
                label={`${totalStatusCount} Total`}
                size="small"
                sx={{
                  fontWeight: 600,
                  bgcolor: alpha("#216740", 0.08),
                  color: "#216740",
                  borderRadius: 1,
                }}
              />
            </Stack>

            {isLoading ? (
              <Box sx={{ height: 280, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Skeleton variant="circular" width={200} height={200} />
              </Box>
            ) : (
              <Box sx={{ my: "auto", py: 1 }}>
                <Chart options={donutOptions} series={statusSeries} type="donut" height={280} />
              </Box>
            )}

            {/* Status pills legend */}
            <Stack direction="row" flexWrap="wrap" gap={1} mt={1.5} pt={1.5} sx={{ borderTop: "1px solid", borderColor: "divider" }}>
              <Chip
                size="small"
                icon={<Pending sx={{ fontSize: "14px !important" }} />}
                label={`Pending: ${stats?.byStatus?.find((s) => s.status === "pending")?.count || 0}`}
                sx={{ bgcolor: alpha("#F59E0B", 0.1), color: "#B45309", fontWeight: 600, fontSize: "0.75rem", borderRadius: 1 }}
              />
              <Chip
                size="small"
                icon={<CheckCircle sx={{ fontSize: "14px !important" }} />}
                label={`Approved: ${stats?.byStatus?.find((s) => s.status === "approved")?.count || 0}`}
                sx={{ bgcolor: alpha("#10B981", 0.1), color: "#047857", fontWeight: 600, fontSize: "0.75rem", borderRadius: 1 }}
              />
              <Chip
                size="small"
                icon={<Flag sx={{ fontSize: "14px !important" }} />}
                label={`Div. Selected: ${stats?.byStatus?.find((s) => s.status === "divisional_selected")?.count || 0}`}
                sx={{ bgcolor: alpha("#3B82F6", 0.1), color: "#1D4ED8", fontWeight: 600, fontSize: "0.75rem", borderRadius: 1 }}
              />
              <Chip
                size="small"
                icon={<EmojiEvents sx={{ fontSize: "14px !important" }} />}
                label={`Finalists: ${stats?.byStatus?.find((s) => s.status === "final_selected")?.count || 0}`}
                sx={{ bgcolor: alpha("#8B5CF6", 0.1), color: "#6D28D9", fontWeight: 600, fontSize: "0.75rem", borderRadius: 1 }}
              />
              <Chip
                size="small"
                icon={<Cancel sx={{ fontSize: "14px !important" }} />}
                label={`Rejected: ${stats?.byStatus?.find((s) => s.status === "rejected")?.count || 0}`}
                sx={{ bgcolor: alpha("#EF4444", 0.1), color: "#B91C1C", fontWeight: 600, fontSize: "0.75rem", borderRadius: 1 }}
              />
            </Stack>
          </CardContent>
        </Card>
      </Grid>

      {/* Divisional Distribution Chart */}
      <Grid item xs={12} lg={7}>
        <Card
          sx={{
            height: "100%",
            borderRadius: 1,
            border: "1px solid",
            borderColor: "divider",
            boxShadow: "0 2px 10px -1px rgba(15, 23, 42, 0.04)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <CardContent sx={{ p: { xs: 2.2, sm: 2.8 }, flex: 1 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
              <Box>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Box
                    sx={{
                      width: 32,
                      height: 32,
                      borderRadius: 1,
                      bgcolor: alpha("#0EA5E9", 0.1),
                      color: "#0EA5E9",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <BarChartOutlined fontSize="small" />
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: "text.primary" }}>
                    Registrations by Division
                  </Typography>
                </Stack>
                <Typography variant="caption" sx={{ color: "text.secondary", mt: 0.4, display: "block" }}>
                  Geographical participation across {divisions.length} divisions in Bangladesh
                </Typography>
              </Box>
              <Chip
                label={`All ${divisions.length} Divisions`}
                size="small"
                sx={{
                  fontWeight: 600,
                  bgcolor: alpha("#0EA5E9", 0.08),
                  color: "#0284C7",
                  borderRadius: 1,
                }}
              />
            </Stack>

            {isLoading ? (
              <Box sx={{ height: 310, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Skeleton variant="rectangular" width="100%" height={270} sx={{ borderRadius: 1 }} />
              </Box>
            ) : (
              <Box sx={{ pt: 1 }}>
                <Chart options={barOptions} series={divisionSeries} type="bar" height={310} />
              </Box>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}
