import zod from "zod";
import { zodPathSchema } from "~/utils/zodSchema";

export const invitingUserSchema = zod
  .object({
    email: zodString.email().and(nonFalsySchema),
    roles: arraySchema,
  })
  .strict();

export const removingUserSchema = zod
  .object({
    email: zodString.email().and(nonFalsySchema),
  })
  .strict();
