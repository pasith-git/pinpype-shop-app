import zod from "zod";

export const createdContractDocumentSchema = zod
  .object({
    title: zodNonFalsyString(),
    url: zodPathSchema.or(allowedEmptySchema),
    icon: zodNonFalsyString().or(allowedEmptySchema),
    order_number: zodNumber().or(allowedEmptySchema),
    parent_menu: objectSchema.or(allowedEmptySchema),
    role: objectSchema.or(allowedEmptySchema),
  })
  .strict();

export const updatedContractDocumentSchema = zod
  .object({
    title: zodNonFalsyString(),
    url: zodPathSchema.or(allowedEmptySchema),
    icon: zodNonFalsyString().or(allowedEmptySchema),
    order_number: zodNumber().or(allowedEmptySchema),
    parent_menu: objectSchema.or(allowedEmptySchema),
    role: objectSchema.or(allowedEmptySchema),
  })
  .strict();
