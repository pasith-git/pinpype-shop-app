import zod from "zod";
import { decimalSchemaNumber } from "~/utils/zodSchema";

export const createdLoanApprovalSchema = zod
  .object({
    // approve_completed_date: zod.any().or(zod.literal("", { message: "Required" })),
    // comment: zod.string().trim().min(1).or(zod.literal("")),
    // title: zod.string().trim().min(1).max(100).or(zod.literal("")),
    // approved_by: zod.record(zod.any(), { message: "Required" }),
    // status: zod.record(zod.any(), { message: "Required" }),
    loan: zod.record(zod.any(), { message: "Required" }),
    loan_progress_type: zod.record(zod.any(), { message: "Required" }),
    // document_file: zod.instanceof(File).or(zod.literal("")),
    sent_by: zod.record(zod.any(), { message: "Required" }),
  })
  .strict();

export const updatedLoanApprovalSchema = zod
  .object({
    // approve_completed_date: zod.any().or(zod.literal("", { message: "Required" })),
    // comment: zod.string().trim().min(1).or(zod.literal("")),
    // title: zod.string().trim().min(1).max(100).or(zod.literal("")),
    // approved_by: zod.record(zod.any(), { message: "Required" }),
    // status: zod.record(zod.any(), { message: "Required" }),
    loan: zod.record(zod.any(), { message: "Required" }),
    loan_progress_type: zod.record(zod.any(), { message: "Required" }),
    // document_file: zod.instanceof(File).or(zod.literal("")),
    sent_by: zod.record(zod.any(), { message: "Required" }),
  })
  .strict();

export const commentLoanApprovalSchema = zod.object({
  comment: zod.string().trim().min(1).or(zod.literal("")),
  document_file: zod.instanceof(File).or(zod.literal("")),
});
