import type DataTable from "./dataTable.model";

export default interface Country extends DataTable {
  id: number;
  name: string;
  code: string;
  flag_image_path?: string;
  capital: string;
  official_language?: string;
  currency?: string;
  created_at: Date;
  updated_at: Date;
  readable_created_at?: string;
  readable_updated_at?: string;
}
