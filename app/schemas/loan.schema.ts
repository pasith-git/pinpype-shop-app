import zod from "zod";
import { dateStr } from "~/constants/feature.constant";
import { ReviewType } from "~/interfaces/models/reviewType.model";

export const createdLoanSchema = zod
  .object({
    los_document_number: zod.string().min(1).max(100).trim(),
    description: zod.string().min(1).trim().or(zod.literal("")),
    offered_by: zod.string().min(1).trim().or(zod.literal("")),
    else_offered_by: zod.string().min(1).trim().or(zod.literal("")),
    review_type: zod.nativeEnum(ReviewType),
    loan_amount: decimalSchemaNumber,
    loan_target: zod.string().min(1).trim(),
    review_completed_date: dateFormatSchema(dateStr.dbDatetimeWithoutSec).or(zod.literal("")),
    all_task_completed_date: dateFormatSchema(dateStr.dbDatetimeWithoutSec).or(zod.literal("")),
    document_received_date: dateFormatSchema(dateStr.dbDatetimeWithoutSec).or(zod.literal("")),
    is_deleted: zod.boolean().or(zod.literal("")),
    file: zod.instanceof(File).or(zod.literal("")),
    currency: zod.array(zod.record(zod.any())),
    loan_department: zod.array(zod.record(zod.any())),
    loan_progress_type: zod.array(zod.record(zod.any())),
    loan_type: zod.array(zod.record(zod.any())),
    reported_by: zod.array(zod.record(zod.any())),
    reposible_by: zod.array(zod.record(zod.any())),
    result_consideration: zod.array(zod.record(zod.any())),
  })
  .strict();

export const updatedLoanSchem = zod
  .object({
    los_document_number: zod.string().min(1).max(100).trim(),
    description: zod.string().min(1).trim().or(zod.literal("")),
    offered_by: zod.string().min(1).trim().or(zod.literal("")),
    else_offered_by: zod.string().min(1).trim().or(zod.literal("")),
    review_type: zod.nativeEnum(ReviewType),
    loan_amount: decimalSchemaNumber,
    loan_target: zod.string().min(1).trim(),
    review_completed_date: dateFormatSchema(dateStr.dbDatetimeWithoutSec).or(zod.literal("")),
    all_task_completed_date: dateFormatSchema(dateStr.dbDatetimeWithoutSec).or(zod.literal("")),
    document_received_date: dateFormatSchema(dateStr.dbDatetimeWithoutSec).or(zod.literal("")),
    is_deleted: zod.boolean().or(zod.literal("")),
    file: zod.instanceof(File).or(zod.literal("")),
    currency: zod.array(zod.record(zod.any())),
    loan_department: zod.array(zod.record(zod.any())),
    loan_progress_type: zod.array(zod.record(zod.any())),
    loan_type: zod.array(zod.record(zod.any())),
    reported_by: zod.array(zod.record(zod.any())),
    reposible_by: zod.array(zod.record(zod.any())),
    result_consideration: zod.array(zod.record(zod.any())),
  })
  .strict();
