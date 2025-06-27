import type DataTable from "./dataTable.model";

export default interface Announcement extends DataTable {
  id: number;
  message: string;
  background_color?: string;
  status: string;
  start_at: Date;
  end_at: Date;
  created_at: Date;
  updated_at: Date;
}
