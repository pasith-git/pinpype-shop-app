import zod from "zod";

export const createPartnerMappedColumnSchema = zod
  .object({
    partner_name: zodString,
    column_name: zodString,
    mapped_column_name: zodString,
    column_format_value: zodString.or(zod.literal("", { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })),
    column_format_type: zodString.or(zod.literal("", { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })),
  })
  .strict();

export const updatePartnerMappedColumnSchema = zod
  .object({
    partner_name: zodString,
    column_name: zodString,
    mapped_column_name: zodString,
    column_format_value: zodString.or(zod.literal("", { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })),
    column_format_type: zodString.or(zod.literal("", { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })),
  })
  .strict();
