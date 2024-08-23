import z from "zod";

export const createUserSchema = z.object({
  username: z.string().min(1).trim(),
  firstName: z.string().min(1).trim(),
  lastName: z.string().min(1).trim(),
  country: z.string().min(1).trim(),
  birthDate: z.any()
});
