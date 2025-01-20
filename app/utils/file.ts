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
  return filePath?.split("/").pop() || "null";
}

export function openNewTab(url: string): void {
  if (url) {
    window.open(url, "_blank", "noopener,noreferrer");
  } else {
    console.error("URL is required to open a new tab.");
  }
}

export function downloadFile(fileBlob: Blob, options?: { filename?: string; type?: string }) {
  const { filename = "example", type = "application/zip" } = options || {};
  const blob = new Blob([fileBlob], { type });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);

  link.click();

  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
