import type DataTable from "./dataTable.model";

export default interface Role extends DataTable {
  id: number;
  name: string;
  description?: string;
  updated_at: Date;
  created_at: Date;
  readable_created_at?: string;
  readable_updated_at?: string;
}

export enum RoleSystem {
  GOD = "GOD",
  SUPERADMIN = "SUPERADMIN",
  CORPORATOR = "CORPORATOR",
  COORDINATOR = "COORDINATOR",
  TELLER = "TELLER",
}
