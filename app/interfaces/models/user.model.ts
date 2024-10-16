import type DataTable from "./dataTable.model";
import type Group from "./group.model";
import type Role from "./role.model";

export default interface User extends DataTable {
  id: number;
  username: string;
  email: string;
  department: string;
  created_at: Date;
  updated_at: Date;
  readable_created_at?: string;
  readable_updated_at?: string;
  permission_names?: string[];
  role_names?: string[];
  roles?: Role[];
  groups?: Group[];
}
