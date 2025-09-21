import zod from "zod";

export const createOrderSchema = zod
  .object({
    order_id: zodNonFalsyString(),
    description: zodNonFalsyString().or(allowedEmptySchema),
    received_amount: zod
      .number({ message: "*required" })
      .or(zod.literal(null, { message: "*required" })),
    status: zod.record(zod.any(), { message: "*required" }),
    payment_type: zod.record(zod.any(), { message: "*required" }),
    table: zod.any(),
    order_details: zod
      .record(zod.any(), { message: "*required" })
      .refine((val) => Object.keys(val).length > 0, {
        message: "*required",
      }),
  })

  .strict();

export const updateOrderSchema = zod
  .object({
    order_id: zodNonFalsyString(),
    description: zodNonFalsyString().or(allowedEmptySchema),
    received_amount: zod
      .number({ message: "*required" })
      .or(zod.literal(null, { message: "*required" })),
    table: zod.any(),
    status: zod.any(),
    payment_type: zod.any(),
    order_details: zod.any(),
  })
  .strict();
