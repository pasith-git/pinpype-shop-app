import type DataTable from "./dataTable.model";

export default interface Pricing extends DataTable {
  id: number;
  name: string;
  price: number;
  readable_price?: string;
  branch_limit: number;
  shop_limit: number;
  duration_days: number;
  user_limit: number;
  description?: string;
  duration_type?: string;
}
