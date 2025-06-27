import type DataTable from "./dataTable.model";

export default interface Guide extends DataTable {
  id: number;
  title?: string;
  description?: string;
  parent_id?: number;
  image_path?: string;
  original_image_path?: string;
  created_at: Date;
  updated_at: Date;
  parent_guide: Guide;
  readable_created_at?: string;
  readable_updated_at?: string;
  list: any[];
  order_number: number;
  children: any[];
  level: number;
  padding?: number;
}
