import zod from "zod";
import { zodPathSchema } from "~/utils/zodSchema";

export const createdMenuSchema = zod
  .object({
    title: zodNonFalsyString(),
    url: zodPathSchema.or(allowedEmptySchema),
    icon: zodNonFalsyString().or(allowedEmptySchema),
    order_number: zodNumber().or(allowedEmptySchema),
    parent_menu: objectSchema.or(allowedEmptySchema),
    role: objectSchema.or(allowedEmptySchema),
    is_active: zod.any(),
  })
  .strict();

export const updatedMenuSchema = zod
  .object({
    title: zodNonFalsyString(),
    url: zodPathSchema.or(allowedEmptySchema),
    icon: zodNonFalsyString().or(allowedEmptySchema),
    order_number: zodNumber().or(allowedEmptySchema),
    parent_menu: objectSchema.or(allowedEmptySchema),
    role: objectSchema.or(allowedEmptySchema),
    is_active: zod.any(),
  })
  .strict();
