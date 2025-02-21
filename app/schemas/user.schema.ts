import zod from "zod";
import { acceptedMimeTypes, maxImageSize } from "@/constants/feature.constant";
import {
  allowedEmptySchema,
  nonFalsySchema,
  zodPasswordSchema,
  zodString,
} from "@/utils/zodSchema";

export const createdUserSchema = zod
  .object({
    fullname: zodString.and(nonFalsySchema).or(allowedEmptySchema),
    email: zodString.email().or(allowedEmptySchema),
    username: zodString,
    password: zodPasswordSchema,
    "re-password": zodString,
    roles: zod.array(zod.record(zod.any(), { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })).or(allowedEmptySchema),
    // "profile-image": zod
    //   .instanceof(File)
    //   .refine((file) => acceptedMimeTypes.includes(file.type), {
    //     message: "Invalid file type. Only JPEG and PNG are allowed.",
    //   })
    //   .refine((file) => file.size <= maxImageSize, {
    //     message: `File is too large. Maximum size is ${maxImageSize / (1024 * 1024)} MB.`,
    //   })
    //   .or(zod.literal("", { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })),
    phone_number: zodString
      .max(20, { message: "*ຂໍ້ມູນເກີນ" })
      .and(nonFalsySchema)
      .or(allowedEmptySchema),
    is_active: zod.any(),
    is_from_bp_team: zod.any(),
  })
  .strict()
  .refine((data) => data.password === data["re-password"], {
    message: "ລະຫັດຜ່ານບໍ່ຕົງກັນ",
    path: ["re-password"],
  });

export const updatedUserSchema = zod
  .object({
    fullname: zodString.and(nonFalsySchema).or(allowedEmptySchema),
    email: zodString.email().or(allowedEmptySchema),
    username: zodString,
    password: zodPasswordSchema.or(allowedEmptySchema),
    "re-password": zodString.or(allowedEmptySchema),
    roles: zod.array(zod.record(zod.any(), { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })).or(allowedEmptySchema),
    // "profile-image": zod
    //   .instanceof(File)
    //   .refine((file) => acceptedMimeTypes.includes(file.type), {
    //     message: "Invalid file type. Only JPEG and PNG are allowed.",
    //   })
    //   .refine((file) => file.size <= maxImageSize, {
    //     message: `File is too large. Maximum size is ${maxImageSize / (1024 * 1024)} MB.`,
    //   })
    //   .or(zod.literal("", { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })),
    is_active: zod.any(),
    is_from_bp_team: zod.any(),
    phone_number: zodString
      .max(20, { message: "*ຂໍ້ມູນເກີນ" })
      .and(nonFalsySchema)
      .or(allowedEmptySchema),
  })
  .strict()
  .refine((data) => data.password === data["re-password"], {
    message: "ລະຫັດຜ່ານບໍ່ຕົງກັນ",
    path: ["re-password"],
  });

export const resetPasswordUserSchema = zod
  .object({
    password: zodPasswordSchema.and(nonFalsySchema),
    "re-password": zodString.and(nonFalsySchema),
  })
  .strict()
  .refine((data) => data.password === data["re-password"], {
    message: "ລະຫັດຜ່ານບໍ່ຕົງກັນ",
    path: ["re-password"],
  });
