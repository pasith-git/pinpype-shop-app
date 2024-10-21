import zod from "zod";

export const createdGroupchema = zod
  .object({
    name: zod.string().min(1).trim(),
    description: zod
      .string()
      .min(1)
      .trim()
      .or(zod.literal("", { message: "Required" })),
    roles: zod
      .array(zod.record(zod.any(), { message: "Required" }))
      .or(zod.literal("", { message: "Required" })),
  })
  .strict();

export const updatedGroupSchema = zod
  .object({
    name: zod.string().min(1).trim(),
    description: zod
      .string()
      .min(1)
      .trim()
      .or(zod.literal("", { message: "Required" })),
    roles: zod
      .array(zod.record(zod.any(), { message: "Required" }))
      .or(zod.literal("", { message: "Required" })),
    "clear-roles": zod.boolean(),
  })
  .strict();
