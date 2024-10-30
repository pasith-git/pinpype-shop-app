import type DataTable from "./dataTable.model";

export default interface Permission extends DataTable {
  id: number;
  name: string;
  description?: string;
  updated_at: Date;
  created_at: Date;
  readable_created_at?: string;
  readable_updated_at?: string;
}

export enum PermissionSystem {}

export enum LoanPermission {
  COMMITTEE = "COMMITTEE",
  NON_COMMITTEE = "NON-COMMITTEE",
}
