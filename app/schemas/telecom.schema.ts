import zod from "zod";
import { maxExelSize } from "~/constants/feature.constant";
import { arraySchema, nonFalsySchema, objectSchema } from "~/utils/zodSchema";

export const telecomSummaryDownloadSchema = zod.object({
  telecom_provider: objectSchema.and(nonFalsySchema),
  telecom_date: arraySchema,
  telecom_type: zod.string().and(nonFalsySchema),
  telecom_status: zod.string().and(nonFalsySchema),
});

export const telecomUploadComparedFileSchema = zod.object({
  telecom_provider: objectSchema.and(nonFalsySchema),
  compared_file: zod
    .instanceof(File, { message: "*ຕ້ອງປ້ອນໄຟລ໌ຂໍ້ມູນໃຫ້ຖືກຕ້ອງ" })
    .and(nonFalsySchema),
});

export const reconcileFileSchema = zod.object({
  compared_file: zod
    .instanceof(File, { message: "*ຕ້ອງປ້ອນໄຟລ໌ຂໍ້ມູນໃຫ້ຖືກຕ້ອງ" })
    .and(nonFalsySchema),
});

export const telecomCheckingDailySchema = zod.object({
  telecom_provider: objectSchema.and(nonFalsySchema),
  /* telecom_date: arraySchema, */
});

export const telecomComparedFileDailySchema = zod.object({
  telecom_provider: objectSchema.and(nonFalsySchema),
  compared_file: zod
    .instanceof(File, { message: "*ຕ້ອງປ້ອນໄຟລ໌ຂໍ້ມູນໃຫ້ຖືກຕ້ອງ" })
    .and(nonFalsySchema),
});

export const telecomComparedFileFileDailySchema = zod.object({
  telecom_provider_file_1: objectSchema.and(nonFalsySchema),
  compared_file_file_1: zod
    .instanceof(File, { message: "*ຕ້ອງປ້ອນໄຟລ໌ຂໍ້ມູນໃຫ້ຖືກຕ້ອງ" })
    .and(nonFalsySchema),
  telecom_provider_file_2: objectSchema.and(nonFalsySchema),
  compared_file_file_2: zod
    .instanceof(File, { message: "*ຕ້ອງປ້ອນໄຟລ໌ຂໍ້ມູນໃຫ້ຖືກຕ້ອງ" })
    .and(nonFalsySchema),
});

export const telecomCheckingIncorrectDataSchema = zod.object({
  telecom_provider: objectSchema.and(nonFalsySchema),
  telecom_date: zod
    .array(zod.any().and(nonFalsySchema), { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })
    .min(2, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })
    .and(nonFalsySchema),
});

export const telecomCheckingPendingDataSchema = zod.object({
  telecom_provider: objectSchema.and(nonFalsySchema),
});

export const telecomComparedFileFileDailyStandAloneSchema = zod.object({
  compared_file: zod
    .instanceof(File, { message: "*ຕ້ອງປ້ອນໄຟລ໌ຂໍ້ມູນໃຫ້ຖືກຕ້ອງ" })
    .refine(
      (file) => {
        return [".csv", ".xlsx", ".xls"].some((ext) => file.name.toLowerCase().endsWith(ext));
      },
      {
        message: "Invalid file type. Only CSV, XLSX and XLS are allowed.",
      },
    )
    .refine((file) => file.size <= maxExelSize, {
      message: `File is too large. Maximum size is ${maxExelSize / (1024 * 1024)} MB.`,
    }),
});

export const telecomSearchingDataSchema = zod.object({
  telecom_provider: objectSchema.and(nonFalsySchema),
  telecom_date: zod
    .array(zod.any().and(nonFalsySchema), { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })
    .min(2, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })
    .and(nonFalsySchema),
  telecom_type: zod.string().and(nonFalsySchema),
  telecom_status: zod.string().and(nonFalsySchema),
});

export const telecomSearchingRefundedDataSchema = zod.object({
  telecom_provider: objectSchema.and(nonFalsySchema),
  telecom_date: zod
    .array(zod.any().and(nonFalsySchema), { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })
    .min(2, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })
    .and(nonFalsySchema),
  telecom_type: zod.string().and(nonFalsySchema),
});
