import Link from "next/link";
import { useState } from "react";
import { DrawerItem } from "@/types/common";
import { usePathname } from "next/navigation";
import { Box, Collapse, Typography } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { styled } from "@mui/material/styles";
import { brandColors } from "@/lib/Theme/Theme";

type IProps = {
  item: DrawerItem;
  index: number;
  onNavigate?: () => void;
};

const NavRow = styled(Box, {
  shouldForwardProp: (prop) => prop !== "active" && prop !== "nested",
})<{ active?: boolean; nested?: boolean }>(({ active, nested }) => ({
  position: "relative",
  display: "flex",
  alignItems: "center",
  gap: 12,
  width: "100%",
  padding: nested ? "8px 12px 8px 44px" : "9px 12px",
  marginBottom: 2,
  borderRadius: 10,
  cursor: "pointer",
  color: active ? "#fff" : "rgba(255,255,255,0.78)",
  backgroundColor: active ? "rgba(255,255,255,0.14)" : "transparent",
  transition: "background-color 0.15s ease, color 0.15s ease",
  "&:hover": {
    backgroundColor: active ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.07)",
    color: "#fff",
  },
  "&::before": active
    ? {
        content: '""',
        position: "absolute",
        left: -12,
        top: 8,
        bottom: 8,
        width: 4,
        borderRadius: "0 4px 4px 0",
        backgroundColor: brandColors.gold,
      }
    : {},
  "& svg": {
    fontSize: 20,
    width: 20,
    height: 20,
    flexShrink: 0,
    color: active ? brandColors.gold : "inherit",
  },
}));

const Label = ({ children, active }: { children: React.ReactNode; active?: boolean }) => (
  <Typography
    component="span"
    noWrap
    sx={{
      flex: 1,
      minWidth: 0,
      fontSize: "0.84rem",
      fontWeight: active ? 600 : 500,
      color: "inherit",
    }}
  >
    {children}
  </Typography>
);

const isPathActive = (pathName: string, linkPath: string) =>
  pathName === linkPath || pathName.startsWith(`${linkPath}/`);

const SideBarItems = ({ item, onNavigate }: IProps) => {
  const pathName = usePathname() || "";
  const linkPath = `${item.path}`;
  const isActive = isPathActive(pathName, linkPath);

  const childActive =
    item.child?.some((sub) => isPathActive(pathName, `/dashboard/${sub.path}`)) ?? false;
  const [open, setOpen] = useState(childActive);

  if (item.child) {
    return (
      <Box>
        <NavRow active={childActive && !open} onClick={() => setOpen((o) => !o)}>
          {item.icon && <item.icon />}
          <Label active={childActive}>{item.title}</Label>
          <ExpandMoreIcon
            sx={{
              transition: "transform 0.2s",
              transform: open ? "rotate(180deg)" : "none",
              color: "rgba(255,255,255,0.6) !important",
            }}
          />
        </NavRow>
        <Collapse in={open} timeout="auto" unmountOnExit>
          {item.child.map((subItem, subIndex) => {
            const subLinkPath = `/dashboard/${subItem.path}`;
            const isSubActive = isPathActive(pathName, subLinkPath);
            return (
              <Link href={subLinkPath} key={subIndex} onClick={onNavigate}>
                <NavRow nested active={isSubActive}>
                  <Label active={isSubActive}>{subItem.title}</Label>
                </NavRow>
              </Link>
            );
          })}
        </Collapse>
      </Box>
    );
  }

  return (
    <Link href={linkPath} onClick={onNavigate}>
      <NavRow active={isActive}>
        {item.icon && <item.icon />}
        <Label active={isActive}>{item.title}</Label>
      </NavRow>
    </Link>
  );
};

export default SideBarItems;
