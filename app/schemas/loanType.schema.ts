import zod from "zod";

export const createdLoanTypeSchema = zod
  .object({
    name: zod.string().min(1).max(10).trim(),
    description: zod
      .string()
      .min(1)
      .trim()
      .or(zod.literal("", { message: "Required" })),
  })
  .strict();

export const updatedLoanTypeSchema = zod
  .object({
    name: zod.string().min(1).max(100).trim(),
    description: zod
      .string()
      .min(1)
      .trim()
      .or(zod.literal("", { message: "Required" })),
  })
  .strict();
