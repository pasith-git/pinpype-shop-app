import zod from "zod";
import { ReviewType } from "~/interfaces/models/reviewType.model";
import { decimalSchemaNumber } from "~/utils/zodSchema";

export const createdLoanSchema = zod
  .object({
    description: zod
      .string()
      .min(1)
      .trim()
      .or(zod.literal("", { message: "Required" })),
    all_task_completed_date: zod.any().or(zod.literal("", { message: "Required" })),
    document_received_date: zod.any().or(zod.literal("", { message: "Required" })),
    review_completed_date: zod.any().or(zod.literal("", { message: "Required" })),
    los_document_number: zod.string().min(1).trim(),
    document_number: zod.any(),
    document_file: zod.instanceof(File).or(zod.literal("")),
    offered_by: zod
      .string()
      .min(1)
      .trim()
      .or(zod.literal("", { message: "Required" })),
    else_offered_by: zod
      .string()
      .min(1)
      .trim()
      .or(zod.literal("", { message: "Required" })),
    loan_amount: decimalSchemaNumber,
    loan_target: zod.string().min(1).trim(),
    review_type: zod.record(zod.any(), { message: "Required" }),
    currency: zod.record(zod.any(), { message: "Required" }),
    loan_department: zod.record(zod.any(), { message: "Required" }),
    // loan_progress_type: zod.record(zod.any(), { message: "Required" }),
    loan_type: zod.record(zod.any(), { message: "Required" }),
    reported_by: zod.record(zod.any(), { message: "Required" }),
    responsible_by: zod.record(zod.any(), { message: "Required" }),
    // permission: zod.any(),
    // result_consideration: zod.record(zod.any(), { message: "Required" }),
    // .or(zod.literal(null, { message: "Required" }))
    // .or(zod.literal("", { message: "Required" })),
  })
  .strict();

export const updatedLoanSchema = zod
  .object({
    description: zod
      .string()
      .min(1)
      .trim()
      .or(zod.literal("", { message: "Required" })),
    all_task_completed_date: zod.any().or(zod.literal("", { message: "Required" })),
    document_received_date: zod.any().or(zod.literal("", { message: "Required" })),
    review_completed_date: zod.any().or(zod.literal("", { message: "Required" })),
    los_document_number: zod.string().min(1).trim(),
    document_number: zod.any(),
    document_file: zod.instanceof(File).or(zod.literal("")),
    offered_by: zod
      .string()
      .min(1)
      .trim()
      .or(zod.literal("", { message: "Required" })),
    else_offered_by: zod
      .string()
      .min(1)
      .trim()
      .or(zod.literal("", { message: "Required" })),
    loan_amount: decimalSchemaNumber,
    loan_target: zod.string().min(1).trim(),
    review_type: zod.record(zod.any(), { message: "Required" }),
    currency: zod
      .record(zod.any(), { message: "Required" })
      .or(zod.literal(null, { message: "Required" })),
    loan_department: zod
      .record(zod.any(), { message: "Required" })
      .or(zod.literal(null, { message: "Required" })),
    // loan_progress_type: zod
    //   .record(zod.any(), { message: "Required" })
    //   .or(zod.literal(null, { message: "Required" })),
    loan_type: zod
      .record(zod.any(), { message: "Required" })
      .or(zod.literal(null, { message: "Required" })),
    reported_by: zod
      .record(zod.any(), { message: "Required" })
      .or(zod.literal(null, { message: "Required" })),
    responsible_by: zod
      .record(zod.any(), { message: "Required" })
      .or(zod.literal(null, { message: "Required" })),
    // permission: zod.any(),
    // result_consideration: zod
    //   .record(zod.any())
    //   .or(zod.literal(null, { message: "Required" }))
    //   .or(zod.literal("", { message: "Required" })),
  })
  .strict();
