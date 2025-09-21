import zod from "zod";

export const createProductExtraOptionSchema = zod
  .object({
    name: zodNonFalsyString(),
    price: decimalSchemaNumber,
    product_category: objectSchema,
  })

  .strict();

export const updateProductExtraOptionSchema = zod
  .object({
    name: zodNonFalsyString(),
    price: decimalSchemaNumber,
    product_category: objectSchema,
  })
  .strict();
