import dayjs from "@/helpers/dayjs.helper";
import zod from "zod";

export const zodString = zod.string().trim().min(1, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" });

export const zodPasswordSchema = zod
  .string()
  .min(8, "*ລະຫັດຜ່ານຕ້ອງບໍ່ຕ່ຳກວ່າ 8 ຕົວອັກສອນ")
  .refine((value) => /.*[A-Z].*/.test(value), {
    message: "*ລະຫັດຜ່ານຕ້ອງປະກອບດ້ວຍຕົວອັກສອນໃຫຍ່ ຢ່າງໜ້ອຍ 1 ຕົວ",
  })
  .refine((value) => /.*[a-z].*/.test(value), {
    message: "*ລະຫັດຜ່ານຕ້ອງປະກອບດ້ວຍຕົວອັກສອນນ້ອຍ ຢ່າງໜ້ອຍ 1 ຕົວ",
  })
  .refine((value) => /.*\d.*/.test(value), {
    message: "*ລະຫັດຜ່ານຕ້ອງປະກອບດ້ວຍຕົວເລກ ຢ່າງໜ້ອຍ 1 ຕົວ",
  })
  .refine((value) => /.*[!@#$%^&*(),.?":{}|<>].*/.test(value), {
    message: `*ລະຫັດຜ່ານຕ້ອງປະກອບດ້ວຍຕົວອັກສອນພິເສດ *[!@#$%^&*(),.?":{}|<> ຢ່າງໜ້ອຍ 1 ຕົວ`,
  });

export const passwordRules = [
  { name: "minEight", rule: /^.{8,}$/, message: "ລະຫັດຜ່ານຕ້ອງບໍ່ຕ່ຳກວ່າ 8 ຕົວອັກສອນ" },
  {
    name: "minSmallCharacterOne",
    rule: /.*[A-Z].*/,
    message: "ລະຫັດຜ່ານຕ້ອງປະກອບດ້ວຍຕົວອັກສອນໃຫຍ່ ຢ່າງໜ້ອຍ 1 ຕົວ",
  },
  {
    name: "minCaptitalCharacterOne",
    rule: /.*[a-z].*/,
    message: "ລະຫັດຜ່ານຕ້ອງປະກອບດ້ວຍຕົວອັກສອນນ້ອຍ ຢ່າງໜ້ອຍ 1 ຕົວ",
  },
  { name: "minNumberOne", rule: /.*\d.*/, message: "ລະຫັດຜ່ານຕ້ອງປະກອບດ້ວຍຕົວເລກ ຢ່າງໜ້ອຍ 1 ຕົວ" },
  {
    name: "minSymbolOne",
    rule: /.*[!@#$%^&*(),.?":{}|<>].*/,
    message: `ລະຫັດຜ່ານຕ້ອງປະກອບດ້ວຍຕົວອັກສອນພິເສດ *[!@#$%^&*(),.?":{}|<> ຢ່າງໜ້ອຍ 1 ຕົວ`,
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

export const allowedEmptySchema = zod.literal("", { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" });

export const noSpacesSchema = zod.string().refine((val) => val.trim() !== "", {
  message: "*ຕ້ອງປ້ອນຂໍ້ມູນ",
});

export const arraySchema = zod
  .array(zod.any().and(nonFalsySchema), { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })
  .min(1, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })
  .refine((val) => Array.isArray(val), { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" });

export const objectSchema = zod.record(zod.any(), { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" });
