import z from "zod";

export const createToDoSchema = z.object({
  title: z.string().min(1, { message: "*required" }).trim(),
  context: z.string().min(1, { message: "*required" }).trim(),
});
