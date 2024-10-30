import type DataTable from "./dataTable.model";

export default interface Image extends DataTable {
  id: number;
  readable_created_at?: string;
  readable_updated_at?: string;
  created_at: Date;
  updated_at: Date;
  is_deleted?: boolean;
  user_id?: number;
  profile_image_path?: string;
}
