import zod from "zod";

export const createdMenuSchema = zod
  .object({
    title: zod.string().min(1).max(255).trim(),
    url: zod.string().min(1).max(255).trim().or(zod.literal("")),
    icon: zod.string().min(1).max(255).trim().or(zod.literal("")),
    order_number: zod.number().min(0).max(99999999999).or(zod.literal(null)),
    parent_menu: zod.record(zod.any()).or(zod.literal(null)).or(zod.literal("")),
    sub_menus: zod.array(zod.record(zod.any())).or(zod.literal(null)).or(zod.literal("")),
  })
  .strict();

export const updatedMenuSchema = zod
  .object({
    title: zod.string().min(1).max(255).trim(),
    url: zod.string().min(1).max(255).trim().or(zod.literal("")),
    icon: zod.string().min(1).max(255).trim().or(zod.literal("")),
    order_number: zod.number().min(0).max(99999999999),
    parent_menu: zod.record(zod.any()).or(zod.literal(null)).or(zod.literal("")),
    sub_menus: zod.array(zod.record(zod.any())).or(zod.literal(null)).or(zod.literal("")),
  })
  .strict();
