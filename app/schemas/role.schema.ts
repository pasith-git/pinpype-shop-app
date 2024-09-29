import zod from "zod";

export const createRoleSchema = zod.object({
  name: zod.string().min(1).trim(),
  description: zod.string().min(1).trim().or(zod.literal("")),
});

export const updateRoleSchema = zod.object({
  name: zod.string().min(1).trim(),
  description: zod.string().min(1).trim().or(zod.literal("")),
});
