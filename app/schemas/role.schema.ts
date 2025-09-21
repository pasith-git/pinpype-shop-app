import zod from "zod";

export const createRoleSchema = zod
  .object({
    name: zodNonFalsyString(),
    description: zodNonFalsyString().or(allowedEmptySchema),
  })
  .strict();

export const updateRoleSchema = zod
  .object({
    name: zodNonFalsyString(),
    description: zodNonFalsyString().or(allowedEmptySchema),
  })
  .strict();
