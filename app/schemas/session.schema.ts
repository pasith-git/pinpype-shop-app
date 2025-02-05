import zod from "zod";
import { acceptedMimeTypes, maxImageSize } from "@/constants/feature.constant";
import {
  allowedEmptySchema,
  nonFalsySchema,
  zodPasswordSchema,
  zodString,
} from "@/utils/zodSchema";

export const createdSessionSchema = zod
  .object({
    fullname: zodString.and(nonFalsySchema).or(allowedEmptySchema),
    email: zodString.email().or(allowedEmptySchema),
    username: zodString,
    password: zodPasswordSchema,
    "re-password": zodString,
    roles: zod.array(zod.record(zod.any(), { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })).or(allowedEmptySchema),
    is_active: zod.any(),
  })
  .strict()
  .refine((data) => data.password === data["re-password"], {
    message: "Password don't match",
    path: ["re-password"],
  });

export const updatedSessionSchema = zod
  .object({
    fullname: zodString.and(nonFalsySchema).or(allowedEmptySchema),
    email: zodString.email().or(allowedEmptySchema),
    username: zodString,
    password: zodPasswordSchema.or(allowedEmptySchema),
    "re-password": zodString.or(allowedEmptySchema),
    roles: zod.array(zod.record(zod.any(), { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })).or(allowedEmptySchema),
    is_active: zod.any(),
  })
  .strict()
  .refine((data) => data.password === data["re-password"], {
    message: "Password don't match",
    path: ["re-password"],
  });
