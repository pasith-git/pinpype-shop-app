import zod from "zod";

export const zodPasswordSchema = zod
  .string()
  .min(8, "Password must be at least 8 characters long")
  .refine((value) => /.*[A-Z].*/.test(value), {
    message: "Password must contain at least one uppercase letter",
  })
  .refine((value) => /.*[a-z].*/.test(value), {
    message: "Password must contain at least one lowercase letter",
  })
  .refine((value) => /.*\d.*/.test(value), {
    message: "Password must contain at least one digit",
  })
  .refine((value) => /.*[!@#$%^&*(),.?":{}|<>].*/.test(value), {
    message: "Password must contain at least one special character",
  });

export const zodPathSchema = zod.string().regex(/^\/[a-zA-Z0-9/_-]+(\?[a-zA-Z0-9=&_-]*)?$/, {
  message: "Path is invalid",
});
