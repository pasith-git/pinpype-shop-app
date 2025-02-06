import z from "zod";

export const createToDoSchema = z.object({
  title: z.string().min(1, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" }).trim(),
  context: z.string().min(1, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" }).trim(),
});
