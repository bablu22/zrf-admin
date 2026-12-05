import React from "react";
import { useMediaQuery, Box, Drawer, Typography, Button } from "@mui/material";
import { OpenInNew } from "@mui/icons-material";
import SideBarItems from "./SidebarItems";
import drawerItems from "./MenuItems";
import logo from "../../../../../src/assets/images/transparent.png";
import Image from "next/image";
import Link from "next/link";
import { userRole } from "@/types/common";
import { brandColors } from "@/lib/Theme/Theme";

export const SIDEBAR_WIDTH = 264;

interface MSidebarProps {
  isMobileSidebarOpen: boolean;
  onSidebarClose: () => void;
  isSidebarOpen: boolean;
  role: userRole;
}

const SidebarContent = ({
  role,
  onNavigate,
}: {
  role: userRole;
  onNavigate?: () => void;
}) => (
  <Box
    sx={{
      height: "100%",
      display: "flex",
      flexDirection: "column",
      background: `linear-gradient(180deg, ${brandColors.green} 0%, ${brandColors.greenDark} 100%)`,
      color: "#fff",
    }}
  >
    <Box
      component={Link}
      href="/dashboard"
      onClick={onNavigate}
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        px: 2.5,
        py: 2,
        borderBottom: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <Box
        sx={{
          width: 44,
          height: 44,
          borderRadius: "12px",
          bgcolor: "rgba(255,255,255,0.95)",
          display: "grid",
          placeItems: "center",
          flexShrink: 0,
        }}
      >
        <Image src={logo} alt="ZRF logo" width={34} height={34} />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{ color: "#fff", fontWeight: 700, fontSize: "0.95rem", lineHeight: 1.2 }}
          noWrap
        >
          ZRF Foundation
        </Typography>
        <Typography
          sx={{ color: "rgba(255,255,255,0.6)", fontSize: "0.72rem", mt: 0.25 }}
          noWrap
        >
          Admin Console
        </Typography>
      </Box>
    </Box>

    <Typography
      sx={{
        px: 3,
        pt: 2.5,
        pb: 1,
        fontSize: "0.68rem",
        fontWeight: 700,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        color: "rgba(255,255,255,0.45)",
      }}
    >
      Menu
    </Typography>

    <Box
      component="nav"
      sx={{
        flex: 1,
        overflowY: "auto",
        px: 1.5,
        pb: 2,
        "&::-webkit-scrollbar": { width: 6 },
        "&::-webkit-scrollbar-thumb": {
          backgroundColor: "rgba(255,255,255,0.15)",
          borderRadius: 6,
        },
      }}
    >
      {drawerItems(role).map((item, index) => (
        <SideBarItems key={index} item={item} index={index} onNavigate={onNavigate} />
      ))}
    </Box>

    <Box sx={{ p: 2, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
      <Button
        component="a"
        href="https://ziaurrahmanfoundation.org/"
        target="_blank"
        rel="noopener noreferrer"
        fullWidth
        endIcon={<OpenInNew sx={{ fontSize: 16 }} />}
        sx={{
          bgcolor: brandColors.gold,
          color: "#1F2937",
          fontWeight: 700,
          "&:hover": { bgcolor: "#CDB40B" },
        }}
      >
        Visit Website
      </Button>
    </Box>
  </Box>
);

const MSidebar = ({
  isMobileSidebarOpen,
  onSidebarClose,
  isSidebarOpen,
  role,
}: MSidebarProps) => {
  const lgUp = useMediaQuery((theme: any) => theme.breakpoints.up("lg"));

  if (lgUp) {
    return (
      <Box sx={{ width: SIDEBAR_WIDTH, flexShrink: 0 }}>
        <Drawer
          anchor="left"
          open={isSidebarOpen}
          variant="permanent"
          PaperProps={{
            sx: {
              width: SIDEBAR_WIDTH,
              border: "none",
              boxShadow: "none",
              borderRadius: 0,
            },
          }}
        >
          <SidebarContent role={role} />
        </Drawer>
      </Box>
    );
  }

  return (
    <Drawer
      anchor="left"
      open={isMobileSidebarOpen}
      onClose={onSidebarClose}
      variant="temporary"
      ModalProps={{ keepMounted: true }}
      PaperProps={{
        sx: {
          width: SIDEBAR_WIDTH,
          maxWidth: "85vw",
          border: "none",
          borderRadius: 0,
        },
      }}
    >
      <SidebarContent role={role} onNavigate={onSidebarClose} />
    </Drawer>
  );
};

export default MSidebar;
