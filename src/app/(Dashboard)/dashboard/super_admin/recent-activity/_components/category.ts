export const getCategoryColor = (category: string) => {
  const categoryColors: Record<
    string,
    {
      color: string;
      bgColor: string;
      label: string;
      icon?: string;
    }
  > = {
    // From your data examples
    message: {
      color: "#1976d2",
      bgColor: "rgba(25, 118, 210, 0.1)",
      label: "Message",
    },
    "upcoming programs": {
      color: "#2e7d32",
      bgColor: "rgba(46, 125, 50, 0.1)",
      label: "Upcoming Programs",
    },
    news: {
      color: "#ed6c02",
      bgColor: "rgba(237, 108, 2, 0.1)",
      label: "News",
    },

    default: {
      color: "#666",
      bgColor: "rgba(102, 102, 102, 0.1)",
      label: "Other",
    },
  };

  // Normalize the category (lowercase, trim)
  const normalizedCategory = category?.toLowerCase().trim() || "default";

  // Check for exact match first
  if (categoryColors[normalizedCategory]) {
    return categoryColors[normalizedCategory];
  }

  // Check for partial matches
  for (const [key, value] of Object.entries(categoryColors)) {
    if (key !== "default" && normalizedCategory.includes(key)) {
      return value;
    }
  }

  return categoryColors.default;
};
