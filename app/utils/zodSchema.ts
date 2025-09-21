import dayjs from "@/helpers/dayjs.helper";
import zod from "zod";

export const zodNumber = () => zod.number().min(1).max(99999999999);

export const zodString = zod.string().trim().min(1, { message: "*required" });

export const zodPasswordSchema = zod
  .string()
  .min(8, "*Password must be at least 8 characters long")
  .refine((value) => /.*[A-Z].*/.test(value), {
    message: "*Password must contain at least 1 uppercase letter",
  })
  .refine((value) => /.*[a-z].*/.test(value), {
    message: "*Password must contain at least 1 lowercase letter",
  })
  .refine((value) => /.*\d.*/.test(value), {
    message: "*Password must contain at least 1 number",
  })
  .refine((value) => /.*[!@#$%^&*(),.?":{}|<>].*/.test(value), {
    message: `*Password must contain at least 1 special character [!@#$%^&*(),.?":{}|<>]`,
  });

export const passwordRules = [
  { name: "minEight", rule: /^.{8,}$/, message: "Password must be at least 8 characters long" },
  {
    name: "minUppercaseOne",
    rule: /.*[A-Z].*/,
    message: "Password must contain at least 1 uppercase letter",
  },
  {
    name: "minLowercaseOne",
    rule: /.*[a-z].*/,
    message: "Password must contain at least 1 lowercase letter",
  },
  {
    name: "minNumberOne",
    rule: /.*\d.*/,
    message: "Password must contain at least 1 number",
  },
  {
    name: "minSymbolOne",
    rule: /.*[!@#$%^&*(),.?":{}|<>].*/,
    message: 'Password must contain at least 1 special character [!@#$%^&*(),.?":{}|<>]',
  },
];

export const zodWebsiteSchema = zod
  .string()
  .regex(/^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(\/[^\s]*)?$/, {
    message: "Website is invalid",
  });

export const zodPathSchema = zod.string().regex(/^\/[a-zA-Z0-9/_-]+(\?[a-zA-Z0-9=&_-]*)?$/, {
  message: "Path is invalid",
});

export const decimalSchemaNumber = zodNumber().refine(
  (val) => /^\d{1,13}(\.\d{1,2})?$/.test(val.toFixed(2)),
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

export const nonFalsySchema = zod.custom<unknown>(
  (val) => {
    if (!val) return false;

    if (Array.isArray(val) && val.length === 0) return false;

    if (
      typeof val === "object" &&
      val !== null &&
      !Array.isArray(val) &&
      Object.keys(val).length === 0
    ) {
      return false;
    }

    return true;
  },
  {
    message: "*required",
  },
);

export const allowedEmptySchema = zod.union([zod.literal(""), zod.null(), zod.undefined()], {
  message: "*required",
});

export const noSpacesSchema = zod.string().refine((val) => val.trim() !== "", {
  message: "*required",
});

export const arraySchema = zod
  .array(zod.any().and(nonFalsySchema), { message: "*required" })
  .min(1, { message: "*required" })
  .refine((val) => Array.isArray(val), { message: "*required" });

export const objectSchema = zod.record(zod.any({ message: "*required" }), { message: "*required" });

export const nonFalsySchemaCheck = (val: any) => {
  if (!val) return false;
  if (Array.isArray(val)) return val.length > 0;
  if (typeof val === "object" && !(val instanceof Date) && !(val instanceof File)) {
    return Object.keys(val).length > 0;
  }
  return true;
};

export const zodNonFalsyString = () =>
  zod
    .string()
    .trim()
    .min(1, { message: "*required" })
    .refine(nonFalsySchemaCheck, { message: "*required" });
