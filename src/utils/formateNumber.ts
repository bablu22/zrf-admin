export const formatNumber = (num: number | string) => {
  const number = typeof num === "string" ? parseFloat(num) : num;
  if (isNaN(number)) return "0";
  return number.toLocaleString("en-US");
};
