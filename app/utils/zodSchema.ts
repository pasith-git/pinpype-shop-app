import dayjs from "@/helpers/dayjs.helper";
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

export const zodWebsiteSchema = zod
  .string()
  .regex(/^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(\/[^\s]*)?$/, {
    message: "Website is invalid",
  });

export const zodPathSchema = zod.string().regex(/^\/[a-zA-Z0-9/_-]+(\?[a-zA-Z0-9=&_-]*)?$/, {
  message: "Path is invalid",
});

export const decimalSchemaNumber = zod.number({ message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" }).refine(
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

export const nonFalsySchema = zod.custom(
  (val) => {
    return !!val;
  },
  {
    message: "*ຕ້ອງປ້ອນຂໍ້ມູນ",
  },
);

export const noSpacesSchema = zod.string().refine((val) => val.trim() !== "", {
  message: "*ຕ້ອງປ້ອນຂໍ້ມູນ",
});

export const arraySchema = zod
  .array(zod.any().and(nonFalsySchema), { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })
  .min(1, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })
  .refine((val) => Array.isArray(val), { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" });

export const objectSchema = zod.record(zod.any(), { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" });
