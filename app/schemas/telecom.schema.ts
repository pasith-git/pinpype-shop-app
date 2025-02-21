import zod from "zod";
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

export const telecomSearchingDataSchema = zod.object({
  telecom_provider: objectSchema.and(nonFalsySchema),
  telecom_date: zod
    .array(zod.any().and(nonFalsySchema), { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })
    .min(2, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" })
    .and(nonFalsySchema),
  telecom_type: zod.string().and(nonFalsySchema),
  telecom_status: zod.string().and(nonFalsySchema),
});
