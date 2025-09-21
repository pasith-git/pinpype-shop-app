import zod from "zod";

export const createProductSchema = zod
  .object({
    name: zodNonFalsyString(),
    description: zodNonFalsyString().or(allowedEmptySchema),
    product_brand: objectSchema,
    product_type: objectSchema,
    product_category: objectSchema,
  })

  .strict();

export const updateProductSchema = zod
  .object({
    name: zodNonFalsyString(),
    description: zodNonFalsyString().or(allowedEmptySchema),
    product_brand: objectSchema,
    product_type: objectSchema,
    product_category: objectSchema,
  })
  .strict();
