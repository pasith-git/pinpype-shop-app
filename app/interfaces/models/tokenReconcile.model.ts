import type DataTable from "./dataTable.model";
import type { TelecomReconcile } from "./telecom.model";

export default interface TokenReconcile extends DataTable {
  id: number;
  token_id: string;
  user_id: number;
  type: string;
  provider_name: string;
  file_name?: string;
  status: string;
  is_deleted: number;
  updated_at: Date;
  created_at: Date;
  readable_created_at?: string;
  readable_updated_at?: string;
  total_count: number;
  total_amount: number;
  telecom_reconciles: TelecomReconcile[];
}
