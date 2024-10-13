import zod from "zod";

export const createdCurrencySchema = zod
  .object({
    name: zod.string().min(1).max(100).trim(),
    code: zod.string().min(1).max(3).trim(),
    symbol: zod.string().min(1).max(10).trim().or(zod.literal("")),
    is_deleted: zod.boolean().or(zod.literal("")),
  })
  .strict();

export const updatedCurrencySchema = zod
  .object({
    name: zod.string().min(1).max(100).trim(),
    code: zod.string().min(1).max(3).trim(),
    symbol: zod.string().min(1).max(10).trim().or(zod.literal("")),
    is_deleted: zod.boolean().or(zod.literal("")),
    clear_is_deleted: zod.boolean(),
    clear_symbol: zod.boolean(),
  })
  .strict();
