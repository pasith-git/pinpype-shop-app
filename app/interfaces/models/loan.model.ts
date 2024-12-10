import type Currency from "./currency.model";
import type DataTable from "./dataTable.model";
import type LoanApproval from "./loanApproval.model";
import type LoanConsideration from "./loanConsideration.model";
import type LoanDepartment from "./loanDepartment.model";
import type { LoanPermissionType } from "./LoanPermissionType";
import type LoanProgressType from "./loanProgressType.model";
import type LoanType from "./loanType.model";
import type { ReviewType } from "./reviewType.model";
import type User from "./user.model";

export default interface Loan extends DataTable {
  id: number;
  document_number: string;
  los_document_number: string;
  description?: string;
  all_task_completed_date?: Date;
  readable_all_task_completed_date?: string;
  document_received_date?: Date;
  readable_document_received_date?: string;
  review_completed_date?: Date;
  readable_review_completed_date?: string;
  review_type: ReviewType;
  loan_permission_type?: LoanPermissionType;
  offered_by?: string;
  else_offered_by?: string;
  file_path?: string;
  loan_amount: number;
  readable_loan_amount: string;
  loan_target: string;
  is_deleted?: number;
  created_at: Date;
  updated_at: Date;
  readable_created_at?: string;
  readable_updated_at?: string;
  currency_id: number;
  loan_type_id: number;
  loan_department_id: number;
  loan_progress_type_id: number;
  result_consideration_id?: number;
  reported_by_id: number;
  responsible_by_id: number;
  currency: Currency;
  loan_type: LoanType;
  loan_department: LoanDepartment;
  reported_by: User;
  responsible_by: User;
  loan_progress_type: LoanProgressType;
  result_consideration?: LoanProgressType;
  loan_approvals?: LoanApproval[];
  readable_loan_deparment_name_with_code?: string;
  show_loan_approval_progresses?: string;
  show_loan_approval_details?: string;
  send_loan_approval_progresses?: string;

  //additional

  latest_loan_approval?: LoanApproval | null;
  result_loan_approval?: LoanApproval | null;
}
