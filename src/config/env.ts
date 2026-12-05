/**
 * Public (browser-safe) environment values.
 * Only NEXT_PUBLIC_* keys are inlined into the client bundle at build time.
 * Set in Amplify Console, not GitHub Secrets.
 */

function trimSlash(value: string): string {
  return value.replace(/\/$/, "");
}

export function getPublicApiUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_BASE_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "";

  if (!raw) {
    if (process.env.NODE_ENV === "production") {
      console.error(
        "NEXT_PUBLIC_BASE_API_URL is not set. Configure it in Amplify → Environment variables.",
      );
    }
    return "";
  }

  return trimSlash(raw);
}

export function getPublicSiteUrl(): string {
  return trimSlash(
    process.env.NEXT_PUBLIC_SITE_URL || "https://admin.zrf.info",
  );
}
