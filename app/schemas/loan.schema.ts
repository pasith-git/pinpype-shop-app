import zod from "zod";
import { ReviewType } from "~/interfaces/models/reviewType.model";
import { decimalSchemaNumber } from "~/utils/zodSchema";

export const createdLoanSchema = zod
  .object({
    description: zod.string().min(1).trim().or(zod.literal("")),
    all_task_completed_date: zod.any().or(zod.literal("")),
    document_received_date: zod.any().or(zod.literal("")),
    review_completed_date: zod.any().or(zod.literal("")),
    los_document_number: zod.string().min(1).trim(),
    document_number: zod.any(),
    offered_by: zod.string().min(1).trim().or(zod.literal("")),
    else_offered_by: zod.string().min(1).trim().or(zod.literal("")),
    loan_amount: decimalSchemaNumber,
    loan_target: zod.string().min(1).trim(),
    review_type: zod.record(zod.any()),
    currency: zod.record(zod.any()),
    loan_department: zod.record(zod.any()),
    loan_progress_type: zod.record(zod.any()),
    loan_type: zod.record(zod.any()),
    reported_by: zod.record(zod.any()),
    responsible_by: zod.record(zod.any()),
    result_consideration: zod.record(zod.any()).or(zod.literal(null)).or(zod.literal("")),
  })
  .strict();

export const updatedLoanSchema = zod
  .object({
    description: zod.string().min(1).trim().or(zod.literal("")),
    all_task_completed_date: zod.any().or(zod.literal("")),
    document_received_date: zod.any().or(zod.literal("")),
    review_completed_date: zod.any().or(zod.literal("")),
    los_document_number: zod.string().min(1).trim(),
    document_number: zod.any(),
    offered_by: zod.string().min(1).trim().or(zod.literal("")),
    else_offered_by: zod.string().min(1).trim().or(zod.literal("")),
    loan_amount: decimalSchemaNumber,
    loan_target: zod.string().min(1).trim(),
    review_type: zod.record(zod.any()),
    currency: zod.record(zod.any()).or(zod.literal(null)),
    loan_department: zod.record(zod.any()).or(zod.literal(null)),
    loan_progress_type: zod.record(zod.any()).or(zod.literal(null)),
    loan_type: zod.record(zod.any()).or(zod.literal(null)),
    reported_by: zod.record(zod.any()).or(zod.literal(null)),
    responsible_by: zod.record(zod.any()).or(zod.literal(null)),
    result_consideration: zod.record(zod.any()).or(zod.literal(null)).or(zod.literal("")),
  })
  .strict();
