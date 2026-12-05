import { AppBar, Box, IconButton, Stack, Toolbar, Typography } from "@mui/material";
import { usePathname } from "next/navigation";
import React, { useMemo } from "react";
import { IconMenu2 } from "@tabler/icons-react";
import Profile from "./Profile";
import drawerItems from "../sidebar/MenuItems";
import { userRole } from "@/types/common";

interface ItemType {
  toggleMobileSidebar: (event: React.MouseEvent<HTMLElement>) => void;
  role: userRole;
}

const humanize = (segment: string) =>
  segment.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const Header = ({ toggleMobileSidebar, role }: ItemType) => {
  const pathname = usePathname() || "";

  const { title, crumbs } = useMemo(() => {
    const flat = drawerItems(role).flatMap((item) =>
      item.child
        ? item.child.map((c) => ({ title: c.title.trim(), path: `/dashboard/${c.path}` }))
        : [{ title: item.title.trim(), path: item.path }],
    );
    const match = flat
      .filter((m) => pathname === m.path || pathname.startsWith(`${m.path}/`))
      .sort((a, b) => b.path.length - a.path.length)[0];

    const pageTitle = match?.title ?? "Dashboard";
    const trail = ["Dashboard"];
    if (match) trail.push(match.title);
    if (match && pathname.endsWith("/edit")) trail.push("Edit");
    else if (!match && pathname !== "/dashboard") {
      trail.push(humanize(pathname.split("/").filter(Boolean).pop() || ""));
    }
    return { title: pageTitle, crumbs: trail };
  }, [pathname, role]);

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "rgba(255,255,255,0.9)",
        backdropFilter: "saturate(180%) blur(8px)",
        color: "text.primary",
        borderBottom: "1px solid",
        borderColor: "divider",
        boxShadow: "none",
        borderRadius: 0,
      }}
    >
      <Toolbar sx={{ minHeight: { xs: 60, lg: 68 }, px: { xs: 1.5, sm: 2.5, lg: 3.5 }, gap: 1.5 }}>
        <IconButton
          aria-label="Open menu"
          onClick={toggleMobileSidebar}
          sx={{
            display: { lg: "none", xs: "inline-flex" },
            border: "1px solid",
            borderColor: "divider",
          }}
        >
          <IconMenu2 width={20} height={20} />
        </IconButton>

        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            noWrap
            sx={{ fontWeight: 700, fontSize: { xs: "1rem", sm: "1.125rem" }, color: "text.primary" }}
          >
            {title}
          </Typography>
          <Stack
            direction="row"
            spacing={0.75}
            alignItems="center"
            sx={{ display: { xs: "none", sm: "flex" } }}
          >
            {crumbs.map((c, i) => (
              <React.Fragment key={`${c}-${i}`}>
                {i > 0 && (
                  <Typography component="span" sx={{ fontSize: "0.75rem", color: "grey.400" }}>
                    /
                  </Typography>
                )}
                <Typography
                  component="span"
                  noWrap
                  sx={{
                    fontSize: "0.75rem",
                    color: i === crumbs.length - 1 ? "primary.main" : "text.secondary",
                    fontWeight: i === crumbs.length - 1 ? 600 : 500,
                  }}
                >
                  {c}
                </Typography>
              </React.Fragment>
            ))}
          </Stack>
        </Box>

        <Profile />
      </Toolbar>
    </AppBar>
  );
};

export default Header;
