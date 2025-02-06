import zod from "zod";
import { zodPathSchema } from "~/utils/zodSchema";

export const createdMenuSchema = zod
  .object({
    title: zod.string().min(1, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" }).max(255).trim(),
    url: zodPathSchema.or(zod.literal("/")).or(zod.literal("", { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })),
    icon: zod
      .string()
      .min(1, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })
      .max(255)
      .trim()
      .or(zod.literal("", { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })),
    order_number: zod
      .number()
      .min(1, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })
      .max(99999999999)
      .or(zod.literal(null, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" }))
      .or(zod.literal(undefined)),
    parent_menu: zod
      .record(zod.any())
      .or(zod.literal(null, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" }))
      .or(zod.literal("", { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })),
    role: zod
      .record(zod.any(), { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })
      .or(zod.literal(null, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" }))
      .or(zod.literal("", { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })),
    is_active: zod.any(),
  })
  .strict();

export const updatedMenuSchema = zod
  .object({
    title: zod.string().min(1, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" }).max(255).trim(),
    url: zodPathSchema.or(zod.literal("/")).or(zod.literal("", { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })),
    icon: zod
      .string()
      .min(1, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })
      .max(255)
      .trim()
      .or(zod.literal("", { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })),
    order_number: zod
      .number()
      .min(0)
      .max(99999999999)
      .or(zod.literal(null, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" }))
      .or(zod.literal("", { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" }))
      .or(zod.literal(undefined)),
    parent_menu: zod
      .record(zod.any())
      .or(zod.literal(null, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" }))
      .or(zod.literal("", { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })),
    role: zod
      .record(zod.any(), { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })
      .or(zod.literal(null, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" }))
      .or(zod.literal("", { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })),
    is_active: zod.any(),
  })
  .strict();
