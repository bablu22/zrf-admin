import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Avatar,
  Box,
  Menu,
  ButtonBase,
  MenuItem,
  ListItemText,
  ListItemIcon,
  Typography,
  Divider,
} from "@mui/material";
import { IconChevronDown, IconLogout, IconSettings, IconUser } from "@tabler/icons-react";
import Cookies from "js-cookie";
import { getUserInfo } from "@/services/actions/auth.services";

const Profile = () => {
  const router = useRouter();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const user = useMemo(() => {
    const info: any = getUserInfo() || {};
    const email: string = info.email || "";
    const name: string = info.name || info.full_name || email.split("@")[0] || "Admin";
    const role: string = (info.role || "admin").replace(/_/g, " ");
    return { name, email, role, initial: name.charAt(0).toUpperCase() };
  }, []);

  const handleLogout = () => {
    Cookies.remove("token", { path: "/" });

    const cookies = document.cookie.split(";");
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i];
      const eqPos = cookie.indexOf("=");
      const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
    }

    localStorage.clear();
    router.push("/");
  };

  return (
    <Box>
      <ButtonBase
        aria-controls="profile-menu"
        aria-haspopup="true"
        onClick={(e) => setAnchorEl(e.currentTarget)}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.25,
          p: 0.5,
          pr: { xs: 0.5, sm: 1.25 },
          borderRadius: 999,
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "#fff",
          "&:hover": { bgcolor: "grey.50" },
        }}
      >
        <Avatar
          sx={{ width: 34, height: 34, bgcolor: "primary.main", fontSize: "0.9rem", fontWeight: 700 }}
        >
          {user.initial}
        </Avatar>
        <Box sx={{ textAlign: "left", display: { xs: "none", sm: "block" }, maxWidth: 160 }}>
          <Typography noWrap sx={{ fontSize: "0.8rem", fontWeight: 600, color: "text.primary", lineHeight: 1.2 }}>
            {user.name}
          </Typography>
          <Typography noWrap sx={{ fontSize: "0.7rem", color: "text.secondary", textTransform: "capitalize" }}>
            {user.role}
          </Typography>
        </Box>
        <Box sx={{ display: { xs: "none", sm: "flex" }, color: "text.secondary" }}>
          <IconChevronDown size={16} />
        </Box>
      </ButtonBase>
      <Menu
        id="profile-menu"
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        slotProps={{ paper: { sx: { width: 240, mt: 1, borderRadius: 3 } } }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography noWrap sx={{ fontWeight: 600, fontSize: "0.875rem" }}>
            {user.name}
          </Typography>
          {user.email && (
            <Typography noWrap sx={{ fontSize: "0.75rem", color: "text.secondary" }}>
              {user.email}
            </Typography>
          )}
        </Box>
        <Divider />
        <MenuItem sx={{ mx: 1, mt: 1, borderRadius: 2 }}>
          <ListItemIcon>
            <IconUser size={18} />
          </ListItemIcon>
          <ListItemText>Profile</ListItemText>
        </MenuItem>
        <MenuItem sx={{ mx: 1, borderRadius: 2 }}>
          <ListItemIcon>
            <IconSettings size={18} />
          </ListItemIcon>
          <ListItemText>Settings</ListItemText>
        </MenuItem>
        <Divider sx={{ my: 1 }} />
        <MenuItem onClick={handleLogout} sx={{ mx: 1, mb: 0.5, borderRadius: 2, color: "error.main" }}>
          <ListItemIcon sx={{ color: "error.main" }}>
            <IconLogout size={18} />
          </ListItemIcon>
          <ListItemText>Logout</ListItemText>
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default Profile;
