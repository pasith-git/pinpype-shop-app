import type DataTable from "./dataTable.model";

export default interface LoanDepartment extends DataTable {
  id: number;
  name: string;
  code: string;
  description?: string;
  created_at: Date;
  updated_at: Date;
  readable_created_at?: string;
  readable_updated_at?: string;
  is_deleted?: boolean;
}
