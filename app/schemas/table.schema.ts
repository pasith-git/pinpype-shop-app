import zod from "zod";

export const createTableSchema = zod
  .object({
    name: zodNonFalsyString(),
    description: zodNonFalsyString().or(allowedEmptySchema),
  })

  .strict();

export const updateTableSchema = zod
  .object({
    name: zodNonFalsyString(),
    description: zodNonFalsyString().or(allowedEmptySchema),
  })
  .strict();
