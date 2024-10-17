import zod from "zod";
import { acceptedMimeTypes, dateStr, maxSize } from "@/constants/feature.constant";
import { dateFormatSchema, decimalSchemaNumber } from "~/utils/zodSchema";
import { ReviewType } from "~/interfaces/models/reviewType.model";

export const createdLoanSchema = zod
  .object({
    description: zod.string().min(1).trim().or(zod.literal("")),
    all_task_completed_date: dateFormatSchema(dateStr.dbDatetimeWithoutSecond).or(zod.literal("")),
    document_received_date: dateFormatSchema(dateStr.dbDatetimeWithoutSecond).or(zod.literal("")),
    review_completed_date: dateFormatSchema(dateStr.dbDatetimeWithoutSecond).or(zod.literal("")),
    los_document_number: zod.string().min(1).trim(),
    offered_by: zod.string().min(1).trim().or(zod.literal("")),
    else_offered_by: zod.string().min(1).trim().or(zod.literal("")),
    loan_amount: decimalSchemaNumber,
    loan_target: zod.string().min(1).trim(),
    review_type: zod.nativeEnum(ReviewType),
    is_deleted: zod.boolean().or(zod.literal("")),
    currency: zod.record(zod.any()).or(zod.literal(null)),
    loan_progress_type: zod.record(zod.any()).or(zod.literal(null)),
    loan_type: zod.record(zod.any()).or(zod.literal(null)),
    reported_by: zod.record(zod.any()).or(zod.literal(null)),
    responsible_by: zod.record(zod.any()).or(zod.literal(null)),
    result_consideration: zod.record(zod.any()).or(zod.literal(null)),
  })
  .strict();

export const updatedLoanSchema = zod
  .object({
    description: zod.string().min(1).trim().or(zod.literal("")),
    all_task_completed_date: dateFormatSchema(dateStr.dbDatetimeWithoutSecond).or(zod.literal("")),
    document_received_date: dateFormatSchema(dateStr.dbDatetimeWithoutSecond).or(zod.literal("")),
    review_completed_date: dateFormatSchema(dateStr.dbDatetimeWithoutSecond).or(zod.literal("")),
    los_document_number: zod.string().min(1).trim(),
    offered_by: zod.string().min(1).trim().or(zod.literal("")),
    else_offered_by: zod.string().min(1).trim().or(zod.literal("")),
    loan_amount: decimalSchemaNumber,
    loan_target: zod.string().min(1).trim(),
    review_type: zod.nativeEnum(ReviewType),
    is_deleted: zod.boolean().or(zod.literal("")),
    currency: zod.record(zod.any()).or(zod.literal(null)),
    loan_progress_type: zod.record(zod.any()).or(zod.literal(null)),
    loan_type: zod.record(zod.any()).or(zod.literal(null)),
    reported_by: zod.record(zod.any()).or(zod.literal(null)),
    responsible_by: zod.record(zod.any()).or(zod.literal(null)),
    result_consideration: zod.record(zod.any()).or(zod.literal(null)),
  })
  .strict();
