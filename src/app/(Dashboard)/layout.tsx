"use client";
import { styled, Box } from "@mui/material";
import React, { useState, useEffect } from "react";
import Header from "./layout/header/Header";
import Sidebar from "./layout/sidebar/Sidebar";
import { theme } from "@/lib/Theme/Theme";
import { getUserInfo } from "@/services/actions/auth.services";
import { userRole } from "@/types/common";
import { usePathname } from "next/navigation";
import ShellSkeleton from "@/components/Loading/ShellSkeleton";

const MainWrapper = styled("div")(() => ({
  display: "flex",
  minHeight: "100vh",
  width: "100%",
}));

const PageWrapper = styled("div")(() => ({
  display: "flex",
  flexGrow: 1,
  minWidth: 0,
  flexDirection: "column",
  zIndex: 1,
  backgroundColor: theme.palette.background.default,
}));

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen] = useState(true);
  const [isMobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const pathname = usePathname() || "";

  // Default avoids a crash before the token is read on the client.
  const [role, setRole] = useState<userRole>("super_admin");

  useEffect(() => {
    setIsClient(true);
    const userInfo = getUserInfo();
    if (userInfo && userInfo.role) {
      setRole(userInfo.role);
    }
  }, []);

  if (!isClient) {
    return <ShellSkeleton stats={pathname.includes("/registration")} />;
  }

  return (
    <MainWrapper className="mainwrapper">
      <Sidebar
        isSidebarOpen={isSidebarOpen}
        isMobileSidebarOpen={isMobileSidebarOpen}
        onSidebarClose={() => setMobileSidebarOpen(false)}
        role={role}
      />
      <PageWrapper className="page-wrapper">
        <Header role={role} toggleMobileSidebar={() => setMobileSidebarOpen(true)} />
        <Box
          component="main"
          sx={{
            flex: 1,
            width: "100%",
            maxWidth: 1600,
            mx: "auto",
            px: { xs: 1.5, sm: 2.5, lg: 3.5 },
            py: { xs: 2, sm: 3 },
          }}
        >
          {children}
        </Box>
      </PageWrapper>
    </MainWrapper>
  );
}
