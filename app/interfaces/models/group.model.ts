import type DataTable from "./dataTable.model";
import type Role from "./role.model";

export default interface Group extends DataTable {
  id: number;
  name: string;
  description?: string;
  updated_at: Date;
  created_at: Date;
  readable_created_at?: string;
  readable_updated_at?: string;
  roles?: Role[];
}
