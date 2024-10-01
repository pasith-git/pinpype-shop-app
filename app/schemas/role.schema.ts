import zod from "zod";

export const createRoleSchema = zod
  .object({
    name: zod.string().min(1).trim(),
    description: zod.string().min(1).trim().or(zod.literal("")),
    permissions: zod.array(zod.record(zod.any())).or(zod.literal("")),
  })
  .strict();

export const updateRoleSchema = zod
  .object({
    name: zod.string().min(1).trim(),
    description: zod.string().min(1).trim().or(zod.literal("")),
    permissions: zod.array(zod.record(zod.any())).or(zod.literal("")),
    "clear-permissions": zod.boolean(),
  })
  .strict();
