import type DataTable from "./dataTable.model";
import type { LoanApprovalStatus } from "./loanApproval.model";
import type Role from "./role.model";

export default interface LoanProgressType extends DataTable {
  id: number;
  name: string;
  order_number: number;
  description?: string;
  created_at: Date;
  updated_at: Date;
  readable_created_at?: string;
  readable_updated_at?: string;
  is_deleted?: number;
  is_result?: number;
  approval_status?: LoanApprovalStatus;
  roles?: Role[];
}
