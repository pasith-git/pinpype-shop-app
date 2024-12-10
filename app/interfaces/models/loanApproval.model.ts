import type DataTable from "./dataTable.model";
import type Loan from "./loan.model";
import type LoanConsideration from "./loanConsideration.model";
import type LoanProgressType from "./loanProgressType.model";
import type User from "./user.model";

export enum LoanApprovalStatus {
  APPROVED = "APPROVED",
  PENDING = "PENDING",
  REJECTED = "REJECTED",
  REVERTED = "REVERTED",
}

export default interface LoanApproval extends DataTable {
  id: number;
  title?: string;
  file_path?: string;
  status: LoanApprovalStatus;
  comment?: string;
  approve_completed_date?: Date;
  readable_approve_completed_date?: string;
  created_at: Date;
  updated_at: Date;
  readable_created_at?: string;
  readable_updated_at?: string;
  is_deleted?: number;
  approved_by_id: number;
  approved_by: User;
  loan_id: number;
  loan: Loan;
  loan_progress_type_id: number;
  loan_progress_type: LoanProgressType;
  sent_by_id: number;
  sent_by: User;
  original_file_name?: String;
  loan_consideration: LoanConsideration;
}
