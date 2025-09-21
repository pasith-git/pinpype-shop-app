import zod from "zod";
import { acceptedMimeTypes, maxImageSize } from "~/constants/feature.constant";

export const createCategorySchema = zod
  .object({
    name: zodNonFalsyString(),
    description: zodNonFalsyString().or(allowedEmptySchema),
    "logo-image": zod
      .instanceof(File)
      .refine((file) => acceptedMimeTypes.includes(file.type), {
        message: "Invalid file type. Only JPEG and PNG are allowed.",
      })
      .refine((file) => file.size <= maxImageSize, {
        message: `File is too large. Maximum size is ${maxImageSize / (1024 * 1024)} MB.`,
      })
      .or(zod.literal("", { message: "*required" })),
  })

  .strict();

export const updateCategorySchema = zod
  .object({
    name: zodNonFalsyString(),
    description: zodNonFalsyString().or(allowedEmptySchema),
    "logo-image": zod
      .instanceof(File)
      .refine((file) => acceptedMimeTypes.includes(file.type), {
        message: "Invalid file type. Only JPEG and PNG are allowed.",
      })
      .refine((file) => file.size <= maxImageSize, {
        message: `File is too large. Maximum size is ${maxImageSize / (1024 * 1024)} MB.`,
      })
      .or(zod.any()),
  })
  .strict();
