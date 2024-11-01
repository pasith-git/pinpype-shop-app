import zod from "zod";
import { acceptedMimeTypes, maxImageSize } from "@/constants/feature.constant";
import { zodPasswordSchema } from "@/utils/zodSchema";

export const createdUserchema = zod
  .object({
    email: zod
      .string()
      .email()
      .min(1)
      .trim()
      .or(zod.literal("", { message: "Required" })),
    username: zod.string().min(1).trim(),
    password: zodPasswordSchema,
    "re-password": zod.string(),
    groups: zod
      .array(zod.record(zod.any(), { message: "Required" }))
      .or(zod.literal("", { message: "Required" })),
    roles: zod
      .array(zod.record(zod.any(), { message: "Required" }))
      .or(zod.literal("", { message: "Required" })),
    "profile-image": zod
      .instanceof(File)
      .refine((file) => acceptedMimeTypes.includes(file.type), {
        message: "Invalid file type. Only JPEG and PNG are allowed.",
      })
      .refine((file) => file.size <= maxImageSize, {
        message: `File is too large. Maximum size is ${maxImageSize / (1024 * 1024)} MB.`,
      })
      .or(zod.literal("", { message: "Required" })),
    bcel_hrm: zod.any(),
    is_deleted: zod.any(),
    is_active: zod.any(),
    is_superadmin: zod.any(),
  })
  .strict()
  .refine((data) => data.password === data["re-password"], {
    message: "Password don't match",
    path: ["re-password"],
  });

export const updatedUserSchema = zod
  .object({
    email: zod
      .string()
      .email()
      .min(1)
      .trim()
      .or(zod.literal("", { message: "Required" })),
    username: zod.string().min(1).trim(),
    password: zodPasswordSchema.or(zod.literal("", { message: "Required" })),
    "re-password": zod.string(),
    groups: zod
      .array(zod.record(zod.any(), { message: "Required" }))
      .or(zod.literal("", { message: "Required" })),
    roles: zod
      .array(zod.record(zod.any(), { message: "Required" }))
      .or(zod.literal("", { message: "Required" })),
    "profile-image": zod
      .instanceof(File)
      .refine((file) => acceptedMimeTypes.includes(file.type), {
        message: "Invalid file type. Only JPEG and PNG are allowed.",
      })
      .refine((file) => file.size <= maxImageSize, {
        message: `File is too large. Maximum size is ${maxImageSize / (1024 * 1024)} MB.`,
      })
      .or(zod.literal("", { message: "Required" })),
    bcel_hrm: zod.any(),
    is_deleted: zod.any(),
    is_active: zod.any(),
    is_superadmin: zod.any(),
  })
  .strict()
  .refine((data) => data.password === data["re-password"], {
    message: "Password don't match",
    path: ["re-password"],
  });
