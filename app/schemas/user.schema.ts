import zod from "zod";
import { acceptedMimeTypes, maxSize } from "~/app/constants/feature.constant";
import { zodPasswordSchema } from "~/app/utils/zodSchema";

export const createdUserchema = zod
  .object({
    email: zod.string().email().min(1).trim(),
    username: zod.string().min(1).trim(),
    password: zodPasswordSchema,
    "re-password": zod.string(),
    groups: zod.array(zod.record(zod.any())).or(zod.literal("")),
    roles: zod.array(zod.record(zod.any())).or(zod.literal("")),
    "profile-image": zod
      .instanceof(File)
      .refine((file) => acceptedMimeTypes.includes(file.type), {
        message: "Invalid file type. Only JPEG and PNG are allowed.",
      })
      .refine((file) => file.size <= maxSize, {
        message: `File is too large. Maximum size is ${maxSize / (1024 * 1024)} MB.`,
      })
      .or(zod.literal("")),
  })
  .strict()
  .refine((data) => data.password === data["re-password"], {
    message: "Password don't match",
    path: ["re-password"],
  });

export const updatedUserSchema = zod
  .object({
    email: zod.string().email().min(1).trim(),
    username: zod.string().min(1).trim(),
    password: zodPasswordSchema.or(zod.literal("")),
    "re-password": zod.string(),
    groups: zod.array(zod.record(zod.any())).or(zod.literal("")),
    "clear-groups": zod.boolean(),
    roles: zod.array(zod.record(zod.any())).or(zod.literal("")),
    "clear-roles": zod.boolean(),
    "profile-image": zod
      .instanceof(File)
      .refine((file) => acceptedMimeTypes.includes(file.type), {
        message: "Invalid file type. Only JPEG and PNG are allowed.",
      })
      .refine((file) => file.size <= maxSize, {
        message: `File is too large. Maximum size is ${maxSize / (1024 * 1024)} MB.`,
      })
      .or(zod.literal("")),
  })
  .strict()
  .refine((data) => data.password === data["re-password"], {
    message: "Password don't match",
    path: ["re-password"],
  });
