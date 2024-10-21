import zod from "zod";

export const createRoleSchema = zod
  .object({
    name: zod.string().min(1).trim(),
    description: zod
      .string()
      .min(1)
      .trim()
      .or(zod.literal("", { message: "Required" })),
    permissions: zod
      .array(zod.record(zod.any(), { message: "Required" }))
      .or(zod.literal("", { message: "Required" })),
  })
  .strict();

export const updateRoleSchema = zod
  .object({
    name: zod.string().min(1).trim(),
    description: zod
      .string()
      .min(1)
      .trim()
      .or(zod.literal("", { message: "Required" })),
    permissions: zod
      .array(zod.record(zod.any(), { message: "Required" }))
      .or(zod.literal("", { message: "Required" })),
    "clear-permissions": zod.boolean(),
  })
  .strict();
