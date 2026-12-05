"use client";

import React, { useState, useEffect, useMemo } from "react";
import PageContainer from "@/app/(Dashboard)/components/container/PageContainer";
import { Box, Grid, Stack } from "@mui/material";
import { getUserInfo } from "@/services/actions/auth.services";
import { userRole } from "@/types/common";

// Redux API queries
import { useGetRegistrationStatsQuery } from "@/redux/api/registrationApi";
import { useGetAllDonationQuery } from "@/redux/api/donationApi";
import { useGetAllProjectQuery } from "@/redux/api/projectApi";
import { useGetAllProgrammQuery } from "@/redux/api/programmApi";
import { useGetAllActivityQuery } from "@/redux/api/activityApi";
import { useGetAllMembershipQuery } from "@/redux/api/membershipApi";
import { useGetAllCommitteeQuery } from "@/redux/api/committeeApi";
import { useGetAllOverviewCountQuery } from "@/redux/api/overviewCountApi";
import { useGetAllEbookQuery } from "@/redux/api/ebookApi";

// Dashboard sub-components
import DashboardHeader from "./_components/DashboardHeader";
import StatKPIs from "./_components/StatKPIs";
import DashboardCharts from "./_components/DashboardCharts";
import RecentDonationsList from "./_components/RecentDonationsList";
import RecentActivitiesList from "./_components/RecentActivitiesList";
import PublicImpactCard from "./_components/PublicImpactCard";
import QuickActions from "./_components/QuickActions";

const Dashboard = () => {
  const [userName, setUserName] = useState<string>("Super Admin");
  const [role, setRole] = useState<userRole>("super_admin");

  useEffect(() => {
    const userInfo = getUserInfo();
    if (userInfo) {
      if (userInfo.role) setRole(userInfo.role);
      if (userInfo.name) setUserName(userInfo.name);
      else if (userInfo.email) {
        const extracted = userInfo.email.split("@")[0];
        setUserName(extracted.charAt(0).toUpperCase() + extracted.slice(1));
      }
    }
  }, []);

  // Fetch real-time statistics across all foundation modules
  const { data: registrationStats, isLoading: loadingRegistrations } = useGetRegistrationStatsQuery();
  const { data: donationData, isLoading: loadingDonations } = useGetAllDonationQuery({ page: 1, limit: 50 });
  const { data: projectData, isLoading: loadingProjects } = useGetAllProjectQuery({ page: 1, limit: 10 });
  const { data: programmData } = useGetAllProgrammQuery({ page: 1, limit: 10 });
  const { data: activityData, isLoading: loadingActivities } = useGetAllActivityQuery({ page: 1, limit: 6 });
  const { data: membershipData } = useGetAllMembershipQuery({ page: 1, limit: 1 });
  const { data: committeeData } = useGetAllCommitteeQuery({ limit: 1 });
  const { data: overviewCountData, isLoading: loadingOverview } = useGetAllOverviewCountQuery({ page: 1, limit: 1 });
  const { data: ebookData } = useGetAllEbookQuery({ page: 1, limit: 1 });

  // Computed totals & aggregations
  const donationsList = useMemo(() => donationData?.data?.donations || [], [donationData]);
  const donationsCount = donationData?.data?.meta?.total ?? donationsList.length;

  const totalDonationAmount = useMemo(() => {
    if (!donationsList || donationsList.length === 0) return 0;
    return donationsList.reduce((acc: number, curr: any) => {
      const val = typeof curr.amount === "string" ? parseFloat(curr.amount) : curr.amount;
      return acc + (isNaN(val) ? 0 : val);
    }, 0);
  }, [donationsList]);

  const projectsCount = projectData?.data?.meta?.total ?? (projectData?.data?.projects?.length || 0);
  const programsCount = programmData?.data?.meta?.total ?? (programmData?.data?.programms?.length || 0);
  const activityCount = activityData?.data?.meta?.total ?? (activityData?.data?.activities?.length || 0);
  const membershipCount = membershipData?.data?.meta?.total ?? (membershipData?.data?.memberships?.length || 0);
  const committeeCount = committeeData?.data?.meta?.total ?? (committeeData?.data?.committees?.length || 0);
  const ebookCount = ebookData?.data?.meta?.total ?? (ebookData?.data?.ebooks?.length || 0);

  const publicOverview = useMemo(() => {
    const list = overviewCountData?.data?.overviews || overviewCountData?.data || [];
    return Array.isArray(list) ? list[0] : list;
  }, [overviewCountData]);

  const activitiesList = useMemo(() => activityData?.data?.activities || [], [activityData]);

  const isAnyLoading = loadingRegistrations && loadingDonations;

  return (
    <PageContainer title="ZRF Admin Dashboard" description="Ziaur Rahman Foundation Executive Dashboard">
      <Box sx={{ pb: 5 }}>
        {/* Welcome & Overview Header */}
        <DashboardHeader userName={userName} role={role} />

        {/* Primary KPI Metric Cards & Micro Stats Strip */}
        <StatKPIs
          stats={registrationStats}
          donationsTotal={totalDonationAmount}
          donationsCount={donationsCount}
          projectsCount={projectsCount}
          programsCount={programsCount}
          committeeCount={committeeCount}
          membershipCount={membershipCount}
          activityCount={activityCount}
          ebookCount={ebookCount}
          publicYears={publicOverview?.year_count_english || "25+"}
          role={role}
          isLoading={isAnyLoading}
        />

        {/* Interactive Charts Section: Status Pipeline Donut + Divisional Bar */}
        <Box sx={{ mb: 2.8 }}>
          <DashboardCharts stats={registrationStats} isLoading={loadingRegistrations} />
        </Box>

        {/* Recent Activity & Transactions: Live Donations + Latest News */}
        <Grid container spacing={2.5} sx={{ mb: 2.8 }}>
          <Grid item xs={12} lg={6}>
            <RecentDonationsList
              donations={donationsList}
              totalDonations={donationsCount}
              role={role}
              isLoading={loadingDonations}
            />
          </Grid>
          <Grid item xs={12} lg={6}>
            <RecentActivitiesList
              activities={activitiesList}
              role={role}
              isLoading={loadingActivities}
            />
          </Grid>
        </Grid>

        {/* Public Website Impact Preview Section */}
        <Box sx={{ mb: 2.8 }}>
          <PublicImpactCard overviewData={publicOverview} role={role} isLoading={loadingOverview} />
        </Box>

        {/* Operational Quick Actions Launchpad */}
        <QuickActions role={role} />
      </Box>
    </PageContainer>
  );
};

export default Dashboard;
