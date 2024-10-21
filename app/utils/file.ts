import { acceptFileTypes } from "~/constants/feature.constant";

export function isAllowedFileType(filename: string): boolean {
  const fileExtension = filename?.split(".").pop();
  if (fileExtension) {
    return acceptFileTypes.includes("." + fileExtension);
  }
  return false;
}
