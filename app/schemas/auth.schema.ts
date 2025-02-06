import zod from "zod";
import { zodPasswordSchema } from "../utils/zodSchema";

export const signInSchema = zod
  .object({
    username: zod.string().min(1, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" }).trim(),
    password: zod.string().min(1, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" }).trim(),
  })
  .strict();

export const signUpSchema = zod
  .object({
    email: zod.string().email().min(1, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" }).trim(),
    username: zod.string().min(1, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" }).trim(),
    password: zodPasswordSchema,
    "re-password": zod.string(),
  })
  .strict()
  .refine((data) => data.password === data["re-password"], {
    message: "Password don't match",
    path: ["re-password"],
  });
