"use client";
import { baselightTheme } from "@/utils/theme/DefaultColors";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import "./global.css";
import { Toaster } from "sonner";
import Providers from "@/lib/Providers";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import ShellSkeleton from "@/components/Loading/ShellSkeleton";
import NextTopLoader from "nextjs-toploader";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isClient, setIsClient] = useState(false);
  const pathname = usePathname() || "";

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return (
      <html lang="en">
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>ZRF-FOUNDATIONS</title>
        </head>
        <body style={{ margin: 0, background: "#f4f6f8" }}>
          {pathname.startsWith("/dashboard") && (
            <ShellSkeleton stats={pathname.includes("/registration")} />
          )}
        </body>
      </html>
    );
  }

  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/logo.png" type="image/x-icon" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>ZRF-FOUNDATIONS</title>
      </head>
      <body>
        <NextTopLoader
          color="#F59E0B"
          initialPosition={0.08}
          crawlSpeed={200}
          height={4}
          crawl={true}
          showSpinner={false}
          easing="ease"
          speed={200}
          shadow="0 0 14px #F59E0B, 0 0 7px #F59E0B"
          zIndex={999999999}
        />
        <ThemeProvider theme={baselightTheme}>
          <Providers>
            <Toaster position="top-center" richColors />
            <CssBaseline />
            {children}
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}
