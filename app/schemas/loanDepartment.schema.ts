import zod from "zod";

export const createdLoanDepartmentSchema = zod
  .object({
    name: zod.string().min(1).max(10).trim(),
    code: zod.string().min(1).max(3).trim(),
    description: zod
      .string()
      .min(1)
      .trim()
      .or(zod.literal("", { message: "Required" })),
  })
  .strict();

export const updatedLoanDepartmentSchema = zod
  .object({
    name: zod.string().min(1).max(100).trim(),
    code: zod.string().min(1).max(3).trim(),
    description: zod
      .string()
      .min(1)
      .trim()
      .or(zod.literal("", { message: "Required" })),
  })
  .strict();
