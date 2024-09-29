import zod from "zod";
import { zodPasswordSchema } from "~/utils/zodSchema";

export const createdUserchema = zod
  .object({
    email: zod.string().email().min(1).trim(),
    username: zod.string().min(1).trim(),
    password: zodPasswordSchema,
    roles: zod.array(zod.record(zod.any())).or(zod.literal("")),
    "re-password": zod.string(),
  })
  .strict()
  .refine((data) => data.password === data["re-password"], {
    message: "Passwords don't match",
    path: ["re-password"],
  });

export const updatedUserSchema = zod
  .object({
    email: zod.string().email().min(1).trim(),
    username: zod.string().min(1).trim(),
    password: zodPasswordSchema.or(zod.literal("")),
    roles: zod.array(zod.record(zod.any())).or(zod.literal("")),
    "clear-roles": zod.boolean(),
    "re-password": zod.string(),
  })
  .strict()
  .refine((data) => data.password === data["re-password"], {
    message: "Passwords don't match",
    path: ["re-password"],
  });
