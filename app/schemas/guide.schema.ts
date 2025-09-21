import { acceptedMimeTypes, maxImageSize } from "@/constants/feature.constant";
import { allowedEmptySchema, nonFalsySchema, zodString } from "~/utils/zodSchema";
import zod from "zod";

export const createdGuideSchema = zod
  .object({
    title: zodString,
    description: zodString.or(allowedEmptySchema),
    parent_guide: objectSchema.or(allowedEmptySchema),
    order_number: zodNumber(),
    image: zod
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

export const updatedGuideSchema = zod
  .object({
    title: zodString,
    description: zodString.or(allowedEmptySchema),
    parent_guide: objectSchema.or(allowedEmptySchema),
    order_number: zodNumber(),
    image: zod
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
