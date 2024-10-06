import zod from "zod";

export const createdGroupchema = zod
  .object({
    name: zod.string().min(1).trim(),
    description: zod.string().min(1).trim().or(zod.literal("")),
    roles: zod.array(zod.record(zod.any())).or(zod.literal("")),
  })
  .strict();

export const updatedGroupSchema = zod
  .object({
    name: zod.string().min(1).trim(),
    description: zod.string().min(1).trim().or(zod.literal("")),
    roles: zod.array(zod.record(zod.any())).or(zod.literal("")),
    "clear-roles": zod.boolean(),
  })
  .strict();
