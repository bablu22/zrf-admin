export const getBannerCategoryColor = (category: string) => {
  const categoryColors: Record<
    string,
    {
      color: string;
      bgColor: string;
      label: string;
      icon?: string;
    }
  > = {
    welcome: {
      color: "#1976d2",
      bgColor: "rgba(25, 118, 210, 0.1)",
      label: "Welcome",
    },

    default: {
      color: "#666",
      bgColor: "rgba(102, 102, 102, 0.1)",
      label: "Other",
    },
  };

  const normalizedCategory = category?.toLowerCase().trim() || "default";

  if (categoryColors[normalizedCategory]) {
    return categoryColors[normalizedCategory];
  }

  for (const [key, value] of Object.entries(categoryColors)) {
    if (key !== "default" && normalizedCategory.includes(key)) {
      return value;
    }
  }

  return categoryColors.default;
};
