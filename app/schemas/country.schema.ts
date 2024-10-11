import zod from "zod";
import { acceptedMimeTypes, maxSize } from "~/app/constants/feature.constant";

export const createdCountrySchema = zod
  .object({
    name: zod.string().min(1).max(100).trim(),
    code: zod.string().min(1).max(10).trim(),
    capital: zod.string().min(1).trim().or(zod.literal("")),
    "official-language": zod.string().min(1).max(100).trim().or(zod.literal("")),
    currency: zod.string().min(1).max(50).trim(),
    "country-flag-image": zod
      .instanceof(File)
      .refine((file) => acceptedMimeTypes.includes(file.type), {
        message: "Invalid file type. Only JPEG and PNG are allowed.",
      })
      .refine((file) => file.size <= maxSize, {
        message: `File is too large. Maximum size is ${maxSize / (1024 * 1024)} MB.`,
      })
      .or(zod.literal("")),
  })
  .strict();

export const updatedCountrySchema = zod
  .object({
    name: zod.string().min(1).max(100).trim(),
    code: zod.string().min(1).max(10).trim(),
    capital: zod.string().min(1).trim().or(zod.literal("")),
    "official-language": zod.string().min(1).max(100).trim().or(zod.literal("")),
    currency: zod.string().min(1).max(50).trim(),
    "country-flag-image": zod
      .instanceof(File)
      .refine((file) => acceptedMimeTypes.includes(file.type), {
        message: "Invalid file type. Only JPEG and PNG are allowed.",
      })
      .refine((file) => file.size <= maxSize, {
        message: `File is too large. Maximum size is ${maxSize / (1024 * 1024)} MB.`,
      })
      .or(zod.literal("")),
    "delete-flag-image": zod.boolean().or(zod.literal(undefined)),
  })
  .strict();
