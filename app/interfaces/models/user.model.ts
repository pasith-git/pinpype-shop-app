import type DataTable from "./dataTable.model";
import type Group from "./group.model";
import type Image from "./image.model";
import type Loan from "./loan.model";
import type Role from "./role.model";

export default interface User extends DataTable {
  id: number;
  username: string;
  fullname?: string;
  email?: string;
  eid?: string;
  department: string;
  created_at: Date;
  updated_at: Date;
  last_login?: Date;
  readable_last_login?: string;
  readable_created_at?: string;
  readable_updated_at?: string;
  permission_names?: string[];
  role_names?: string[];
  roles?: Role[];
  groups?: Group[];
  reported_loans?: Loan[];
  is_deleted?: boolean;
  is_active?: boolean;
  is_superadmin?: boolean;
  image?: Image;
}
