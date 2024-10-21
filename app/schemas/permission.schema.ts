import zod from "zod";

export const createPermissionSchema = zod.object({
  name: zod.string().min(1).trim(),
  description: zod
    .string()
    .min(1)
    .trim()
    .or(zod.literal("", { message: "Required" })),
});

export const updatePermissionSchema = zod.object({
  name: zod.string().min(1).trim(),
  description: zod
    .string()
    .min(1)
    .trim()
    .or(zod.literal("", { message: "Required" })),
});
