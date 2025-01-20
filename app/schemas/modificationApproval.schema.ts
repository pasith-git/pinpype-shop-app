import zod from "zod";
import { nonFalsySchema, noSpacesSchema } from "~/utils/zodSchema";

export const isPendingAccountSchema = zod
  .object({
    is_pending_account: zod.boolean(),
    fccref: zod.string().and(noSpacesSchema).and(nonFalsySchema),
    refund_date: zod.any(),
    fccref_refund: zod.any(),
    avis_file: zod.any(),
    adjust_remark: zod.any(),
  })
  .strict();

export const isNotPendingAccountSchema = zod
  .object({
    is_pending_account: zod.boolean().or(zod.literal("")).optional(),
    fccref: zod.string().and(noSpacesSchema).and(nonFalsySchema),
    refund_date: zod.any(),
    fccref_refund: zod.string().and(noSpacesSchema).and(nonFalsySchema),
    avis_file: zod.instanceof(File, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" }).and(nonFalsySchema),
    adjust_remark: zod.string().or(zod.literal("")),
  })
  .strict();
