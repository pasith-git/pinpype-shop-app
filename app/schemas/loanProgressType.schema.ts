import zod from "zod";

export const createdLoanProgressTypeSchema = zod
  .object({
    name: zod.string().min(1).max(100).trim(),
    order_number: zod.number().min(1).max(99999999999),
    // .or(zod.literal(null, { message: "Required" })),
    roles: zod
      .array(zod.record(zod.any(), { message: "Required" }))
      .or(zod.literal(null, { message: "Required" })),
    description: zod
      .string()
      .min(1)
      .trim()
      .or(zod.literal("", { message: "Required" })),
  })
  .strict();

export const updatedLoanProgressTypeSchema = zod
  .object({
    name: zod.string().min(1).max(100).trim(),
    order_number: zod.number({ message: "Required" }).min(0).max(99999999999),
    roles: zod
      .array(zod.record(zod.any(), { message: "Required" }))
      .or(zod.literal(null, { message: "Required" })),
    description: zod
      .string()
      // .min(1)
      .trim()
      .or(zod.literal("", { message: "Required" })),
  })
  .strict();
