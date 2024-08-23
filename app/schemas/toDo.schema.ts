import z from "zod";

export const createToDoSchema = z.object({
  title: z.string().min(1).trim(),
  context: z.string().min(1).trim()
});
