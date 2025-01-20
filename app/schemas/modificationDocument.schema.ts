import zod from "zod";
import {
  decimalSchemaNumber,
  nonFalsySchema,
  noSpacesSchema,
  objectSchema,
} from "~/utils/zodSchema";

export const createdMenuSchema = zod
  .object({
    provider_group: objectSchema.and(nonFalsySchema),
    provider_code: objectSchema.and(nonFalsySchema),
    fccref: zod.string().and(noSpacesSchema).and(nonFalsySchema),
    consumer_no: zod.string().and(noSpacesSchema).and(nonFalsySchema),
    document_received_from_branch: objectSchema.and(nonFalsySchema),
    document_received_from_teller: zod.string().and(noSpacesSchema).and(nonFalsySchema),
    operated_date: zod.any().and(nonFalsySchema),
    customer_fill_form_date: zod.any().and(nonFalsySchema),
    document_received_date: zod.any().and(nonFalsySchema),
    amount: decimalSchemaNumber.and(nonFalsySchema),
    fee_ref: zod.string().and(noSpacesSchema).or(zod.literal("")),
    is_cost_fee: zod.boolean(),
    adjust_options: objectSchema.and(nonFalsySchema),
    remark: zod.string().and(noSpacesSchema).or(zod.literal("")),
    document_file: zod.instanceof(File, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" }).and(nonFalsySchema),
  })
  .strict();

export const updatedMenuSchema = zod
  .object({
    provider_group: objectSchema.and(nonFalsySchema),
    provider_code: objectSchema.and(nonFalsySchema),
    fccref: zod.string().and(noSpacesSchema).and(nonFalsySchema),
    consumer_no: zod.string().and(noSpacesSchema).and(nonFalsySchema),
    document_received_from_branch: objectSchema.and(nonFalsySchema),
    document_received_from_teller: zod.string().and(noSpacesSchema).and(nonFalsySchema),
    operated_date: zod.any().and(nonFalsySchema),
    customer_fill_form_date: zod.any().and(nonFalsySchema),
    document_received_date: zod.any().and(nonFalsySchema),
    amount: decimalSchemaNumber.and(nonFalsySchema),
    fee_ref: zod.string().and(noSpacesSchema).or(zod.literal("")),
    is_cost_fee: zod.boolean(),
    adjust_options: objectSchema.and(nonFalsySchema),
    remark: zod.string().and(noSpacesSchema).or(zod.literal("")),
    document_file: zod.instanceof(File, { message: "*ຕ້ອງປ້ອນຂໍ້ມູນ" }).and(nonFalsySchema),
  })
  .strict();
