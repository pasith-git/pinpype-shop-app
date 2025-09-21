import zod from "zod";
import { zodPasswordSchema } from "../utils/zodSchema";

export const signInSchema = zod
  .object({
    username: zodNonFalsyString(),
    password: zodNonFalsyString(),
  })
  .strict();

export const signUpSchema = zod
  .object({
    email: zod.string().email().min(1, { message: "*required" }).trim(),
    username: zodNonFalsyString(),
    password: zodPasswordSchema,
    "re-password": zod.string(),
  })
  .strict()
  .refine((data) => data.password === data["re-password"], {
    message: "unmatched",
    path: ["re-password"],
  });
