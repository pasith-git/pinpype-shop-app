import type DataTable from "./dataTable.model";
import type Role from "./role.model";
import type ShopPackagePayment from "./shopPackagePayment.model";

export default interface User extends DataTable {
  id: number;
  username: string;
  fullname?: string;
  email?: string;
  eid?: string;
  department: string;
  last_login?: string;
  user_id?: string;
  user_level?: string;
  department_no?: string;
  readable_last_login?: string;
  readable_created_at?: string;
  readable_updated_at?: string;
  permission_names?: string[];
  role_names?: string[];
  roles?: Role[];
  phone_number?: string;
  is_from_bp_team: number;
  is_deleted: number;
  is_active: number;
  shop_package_payment?: ShopPackagePayment;
  is_superadmin?: boolean;
}

export const roleSelectors = [
  { id: "OWNER", name: "OWNER" },
  { id: "SUPERADMIN", name: "SUPERADMIN" },
  { id: "CASHIER", name: "CASHIER" },
  { id: "HR", name: "HR" },
];
