import zod from "zod";
import { acceptedMimeTypes, maxImageSize } from "@/constants/feature.constant";

export const createdCountrySchema = zod
  .object({
    name: zod.string().min(1).max(100).trim(),
    code: zod.string().min(1).max(10).trim(),
    capital: zod
      .string()
      .min(1)
      .trim()
      .or(zod.literal("", { message: "Required" })),
    "official-language": zod
      .string()
      .min(1)
      .max(100)
      .trim()
      .or(zod.literal("", { message: "Required" })),
    currency: zod.string().min(1).max(50).trim(),
    "country-flag-image": zod
      .instanceof(File)
      .refine((file) => acceptedMimeTypes.includes(file.type), {
        message: "Invalid file type. Only JPEG and PNG are allowed.",
      })
      .refine((file) => file.size <= maxImageSize, {
        message: `File is too large. Maximum size is ${maxImageSize / (1024 * 1024)} MB.`,
      })
      .or(zod.literal("", { message: "Required" })),
  })
  .strict();

export const updatedCountrySchema = zod
  .object({
    name: zod.string().min(1).max(100).trim(),
    code: zod.string().min(1).max(10).trim(),
    capital: zod
      .string()
      .min(1)
      .trim()
      .or(zod.literal("", { message: "Required" })),
    "official-language": zod
      .string()
      .min(1)
      .max(100)
      .trim()
      .or(zod.literal("", { message: "Required" })),
    currency: zod.string().min(1).max(50).trim(),
    "country-flag-image": zod
      .instanceof(File)
      .refine((file) => acceptedMimeTypes.includes(file.type), {
        message: "Invalid file type. Only JPEG and PNG are allowed.",
      })
      .refine((file) => file.size <= maxImageSize, {
        message: `File is too large. Maximum size is ${maxImageSize / (1024 * 1024)} MB.`,
      })
      .or(zod.literal("", { message: "Required" })),
    "delete-flag-image": zod.boolean().or(zod.literal(undefined)),
  })
  .strict();
