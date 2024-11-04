import zod from "zod";

export const createdMenuSchema = zod
  .object({
    title: zod.string().min(1).max(255).trim(),
    url: zodPathSchema.or(zod.literal("/")).or(zod.literal("", { message: "Required" })),
    icon: zod
      .string()
      .min(1)
      .max(255)
      .trim()
      .or(zod.literal("", { message: "Required" })),
    order_number: zod
      .number()
      .min(0)
      .max(99999999999)
      .or(zod.literal(null, { message: "Required" }))
      .or(zod.literal(undefined)),
    parent_menu: zod
      .record(zod.any())
      .or(zod.literal(null, { message: "Required" }))
      .or(zod.literal("", { message: "Required" })),
    sub_menus: zod
      .array(zod.record(zod.any(), { message: "Required" }))
      .or(zod.literal(null, { message: "Required" }))
      .or(zod.literal("", { message: "Required" })),
    permission: zod
      .record(zod.any(), { message: "Required" })
      .or(zod.literal(null, { message: "Required" }))
      .or(zod.literal("", { message: "Required" })),
  })
  .strict();

export const updatedMenuSchema = zod
  .object({
    title: zod.string().min(1).max(255).trim(),
    url: zodPathSchema.or(zod.literal("/")).or(zod.literal("", { message: "Required" })),
    icon: zod
      .string()
      .min(1)
      .max(255)
      .trim()
      .or(zod.literal("", { message: "Required" })),
    order_number: zod.number().min(0).max(99999999999).or(zod.literal(undefined)),
    parent_menu: zod
      .record(zod.any())
      .or(zod.literal(null, { message: "Required" }))
      .or(zod.literal("", { message: "Required" })),
    sub_menus: zod
      .array(zod.record(zod.any(), { message: "Required" }))
      .or(zod.literal(null, { message: "Required" }))
      .or(zod.literal("", { message: "Required" })),
    permission: zod
      .record(zod.any(), { message: "Required" })
      .or(zod.literal(null, { message: "Required" }))
      .or(zod.literal("", { message: "Required" })),
  })
  .strict();
