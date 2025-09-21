import zod from "zod";
import { acceptedMimeTypes, maxImageSize } from "~/constants/feature.constant";

export const createProductStockSchema = zod
  .object({
    price: decimalSchemaNumber,
    quantity: zod.number().min(0),
    base_product: zod.record(zod.any()),
    product_size: objectSchema,
    description: zodNonFalsyString().or(allowedEmptySchema),
    "product-image": zod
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

export const updateProductStockSchema = zod
  .object({
    price: decimalSchemaNumber,
    quantity: zod.number().min(0),
    base_product: zod.record(zod.any()),
    product_size: objectSchema,
    description: zodNonFalsyString().or(allowedEmptySchema),
    "product-image": zod
      .instanceof(File)
      .refine((file) => acceptedMimeTypes.includes(file.type), {
        message: "Invalid file type. Only JPEG and PNG are allowed.",
      })
      .refine((file) => file.size <= maxImageSize, {
        message: `File is too large. Maximum size is ${maxImageSize / (1024 * 1024)} MB.`,
      })
      .or(zod.any()),
    is_active: zod.boolean(),
  })
  .strict();
