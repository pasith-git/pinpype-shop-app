import { acceptFileTypes } from "~/constants/feature.constant";

export function isAllowedFileType(filename: string): boolean {
  const fileExtension = filename?.split(".").pop();
  if (fileExtension) {
    return acceptFileTypes.includes("." + fileExtension);
  }
  return false;
}

export function getFileExtension(filePath: string): string | null {
  const extension = filePath.split(".").pop();
  if (extension && extension !== filePath) {
    return extension;
  }
  return null;
}

export function getFileName(filePath: string) {
  return filePath.split("\\").pop()?.split("/").pop() || "null";
}

export function openNewTab(url: string): void {
  if (url) {
    window.open(url, "_blank", "noopener,noreferrer");
  } else {
    console.error("URL is required to open a new tab.");
  }
}
