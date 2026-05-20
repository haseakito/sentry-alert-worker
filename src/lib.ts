// Truncate long values to prevent Discord limits
export const truncate = (str: string, maxLength: number = 1024) => {
  if (str.length > maxLength) {
    return str.substring(0, maxLength - 3) + "...";
  }
  return str;
};
