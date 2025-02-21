import type DataTable from "./dataTable.model";
import type User from "./user.model";

export default interface Session extends DataTable {
  id: number;
  auth_token: string;
  auth_token_expiry: Date;
  ip_address: string;
  user_agent: string;
  user_id: number;
  refresh_token?: string;
  refresh_token_expiry?: Date;
  created_at?: Date;
  updated_at?: Date;
  is_deleted?: number;
  readable_created_at?: string;
  readable_updated_at?: string;
  readable_auth_token_expiry?: string;
  readable_refresh_token_expiry?: string;
  user?: User;
}
