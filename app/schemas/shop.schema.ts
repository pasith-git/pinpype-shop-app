import zod from "zod";

export const createShopSchema = zod
  .object({
    name: zodNonFalsyString(),
    type: zod.record(zod.any()).refine(
      (v) => {
        return Object.keys(v).length > 0;
      },
      { message: "*required" },
    ),
    status: zod.record(zod.any()).refine(
      (v) => {
        return Object.keys(v).length > 0;
      },
      { message: "*required" },
    ),
  })

  .strict();

export const updateShopSchema = zod
  .object({
    name: zodNonFalsyString(),
    type: zod.record(zod.any()).refine(
      (v) => {
        return Object.keys(v).length > 0;
      },
      { message: "*required" },
    ),
    status: zod.record(zod.any()).refine(
      (v) => {
        return Object.keys(v).length > 0;
      },
      { message: "*required" },
    ),
  })
  .strict();
