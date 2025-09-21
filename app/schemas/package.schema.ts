import zod from "zod";

export const buyPackageSchema = zod
  .object({
    description: zod.string().or(zod.literal("", { message: "*required" })),
    sender: zod.record(zod.any()).and(nonFalsySchema),
  })

  .strict();
