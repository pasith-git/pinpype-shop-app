import zod from "zod";

export const createRoleSchema = zod
  .object({
    name: zod.string().min(1, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" }).trim(),
    description: zod
      .string()
      .min(1, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })
      .trim()
      .or(zod.literal("", { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })),
  })
  .strict();

export const updateRoleSchema = zod
  .object({
    name: zod.string().min(1, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" }).trim(),
    description: zod
      .string()
      .min(1, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })
      .trim()
      .or(zod.literal("", { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })),
  })
  .strict();
