export const formatCurrency = (amount: number | string) => {
  const number = typeof amount === "string" ? parseFloat(amount) : amount;
  if (isNaN(number)) return "$0";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(number);
};

export const getAmountColor = (amount: number | string) => {
  const number = typeof amount === "string" ? parseFloat(amount) : amount;
  if (isNaN(number)) return "default";

  if (number >= 1000) return "success";
  if (number >= 500) return "warning";
  if (number >= 100) return "info";
  return "default";
};
