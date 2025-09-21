import type { WithReadable } from "./feature.model";

export default interface DataTable {
  no?: number | string;
  expand?: string;
  select?: string;
  actions?: string;
  update?: string;
  delete?: string;
  is_unactive?: boolean;
  can_delete_row?: boolean;
  view_raw_data?: string;
  created_at?: string;
  updated_at?: string;
  readable_created_at?: string;
  readable_updated_at?: string;
}
