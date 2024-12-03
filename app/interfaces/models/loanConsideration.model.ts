import type DataTable from "./dataTable.model";
import type { LoanApprovalStatus } from "./loanApproval.model";

export default interface LoanConsideration extends DataTable {
  id: number;
  status: LoanApprovalStatus;
  comment?: string;
  operated_id?: number;
  loan_approval_id?: number;
  created_at: Date;
  updated_at: Date;
  readable_created_at?: string;
  readable_updated_at?: string;
}
