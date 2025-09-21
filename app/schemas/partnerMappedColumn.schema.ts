import zod from "zod";

export const createPartnerMappedColumnSchema = zod
  .object({
    partner_name: zodString,
    column_name: zodString,
    mapped_column_name: zodString,
    column_format_value: zodString.or(zod.literal("", { message: "*required" })),
    column_format_type: zodString.or(zod.literal("", { message: "*required" })),
  })
  .strict();

export const updatePartnerMappedColumnSchema = zod
  .object({
    partner_name: zodString,
    column_name: zodString,
    mapped_column_name: zodString,
    column_format_value: zodString.or(zod.literal("", { message: "*required" })),
    column_format_type: zodString.or(zod.literal("", { message: "*required" })),
  })
  .strict();
