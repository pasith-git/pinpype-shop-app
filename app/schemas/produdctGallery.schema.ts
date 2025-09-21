import zod from "zod";
import { acceptedMimeTypes, maxImageSize } from "~/constants/feature.constant";

export const createProductGallerySchema = zod
  .object({
    title: zodNonFalsyString(),
    description: zodNonFalsyString().or(allowedEmptySchema),
    product: objectSchema,
    image: zod
      .instanceof(File)
      .refine((file) => acceptedMimeTypes.includes(file.type), {
        message: "Invalid file type. Only JPEG and PNG are allowed.",
      })
      .refine((file) => file.size <= maxImageSize, {
        message: `File is too large. Maximum size is ${maxImageSize / (1024 * 1024)} MB.`,
      })
      .or(zod.literal("", { message: "*required" })),
    is_active: zod.boolean(),
  })

  .strict();

export const updateProductGallerySchema = zod
  .object({
    title: zodNonFalsyString(),
    description: zodNonFalsyString().or(allowedEmptySchema),
    product: objectSchema,
    image: zod
      .instanceof(File)
      .refine((file) => acceptedMimeTypes.includes(file.type), {
        message: "Invalid file type. Only JPEG and PNG are allowed.",
      })
      .refine((file) => file.size <= maxImageSize, {
        message: `File is too large. Maximum size is ${maxImageSize / (1024 * 1024)} MB.`,
      })
      .or(zod.literal("", { message: "*required" })),
    is_active: zod.boolean(),
  })
  .strict();
