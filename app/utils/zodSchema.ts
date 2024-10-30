import zod from "zod";
import dayjs from "@/helpers/dayjs.helper";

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

export const decimalSchemaNumber = zod.number().refine(
  (val) => {
    return /^\d{1,13}(\.\d{1,2})?$/.test(val.toFixed(2));
  },
  {
    message: "Invalid decimal format. Must have up to 15 total digits with 2 decimal places.",
  },
);

export const dateFormatSchema = (format: string) =>
  zod.string().refine(
    (val) => {
      return dayjs(val, format, true).isValid();
    },
    {
      message: `Invalid date format. Expected ${format}.`,
    },
  );
